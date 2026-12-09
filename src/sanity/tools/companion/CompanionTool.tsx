'use client';

/*
 * Tab "Tâm sự" trong Studio: một AI chạy ngay trên máy (WebGPU), miễn phí, không gửi dữ liệu đi đâu.
 * Nhớ những điều Minh kể (lưu trên máy) và soạn sẵn bản nháp thành tích để Minh duyệt rồi đăng.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useClient } from 'sanity';
import { Badge, Box, Button, Card, Flex, Label, Select, Spinner, Stack, Text, TextArea, TextInput } from '@sanity/ui';
import type { WebWorkerMLCEngine } from '@mlc-ai/web-llm';
import {
  MODELS,
  NO_THINK,
  categoryOptions,
  extractAchievement,
  extractMemories,
  fitHistory,
  hasWebGPU,
  looksLikeAchievement,
  resolveModelId,
  semesterOptions,
  store,
  systemPrompt,
  termOf,
  yearOptions,
  type AchievementDraft,
  type Memory,
  type Msg,
  type RecentAchievement,
  type Settings,
} from './brain';

type Phase = 'check' | 'nogpu' | 'intro' | 'loading' | 'ready' | 'error';

const clean = (s: string) => s.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
const uid = () => Math.random().toString(36).slice(2, 10);

export function CompanionTool() {
  const client = useClient({ apiVersion: '2025-01-01' });
  const [settings, setSettings] = useState<Settings>(() => store.settings());
  const [phase, setPhase] = useState<Phase>('check');
  const [progress, setProgress] = useState<{ text: string; ratio: number }>({ text: '', ratio: 0 });
  const [errorText, setErrorText] = useState('');
  const [messages, setMessages] = useState<Msg[]>(() => store.chat());
  const [memory, setMemory] = useState<Memory[]>(() => store.memory());
  const [recent, setRecent] = useState<RecentAchievement[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [suggestAt, setSuggestAt] = useState<number | null>(null);
  const [draft, setDraft] = useState<AchievementDraft | null>(null);
  const [draftBusy, setDraftBusy] = useState(false);
  const [created, setCreated] = useState<{ id: string; title: string } | null>(null);
  const [newNote, setNewNote] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [panel, setPanel] = useState<'memory' | 'settings'>('memory');
  const engineRef = useRef<WebWorkerMLCEngine | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const queue = useRef(Promise.resolve());

  // kiểm tra máy có WebGPU không
  useEffect(() => {
    hasWebGPU().then((ok) => setPhase(ok ? 'intro' : 'nogpu'));
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  // vài thành tích gần đây để AI hiểu bối cảnh
  useEffect(() => {
    client
      .fetch<RecentAchievement[]>(`*[_type == "achievement" && !(_id in path("drafts.**"))] | order(date desc)[0...8]{ title, organisation, period }`)
      .then(setRecent)
      .catch(() => setRecent([]));
  }, [client]);

  useEffect(() => store.saveChat(messages), [messages]);
  useEffect(() => store.saveMemory(memory), [memory]);
  useEffect(() => store.saveSettings(settings), [settings]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, suggestAt, draft, created]);

  const start = useCallback(async () => {
    setPhase('loading');
    setErrorText('');
    try {
      const { CreateWebWorkerMLCEngine } = await import('@mlc-ai/web-llm');
      const modelId = await resolveModelId(settings.model);
      workerRef.current?.terminate();
      const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      workerRef.current = worker;
      engineRef.current = await CreateWebWorkerMLCEngine(worker, modelId, {
        initProgressCallback: (r) => setProgress({ text: r.text, ratio: r.progress }),
      });
      setPhase('ready');
    } catch (e) {
      setErrorText(e instanceof Error ? e.message : String(e));
      setPhase('error');
    }
  }, [settings.model]);

  /** Chạy tác vụ nền (rút trí nhớ, trích thành tích) lần lượt, không chen vào lúc đang trả lời. */
  const enqueue = <T,>(job: () => Promise<T>) => {
    const p = queue.current.then(job);
    queue.current = p.then(
      () => undefined,
      () => undefined,
    );
    return p;
  };

  const send = async () => {
    const engine = engineRef.current;
    const text = input.trim();
    if (!engine || !text || busy) return;
    setInput('');
    setSuggestAt(null);
    setCreated(null);
    const userMsg: Msg = { role: 'user', content: text, at: Date.now() };
    const history = [...messages, userMsg];
    setMessages([...history, { role: 'assistant', content: '', at: Date.now() }]);
    setBusy(true);
    let acc = '';
    try {
      await queue.current;
      const stream = await engine.chat.completions.create({
        messages: [{ role: 'system', content: systemPrompt(settings.name, memory, recent) }, ...fitHistory(history)],
        stream: true,
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 700,
        ...NO_THINK,
      });
      for await (const chunk of stream) {
        acc += chunk.choices[0]?.delta?.content ?? '';
        const shown = clean(acc);
        setMessages((m) => {
          const c = m.slice();
          c[c.length - 1] = { ...c[c.length - 1], content: shown };
          return c;
        });
      }
    } catch (e) {
      setMessages((m) => {
        const c = m.slice();
        c[c.length - 1] = { ...c[c.length - 1], content: `(Lỗi khi trả lời: ${e instanceof Error ? e.message : String(e)})` };
        return c;
      });
    } finally {
      setBusy(false);
    }
    const finalHistory = [...history, { role: 'assistant' as const, content: clean(acc), at: Date.now() }];
    if (looksLikeAchievement(text)) setSuggestAt(finalHistory.length - 1);
    // cứ 2 tin của Minh thì ghi nhớ một lần, chạy nền
    const userCount = finalHistory.filter((m) => m.role === 'user').length;
    if (userCount % 2 === 0) {
      void enqueue(async () => {
        const facts = await extractMemories(engine, finalHistory, store.memory());
        if (facts.length) setMemory((m) => [...m, ...facts.map((t) => ({ id: uid(), text: t, at: Date.now() }))]);
      }).catch(() => undefined);
    }
  };

  const stop = () => engineRef.current?.interruptGenerate();

  const draftFromChat = async () => {
    const engine = engineRef.current;
    if (!engine) return;
    setDraftBusy(true);
    setCreated(null);
    const story = messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.content)
      .join('\n');
    try {
      const d = await enqueue(() => extractAchievement(engine, story));
      setDraft(d);
    } finally {
      setDraftBusy(false);
      setSuggestAt(null);
    }
  };

  const createDraft = async () => {
    if (!draft) return;
    setDraftBusy(true);
    const id = crypto.randomUUID();
    try {
      await client.create({
        _id: `drafts.${id}`,
        _type: 'achievement',
        anTamThoi: false,
        title: draft.title,
        organisation: draft.organisation,
        role: draft.role || undefined,
        period: draft.period,
        date: draft.date || undefined,
        year: draft.year,
        semester: draft.semester,
        category: draft.category || undefined,
        summary: draft.summary,
        details: draft.details.length ? draft.details : undefined,
      });
      setCreated({ id, title: draft.title });
      setDraft(null);
    } catch (e) {
      setErrorText(e instanceof Error ? e.message : String(e));
    } finally {
      setDraftBusy(false);
    }
  };

  const setD = <K extends keyof AchievementDraft>(k: K, v: AchievementDraft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const missing = draft
    ? (
        [
          ['title', 'tên'],
          ['organisation', 'đơn vị'],
          ['period', 'thời gian'],
          ['category', 'lĩnh vực'],
          ['summary', 'tóm tắt'],
        ] as const
      )
        .filter(([k]) => !draft[k])
        .map(([, l]) => l)
    : [];

  /* ---------- giao diện ---------- */
  const bubble = (m: Msg, i: number) => (
    <Flex key={i} justify={m.role === 'user' ? 'flex-end' : 'flex-start'}>
      <Card
        padding={3}
        radius={3}
        tone={m.role === 'user' ? 'primary' : 'default'}
        border={m.role === 'assistant'}
        style={{ maxWidth: '85%', whiteSpace: 'pre-wrap', animation: 'cmp-in .25s ease-out' }}
      >
        <Text size={2} style={{ lineHeight: 1.55 }}>
          {m.content || (busy && i === messages.length - 1 ? <Spinner muted /> : '')}
        </Text>
      </Card>
    </Flex>
  );

  const draftForm = draft && (
    <Card padding={4} radius={3} border tone="positive">
      <Stack gap={3}>
        <Text weight="semibold">Bản nháp thành tích</Text>
        <Text size={1} muted>
          Sửa lại nếu cần. Bấm tạo thì nó vào Studio dưới dạng bản nháp, m duyệt rồi Publish mới lên web.
        </Text>
        <Stack gap={2}>
          <Label size={1}>Tên thành tích</Label>
          <TextInput value={draft.title} onChange={(e) => setD('title', e.currentTarget.value)} />
        </Stack>
        <Flex gap={3} wrap="wrap">
          <Stack gap={2} flex={1} style={{ minWidth: 200 }}>
            <Label size={1}>Đơn vị tổ chức</Label>
            <TextInput value={draft.organisation} onChange={(e) => setD('organisation', e.currentTarget.value)} />
          </Stack>
          <Stack gap={2} flex={1} style={{ minWidth: 160 }}>
            <Label size={1}>Vai trò</Label>
            <TextInput value={draft.role} onChange={(e) => setD('role', e.currentTarget.value)} />
          </Stack>
        </Flex>
        <Flex gap={3} wrap="wrap">
          <Stack gap={2} flex={1} style={{ minWidth: 160 }}>
            <Label size={1}>Thời gian hiển thị</Label>
            <TextInput value={draft.period} placeholder="VD: 12/2026" onChange={(e) => setD('period', e.currentTarget.value)} />
          </Stack>
          <Stack gap={2} flex={1} style={{ minWidth: 160 }}>
            <Label size={1}>Ngày</Label>
            <TextInput
              type="date"
              value={draft.date}
              onChange={(e) => {
                const v = e.currentTarget.value;
                const t = termOf(v);
                setDraft((d) => (d ? { ...d, date: v, year: t.year, semester: t.semester } : d));
              }}
            />
          </Stack>
        </Flex>
        <Flex gap={3} wrap="wrap">
          <Stack gap={2} flex={1} style={{ minWidth: 140 }}>
            <Label size={1}>Năm học</Label>
            <Select value={draft.year} onChange={(e) => setD('year', e.currentTarget.value)}>
              {yearOptions.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </Select>
          </Stack>
          <Stack gap={2} flex={1} style={{ minWidth: 120 }}>
            <Label size={1}>Học kì</Label>
            <Select value={draft.semester} onChange={(e) => setD('semester', e.currentTarget.value)}>
              {semesterOptions.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </Select>
          </Stack>
          <Stack gap={2} flex={1} style={{ minWidth: 140 }}>
            <Label size={1}>Lĩnh vực</Label>
            <Select value={draft.category} onChange={(e) => setD('category', e.currentTarget.value)}>
              <option value="">Chọn…</option>
              {categoryOptions.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </Select>
          </Stack>
        </Flex>
        <Stack gap={2}>
          <Label size={1}>Tóm tắt</Label>
          <TextArea rows={3} value={draft.summary} onChange={(e) => setD('summary', e.currentTarget.value)} />
        </Stack>
        <Stack gap={2}>
          <Label size={1}>Chi tiết (mỗi dòng một ý)</Label>
          <TextArea
            rows={3}
            value={draft.details.join('\n')}
            onChange={(e) =>
              setD(
                'details',
                e.currentTarget.value.split('\n').map((s) => s.replace(/^[-•]\s*/, '')),
              )
            }
          />
        </Stack>
        {missing.length > 0 && (
          <Text size={1} muted>
            Còn thiếu: {missing.join(', ')}. Vẫn tạo được bản nháp, m bổ sung trước khi Publish.
          </Text>
        )}
        <Flex gap={2} justify="flex-end">
          <Button mode="ghost" text="Bỏ qua" onClick={() => setDraft(null)} disabled={draftBusy} />
          <Button
            tone="positive"
            text={draftBusy ? 'Đang tạo…' : 'Tạo bản nháp trong Studio'}
            onClick={createDraft}
            disabled={draftBusy || !draft.title}
          />
        </Flex>
      </Stack>
    </Card>
  );

  const sidePanel = (
    <Card padding={4} radius={3} border style={{ height: '100%', overflow: 'auto' }}>
      <Stack gap={4}>
        <Flex gap={2}>
          <Button mode={panel === 'memory' ? 'default' : 'bleed'} text="Trí nhớ" onClick={() => setPanel('memory')} />
          <Button mode={panel === 'settings' ? 'default' : 'bleed'} text="Cài đặt" onClick={() => setPanel('settings')} />
        </Flex>
        {panel === 'memory' ? (
          <Stack gap={3}>
            <Text size={1} muted>
              Những điều {settings.name} nhớ về m, chỉ lưu trên máy này. Sai thì xoá, muốn nó biết thêm thì tự ghi.
            </Text>
            <Flex gap={2}>
              <Box flex={1}>
                <TextInput
                  value={newNote}
                  placeholder="VD: Minh thích chụp film"
                  onChange={(e) => setNewNote(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newNote.trim()) {
                      setMemory((m) => [...m, { id: uid(), text: newNote.trim(), at: Date.now() }]);
                      setNewNote('');
                    }
                  }}
                />
              </Box>
              <Button
                text="Thêm"
                disabled={!newNote.trim()}
                onClick={() => {
                  setMemory((m) => [...m, { id: uid(), text: newNote.trim(), at: Date.now() }]);
                  setNewNote('');
                }}
              />
            </Flex>
            {memory.length === 0 && (
              <Text size={1} muted>
                Chưa nhớ gì. Cứ trò chuyện, sau vài tin nó sẽ tự ghi lại.
              </Text>
            )}
            {[...memory].reverse().map((m) => (
              <Card key={m.id} padding={2} radius={2} tone="transparent" border>
                <Flex gap={2} align="flex-start">
                  <Box flex={1}>
                    <Text size={1}>{m.text}</Text>
                  </Box>
                  <Button mode="bleed" tone="critical" fontSize={1} padding={2} text="Xoá" onClick={() => setMemory((x) => x.filter((y) => y.id !== m.id))} />
                </Flex>
              </Card>
            ))}
          </Stack>
        ) : (
          <Stack gap={4}>
            <Stack gap={2}>
              <Label size={1}>Tên của AI</Label>
              <TextInput value={settings.name} onChange={(e) => setSettings((s) => ({ ...s, name: e.currentTarget.value || 'Pompom' }))} />
            </Stack>
            <Stack gap={2}>
              <Label size={1}>Mô hình</Label>
              {MODELS.map((m) => (
                <Card
                  key={m.id}
                  as="button"
                  padding={3}
                  radius={2}
                  border
                  tone={settings.model === m.id ? 'primary' : 'default'}
                  onClick={() => setSettings((s) => ({ ...s, model: m.id }))}
                  style={{ textAlign: 'left', cursor: 'pointer' }}
                >
                  <Stack gap={2}>
                    <Text size={1} weight="semibold">
                      {m.name}
                    </Text>
                    <Text size={1} muted>
                      {m.note}
                    </Text>
                  </Stack>
                </Card>
              ))}
              {phase === 'ready' && <Button mode="ghost" text="Khởi động lại với mô hình đã chọn" onClick={start} />}
            </Stack>
            <Stack gap={2}>
              <Label size={1}>Dữ liệu</Label>
              <Text size={1} muted>
                Cuộc trò chuyện và trí nhớ chỉ nằm trong trình duyệt này. Xoá dữ liệu duyệt web hoặc đổi máy là mất.
              </Text>
              <Button
                tone="critical"
                mode={confirmClear ? 'default' : 'ghost'}
                text={confirmClear ? 'Bấm lần nữa để xoá hẳn' : 'Xoá cuộc trò chuyện'}
                onClick={() => {
                  if (!confirmClear) {
                    setConfirmClear(true);
                    setTimeout(() => setConfirmClear(false), 4000);
                    return;
                  }
                  setMessages([]);
                  setConfirmClear(false);
                }}
              />
            </Stack>
          </Stack>
        )}
      </Stack>
    </Card>
  );

  return (
    <Card height="fill" tone="default" style={{ overflow: 'hidden' }}>
      <style>{`@keyframes cmp-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[style*="cmp-in"]{animation:none!important}}`}</style>
      <Flex height="fill" direction={['column', 'column', 'row']} gap={4} padding={[3, 3, 4]}>
        {/* ---------- cột trò chuyện ---------- */}
        <Flex direction="column" flex={2} style={{ minHeight: 0, minWidth: 0 }}>
          <Flex align="center" gap={3} paddingBottom={3}>
            <Box flex={1}>
              <Text size={3} weight="semibold">
                {settings.name}
              </Text>
              <Box paddingTop={2}>
                <Text size={1} muted>
                  AI chạy ngay trên máy m: miễn phí, không cần mạng sau lần tải đầu, không gửi gì đi đâu.
                </Text>
              </Box>
            </Box>
            {phase === 'ready' && <Badge tone="positive">Sẵn sàng</Badge>}
          </Flex>

          <Box ref={listRef} flex={1} style={{ overflowY: 'auto', minHeight: 0 }} paddingY={2}>
            <Stack gap={3}>
              {phase === 'check' && (
                <Flex justify="center" padding={5}>
                  <Spinner muted />
                </Flex>
              )}
              {phase === 'nogpu' && (
                <Card padding={4} radius={3} tone="caution" border>
                  <Stack gap={3}>
                    <Text weight="semibold">Trình duyệt này chưa chạy được AI trên máy</Text>
                    <Text size={1}>
                      Cần WebGPU: dùng Chrome hoặc Edge bản mới trên máy tính, hoặc Safari trên iPhone đời mới (iOS 26). Trên Android dùng Chrome bản mới.
                    </Text>
                  </Stack>
                </Card>
              )}
              {(phase === 'intro' || phase === 'error') && (
                <Card padding={4} radius={3} border>
                  <Stack gap={4}>
                    <Text size={2} weight="semibold">
                      Chào m, t là {settings.name}.
                    </Text>
                    <Text size={1} style={{ lineHeight: 1.6 }}>
                      T chạy hoàn toàn trên máy này nên không tốn đồng nào và chuyện m kể không rời khỏi máy. Lần đầu khởi động t cần tải mô hình về (lưu lại cho các lần sau). T sẽ nhớ dần những gì m kể, và khi m kể có thành tích mới, t soạn sẵn bản nháp trong Studio cho m.
                    </Text>
                    <Text size={1} muted>
                      Mô hình đang chọn: {MODELS.find((m) => m.id === settings.model)?.name}. Đổi ở mục Cài đặt bên cạnh.
                    </Text>
                    {phase === 'error' && (
                      <Text size={1} style={{ color: 'var(--card-badge-critical-fg-color, #c00)' }}>
                        Chưa khởi động được: {errorText}. Thử lại, hoặc chọn mô hình Nhẹ.
                      </Text>
                    )}
                    <Box>
                      <Button tone="primary" text="Khởi động" onClick={start} />
                    </Box>
                  </Stack>
                </Card>
              )}
              {phase === 'loading' && (
                <Card padding={4} radius={3} border>
                  <Stack gap={3}>
                    <Text size={1} weight="semibold">
                      Đang chuẩn bị… {Math.round(progress.ratio * 100)}%
                    </Text>
                    <div style={{ height: 6, borderRadius: 3, background: 'var(--card-border-color)', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.max(2, progress.ratio * 100)}%`,
                          background: 'var(--card-focus-ring-color, #2276fc)',
                          transition: 'width .4s ease',
                        }}
                      />
                    </div>
                    <Text size={0} muted>
                      {progress.text}
                    </Text>
                  </Stack>
                </Card>
              )}

              {messages.map(bubble)}

              {suggestAt !== null && !busy && phase === 'ready' && (
                <Card padding={3} radius={3} tone="positive" border style={{ animation: 'cmp-in .25s ease-out' }}>
                  <Flex align="center" gap={3} wrap="wrap">
                    <Box flex={1}>
                      <Text size={1}>Nghe như m vừa có thành tích mới. Ghi vào Studio luôn không?</Text>
                    </Box>
                    <Button mode="bleed" text="Thôi" onClick={() => setSuggestAt(null)} />
                    <Button tone="positive" text={draftBusy ? 'Đang soạn…' : 'Ghi lại'} disabled={draftBusy} onClick={draftFromChat} />
                  </Flex>
                </Card>
              )}
              {draftForm}
              {created && (
                <Card padding={3} radius={3} tone="positive" border>
                  <Text size={1}>
                    Đã tạo bản nháp “{created.title}”.{' '}
                    <a href={`/studio/intent/edit/id=${created.id};type=achievement`} style={{ fontWeight: 600 }}>
                      Mở để duyệt và Publish
                    </a>
                  </Text>
                </Card>
              )}
            </Stack>
          </Box>

          {phase === 'ready' && (
            <Stack gap={2} paddingTop={3}>
              <Flex gap={2} align="flex-end">
                <Box flex={1}>
                  <TextArea
                    rows={2}
                    value={input}
                    placeholder={`Nhắn cho ${settings.name}… (Enter để gửi, Shift + Enter xuống dòng)`}
                    onChange={(e) => setInput(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void send();
                      }
                    }}
                    style={{ resize: 'none' }}
                  />
                </Box>
                {busy ? <Button tone="critical" mode="ghost" text="Dừng" onClick={stop} /> : <Button tone="primary" text="Gửi" onClick={send} disabled={!input.trim()} />}
              </Flex>
              <Flex gap={2} wrap="wrap">
                <Button
                  mode="bleed"
                  fontSize={1}
                  text="Ghi thành tích từ mấy tin vừa kể"
                  disabled={busy || draftBusy || !messages.some((m) => m.role === 'user')}
                  onClick={draftFromChat}
                />
              </Flex>
            </Stack>
          )}
        </Flex>

        {/* ---------- trí nhớ và cài đặt ---------- */}
        <Box flex={1} style={{ minWidth: 0, minHeight: 0, maxWidth: 420 }}>
          {sidePanel}
        </Box>
      </Flex>
    </Card>
  );
}
