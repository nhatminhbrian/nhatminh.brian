'use client';

/**
 * Studio tool "Khai thành tích": pulls every achievement from Sanity, sorts it into the three
 * report formats (Đoàn, Hội, Sinh viên 5 Tốt), lets you adjust each line, then downloads the
 * filled file. Personal details and per-report choices stay in this browser (localStorage):
 * they are never written to the public dataset.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useClient } from 'sanity';
import { Box, Button, Card, Checkbox, Flex, Select, Stack, Tab, TabList, Text, TextInput } from '@sanity/ui';
import { buildDoan, buildHoi, buildSv5t, SV5T_COLS, type DoanSection, type Entry, type HoiSection, type Profile, type Sv5tSection } from './generate';

type Ach = { _id: string; title: string; organisation?: string; role?: string; period?: string; date?: string; category?: string; metric?: string; link?: string; anTamThoi?: boolean };
type ReportKey = 'doan' | 'hoi' | 'sv5t';

const SITE = 'https://nhatminhbrian.vercel.app';
const QUERY = `*[_type == "achievement" && !(_id in path("drafts.**"))] | order(coalesce(date, "0000") desc) { _id, title, organisation, role, period, date, category, metric, "link": link.href, anTamThoi }`;
const K_PROFILE = 'brian.report.profile.v1';
const K_EDITS = 'brian.report.entries.v1';
const K_WINDOW = 'brian.report.window.v1';

const EMPTY_PROFILE: Profile = {
  name: 'Nguyễn Nhật Minh', gender: 'Nam', birthDate: '', birthPlace: '', hometown: '', ethnicity: 'Kinh', religion: 'Không',
  education: '', languages: 'IELTS 8.5; TOPIK II cấp 4', occupation: 'Sinh viên', address: '', phone: '', email: 'nhatminh.brian@gmail.com', position: '',
  studentId: '', unit: '', yearOfStudy: '', classInfo: '', membership: 'Đoàn viên',
};

const PROFILE_FIELDS: { k: keyof Profile; label: string; hint?: string }[] = [
  { k: 'name', label: 'Họ và tên' }, { k: 'gender', label: 'Giới tính' }, { k: 'birthDate', label: 'Ngày sinh', hint: 'dd/mm/yyyy' },
  { k: 'birthPlace', label: 'Nơi sinh' }, { k: 'hometown', label: 'Quê quán' }, { k: 'ethnicity', label: 'Dân tộc' }, { k: 'religion', label: 'Tôn giáo' },
  { k: 'education', label: 'Trình độ học vấn', hint: 'VD: Sinh viên năm hai, Học viện Ngoại giao' }, { k: 'languages', label: 'Ngoại ngữ' },
  { k: 'occupation', label: 'Nghề nghiệp hiện nay' }, { k: 'address', label: 'Chỗ ở hiện nay' }, { k: 'phone', label: 'Số điện thoại' },
  { k: 'email', label: 'Email' }, { k: 'position', label: 'Chức vụ Đoàn, Hội hiện nay', hint: 'Để trống sẽ in N/A' },
  { k: 'studentId', label: 'MSSV' }, { k: 'unit', label: 'Đơn vị công tác (báo cáo Hội)', hint: 'VD: Chi hội KTQT52C1, Khoa Kinh tế Quốc tế' },
  { k: 'yearOfStudy', label: 'Sinh viên năm thứ (SV5T)' }, { k: 'classInfo', label: 'Lớp, khoa, trường, tỉnh (SV5T)' }, { k: 'membership', label: 'Đảng viên / Đoàn viên' },
];

const REPORTS: Record<ReportKey, { label: string; file: string; window: [string, string]; note: string }> = {
  doan: { label: 'Báo cáo Đoàn', file: 'Bao-cao-thanh-tich-Doan.docx', window: ['2025-09-01', new Date().toISOString().slice(0, 10)], note: 'Mẫu của BCH Đoàn Học viện: lý lịch, bảng hoạt động đã tham gia và bảng khen thưởng.' },
  hoi: { label: 'Báo cáo Hội', file: 'Bao-cao-thanh-tich-Hoi.xlsx', window: ['2025-09-10', '2026-05-10'], note: 'Mẫu TKNH26 của Hội Sinh viên: minh chứng tính từ 10/9/2025 đến 10/5/2026. Điểm tự đánh giá được cộng sẵn, nhớ đối chiếu lại tiêu chí chấm.' },
  sv5t: { label: 'Sinh viên 5 Tốt', file: 'Bao-cao-thanh-tich-SV5T.docx', window: ['2025-08-01', '2026-10-01'], note: 'Phụ lục 2 của bộ hồ sơ SV5T cấp Học viện: thành tích tính từ 01/8/2025 đến 01/10/2026.' },
};

const DOAN_OPTS: { v: DoanSection; t: string }[] = [{ v: 'hoatDong', t: 'II. Hoạt động' }, { v: 'khenThuong', t: 'III. Khen thưởng' }, { v: '', t: 'Không dùng' }];
const HOI_OPTS: { v: HoiSection; t: string }[] = [{ v: 'hocTap', t: 'Học tập' }, { v: 'daoDuc', t: 'Đạo đức' }, { v: 'congTac', t: 'Công tác Hội' }, { v: 'khenThuong', t: 'Khen thưởng' }, { v: '', t: 'Không dùng' }];
const SV5T_OPTS: { v: Sv5tSection; t: string }[] = [...SV5T_COLS.map((c) => ({ v: c.key as Sv5tSection, t: c.label })), { v: '', t: 'Không dùng' }];

/* ───────── suggestions from the achievement's own fields ───────── */

const AWARD = /danh hiệu|giải |giải thưởng|bằng khen|giấy khen|khen thưởng|học bổng|tiêu biểu|xuất sắc|5 tốt/i;
const SPORT = /games|thể thao|bóng|chạy|marathon|giải chạy|cầu lông/i;

function suggest(a: Ach): Omit<Entry, 'id'> {
  const t = `${a.title} ${a.role ?? ''}`;
  const cat = a.category ?? '';
  const award = AWARD.test(a.title);
  const role = a.role ?? '';
  const org = a.organisation ?? '';
  const hoiSection: HoiSection = cat === 'Chứng chỉ' ? '' : /học bổng/i.test(a.title) || cat === 'Học thuật' || cat === 'Kinh tế' ? 'hocTap' : award ? 'khenThuong' : 'congTac';
  const points =
    hoiSection === 'khenThuong' ? (/học viện|hội sinh viên hvng|đoàn hvng/i.test(org) ? 4 : 5)
    : hoiSection === 'hocTap' ? (/xuất sắc|nguyễn cơ thạch/i.test(a.title) ? 5 : 3)
    : /(phó )?trưởng ban tổ chức/i.test(role) ? 5
    : /trưởng ban|phó ban|trưởng nhóm|trưởng tiểu ban|head/i.test(role) ? 4
    : /cộng tác viên|tình nguyện viên|ctv|tnv/i.test(role) ? (/học viện|hvng|dav/i.test(org) ? 4 : 2)
    : 3;
  const sv5tSection: Sv5tSection =
    SPORT.test(t) ? 'theLuc'
    : cat === 'Chứng chỉ' || cat === 'Quốc tế' ? 'hoiNhap'
    : cat === 'Học thuật' || cat === 'Kinh tế' ? 'hocTap'
    : cat === 'Cộng đồng' ? 'tinhNguyen'
    : 'khac';
  const year = (a.date ?? '').slice(0, 4) || (a.period?.match(/(20\d\d)(?!.*20\d\d)/)?.[1] ?? '');
  return {
    title: a.title,
    time: a.period ?? '',
    year,
    role,
    desc: [org, a.metric].filter(Boolean).join(', '),
    evidence: a.link || `${SITE}/achievements?item=${encodeURIComponent(a._id)}`,
    // items switched to "Tạm thời ẩn" (e.g. a result not announced yet) start unticked
    doan: { on: !a.anTamThoi, section: cat === 'Chứng chỉ' ? '' : award ? 'khenThuong' : 'hoatDong' },
    hoi: { on: !a.anTamThoi, section: hoiSection, points },
    sv5t: { on: !a.anTamThoi, section: sv5tSection, priority: 'batBuoc' },
  };
}

/* ───────── local storage (private to this browser) ───────── */

function load<T>(k: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const v = localStorage.getItem(k);
    return v ? { ...fallback, ...JSON.parse(v) } : fallback;
  } catch {
    return fallback;
  }
}
function save(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}

type Edits = Record<string, Partial<Entry> & { custom?: boolean }>;

function download(bytes: Uint8Array, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const th: React.CSSProperties = { position: 'sticky', top: 0, zIndex: 1, background: 'var(--card-bg-color)', textAlign: 'left', padding: '8px 8px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', borderBottom: '1px solid var(--card-border-color)' };
const td: React.CSSProperties = { padding: '6px 8px', fontSize: 13, verticalAlign: 'top', borderBottom: '1px solid var(--card-border-color)' };

export function ReportTool() {
  const client = useClient({ apiVersion: '2026-11-01' });
  const [achs, setAchs] = useState<Ach[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<ReportKey | 'profile'>('doan');
  const [profile, setProfile] = useState<Profile>(() => load(K_PROFILE, EMPTY_PROFILE));
  const [edits, setEdits] = useState<Edits>(() => load<Edits>(K_EDITS, {}));
  const [win, setWin] = useState<Record<ReportKey, [string, string]>>(() => load(K_WINDOW, { doan: REPORTS.doan.window, hoi: REPORTS.hoi.window, sv5t: REPORTS.sv5t.window }));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    client.fetch<Ach[]>(QUERY).then((r) => { setAchs(r); setLoading(false); });
  }, [client]);

  const patchProfile = (k: keyof Profile, v: string) => setProfile((p) => { const n = { ...p, [k]: v }; save(K_PROFILE, n); return n; });
  const patchEntry = useCallback((id: string, patch: Partial<Entry> & { custom?: boolean }) => {
    setEdits((e) => {
      const cur = e[id] ?? {};
      const merged = { ...cur, ...patch, doan: { ...(cur.doan ?? {}), ...(patch.doan ?? {}) }, hoi: { ...(cur.hoi ?? {}), ...(patch.hoi ?? {}) }, sv5t: { ...(cur.sv5t ?? {}), ...(patch.sv5t ?? {}) } } as Edits[string];
      const n = { ...e, [id]: merged };
      save(K_EDITS, n);
      return n;
    });
  }, []);
  const setWindow = (r: ReportKey, i: 0 | 1, v: string) => setWin((w) => { const n = { ...w, [r]: (i ? [w[r][0], v] : [v, w[r][1]]) as [string, string] }; save(K_WINDOW, n); return n; });

  /** achievements + your own lines, with your edits laid over the suggestions */
  const entries = useMemo(() => {
    const fromSanity = achs.map((a) => {
      const s = suggest(a);
      const e = edits[a._id] ?? {};
      return { entry: { ...s, ...e, id: a._id, doan: { ...s.doan, ...(e.doan ?? {}) }, hoi: { ...s.hoi, ...(e.hoi ?? {}) }, sv5t: { ...s.sv5t, ...(e.sv5t ?? {}) } } as Entry, date: a.date ?? '', hidden: !!a.anTamThoi, custom: false };
    });
    const custom = Object.entries(edits).filter(([, e]) => e.custom).map(([id, e]) => ({
      entry: { title: '', time: '', year: '', role: '', desc: '', evidence: '', ...e, id, doan: { on: true, section: 'hoatDong', ...(e.doan ?? {}) }, hoi: { on: true, section: 'hocTap', points: 0, ...(e.hoi ?? {}) }, sv5t: { on: true, section: 'hocTap', priority: 'batBuoc', ...(e.sv5t ?? {}) } } as Entry,
      date: '', hidden: false, custom: true,
    }));
    return [...custom, ...fromSanity];
  }, [achs, edits]);

  const inWindow = (date: string, r: ReportKey) => !date || (date >= win[r][0] && date <= win[r][1]);
  /** what goes into a report: ticked, given a section, inside its date window */
  const picked = (r: ReportKey) => entries.filter((x) => x.entry[r].on && x.entry[r].section && inWindow(x.date, r)).map((x) => x.entry);

  const exportReport = async (r: ReportKey) => {
    setBusy(true); setMsg('');
    try {
      const list = picked(r);
      if (r === 'doan') {
        const t = await fetch('/templates/doan-bao-cao-thanh-tich.docx').then((x) => x.arrayBuffer());
        download(await buildDoan(t, profile, list), REPORTS.doan.file, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      } else if (r === 'hoi') {
        const t = await fetch('/templates/hoi-bao-cao-thanh-tich.xlsx').then((x) => x.arrayBuffer());
        download(await buildHoi(t, profile, list), REPORTS.hoi.file, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      } else {
        download(await buildSv5t(profile, list), REPORTS.sv5t.file, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      }
      setMsg(`Đã tải ${REPORTS[r].file} (${list.length} mục).`);
    } catch (e) {
      setMsg(`Không tạo được file: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const addCustom = (r: ReportKey) => {
    const id = `custom-${Date.now()}`;
    const section = r === 'doan' ? { doan: { on: true, section: 'hoatDong' as DoanSection } } : r === 'hoi' ? { hoi: { on: true, section: 'hocTap' as HoiSection, points: 0 } } : { sv5t: { on: true, section: 'hocTap' as Sv5tSection, priority: 'batBuoc' as const } };
    patchEntry(id, { custom: true, title: '', ...section });
  };
  const removeCustom = (id: string) => setEdits((e) => { const n = { ...e }; delete n[id]; save(K_EDITS, n); return n; });
  const resetEntry = (id: string) => setEdits((e) => { const n = { ...e }; delete n[id]; save(K_EDITS, n); return n; });

  const missing = PROFILE_FIELDS.filter((f) => !['position'].includes(f.k) && !profile[f.k]).length;

  // a plain render function, not a nested component: inputs keep focus while typing
  const reportTable = (r: ReportKey) => {
    const rows = entries;
    const hoiTotals = r === 'hoi' ? HOI_OPTS.filter((o) => o.v).map((o) => ({ t: o.t, n: picked('hoi').filter((e) => e.hoi.section === o.v).reduce((s, e) => s + (Number(e.hoi.points) || 0), 0) })) : [];
    return (
      <Stack gap={3}>
        <Text size={1} muted>{REPORTS[r].note}</Text>
        <Flex gap={3} align="center" wrap="wrap">
          <Text size={1}>Tính thành tích từ</Text>
          <Box style={{ width: 160 }}><TextInput type="date" value={win[r][0]} onChange={(e) => setWindow(r, 0, e.currentTarget.value)} /></Box>
          <Text size={1}>đến</Text>
          <Box style={{ width: 160 }}><TextInput type="date" value={win[r][1]} onChange={(e) => setWindow(r, 1, e.currentTarget.value)} /></Box>
          <Button mode="ghost" text="+ Thêm dòng tự nhập" onClick={() => addCustom(r)} />
          <Button tone="primary" text={busy ? 'Đang tạo...' : `Tải ${REPORTS[r].file.split('.').pop()?.toUpperCase()} (${picked(r).length} mục)`} disabled={busy} onClick={() => exportReport(r)} />
        </Flex>
        {r === 'hoi' && (
          <Flex gap={4} wrap="wrap">
            {hoiTotals.map((x) => <Text key={x.t} size={1}><b>{x.t}:</b> {x.n} điểm</Text>)}
            <Text size={1}><b>Tổng:</b> {hoiTotals.reduce((s, x) => s + x.n, 0)} điểm</Text>
          </Flex>
        )}
        {msg && <Text size={1}>{msg}</Text>}
        <Card border radius={2} style={{ overflow: 'auto', maxHeight: 'calc(100vh - 300px)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1100 }}>
            <thead>
              <tr>
                <th style={th}>Dùng</th>
                <th style={th}>Thời gian</th>
                <th style={th}>Tên hoạt động / thành tích</th>
                <th style={th}>Tư cách / vai trò</th>
                <th style={th}>Mục</th>
                {r === 'hoi' && <th style={th}>Điểm</th>}
                {r === 'sv5t' && <th style={th}>Loại</th>}
                {r !== 'doan' && <th style={th}>Mô tả / đơn vị</th>}
                {r !== 'doan' && <th style={th}>Minh chứng (link)</th>}
                <th style={th} />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ entry: e, date, hidden, custom }) => {
                const outside = !inWindow(date, r);
                const dim = outside || !e[r].on || !e[r].section;
                return (
                  <tr key={e.id} style={{ opacity: dim ? 0.45 : 1 }}>
                    <td style={td}><Checkbox checked={e[r].on} onChange={(ev) => patchEntry(e.id, { [r]: { on: ev.currentTarget.checked } } as Partial<Entry>)} /></td>
                    <td style={{ ...td, width: 130 }}><TextInput fontSize={1} value={e.time} onChange={(ev) => patchEntry(e.id, { time: ev.currentTarget.value })} />{outside && <Text size={0} muted>ngoài khoảng tính</Text>}</td>
                    <td style={{ ...td, minWidth: 280 }}><TextInput fontSize={1} value={e.title} placeholder={custom ? 'VD: Điểm rèn luyện HK1 2025-2026: 100/100' : ''} onChange={(ev) => patchEntry(e.id, { title: ev.currentTarget.value })} />{hidden && <Text size={0} muted>đang tạm ẩn trên web</Text>}</td>
                    <td style={{ ...td, width: 190 }}><TextInput fontSize={1} value={e.role} onChange={(ev) => patchEntry(e.id, { role: ev.currentTarget.value })} /></td>
                    <td style={{ ...td, width: 150 }}>
                      {r === 'doan' && <Select fontSize={1} value={e.doan.section} onChange={(ev) => patchEntry(e.id, { doan: { section: ev.currentTarget.value as DoanSection } } as Partial<Entry>)}>{DOAN_OPTS.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}</Select>}
                      {r === 'hoi' && <Select fontSize={1} value={e.hoi.section} onChange={(ev) => patchEntry(e.id, { hoi: { section: ev.currentTarget.value as HoiSection } } as Partial<Entry>)}>{HOI_OPTS.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}</Select>}
                      {r === 'sv5t' && <Select fontSize={1} value={e.sv5t.section} onChange={(ev) => patchEntry(e.id, { sv5t: { section: ev.currentTarget.value as Sv5tSection } } as Partial<Entry>)}>{SV5T_OPTS.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}</Select>}
                      {r === 'doan' && e.doan.section === 'khenThuong' && <Box marginTop={1}><TextInput fontSize={1} value={e.year} placeholder="Năm" onChange={(ev) => patchEntry(e.id, { year: ev.currentTarget.value })} /></Box>}
                    </td>
                    {r === 'hoi' && <td style={{ ...td, width: 70 }}><TextInput fontSize={1} type="number" value={String(e.hoi.points)} onChange={(ev) => patchEntry(e.id, { hoi: { points: Number(ev.currentTarget.value) } } as Partial<Entry>)} /></td>}
                    {r === 'sv5t' && <td style={{ ...td, width: 130 }}><Select fontSize={1} value={e.sv5t.priority} onChange={(ev) => patchEntry(e.id, { sv5t: { priority: ev.currentTarget.value as 'batBuoc' | 'uuTien' } } as Partial<Entry>)}><option value="batBuoc">Bắt buộc</option><option value="uuTien">Ưu tiên</option></Select></td>}
                    {r !== 'doan' && <td style={{ ...td, minWidth: 200 }}><TextInput fontSize={1} value={e.desc} onChange={(ev) => patchEntry(e.id, { desc: ev.currentTarget.value })} /></td>}
                    {r !== 'doan' && <td style={{ ...td, minWidth: 200 }}><TextInput fontSize={1} value={e.evidence} onChange={(ev) => patchEntry(e.id, { evidence: ev.currentTarget.value })} /></td>}
                    <td style={{ ...td, width: 80 }}>
                      {custom
                        ? <Button mode="bleed" tone="critical" fontSize={1} text="Xóa" onClick={() => removeCustom(e.id)} />
                        : edits[e.id] && <Button mode="bleed" fontSize={1} text="Gợi ý lại" title="Bỏ các chỉnh sửa của dòng này" onClick={() => resetEntry(e.id)} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </Stack>
    );
  };

  return (
    <Box padding={4} style={{ height: '100%', overflow: 'auto' }}>
      <Stack gap={4}>
        <Flex justify="space-between" align="flex-end" wrap="wrap" gap={3}>
          <Stack gap={2}>
            <Text size={4} weight="semibold">Khai thành tích</Text>
            <Text size={1} muted>
              {loading ? 'Đang tải thành tích...' : `${achs.length} thành tích từ Studio. Thông tin cá nhân và lựa chọn của bạn chỉ lưu trên trình duyệt này, không đưa lên web.`}
            </Text>
          </Stack>
        </Flex>
        <TabList gap={2}>
          <Tab id="tab-doan" aria-controls="panel-doan" label={REPORTS.doan.label} selected={tab === 'doan'} onClick={() => setTab('doan')} />
          <Tab id="tab-hoi" aria-controls="panel-hoi" label={REPORTS.hoi.label} selected={tab === 'hoi'} onClick={() => setTab('hoi')} />
          <Tab id="tab-sv5t" aria-controls="panel-sv5t" label={REPORTS.sv5t.label} selected={tab === 'sv5t'} onClick={() => setTab('sv5t')} />
          <Tab id="tab-profile" aria-controls="panel-profile" label={`Hồ sơ cá nhân${missing ? ` (thiếu ${missing})` : ''}`} selected={tab === 'profile'} onClick={() => setTab('profile')} />
        </TabList>

        {tab === 'profile' ? (
          <Card padding={4} border radius={2}>
            <Stack gap={4}>
              <Text size={1} muted>Điền một lần, dùng chung cho cả ba mẫu. Dữ liệu này chỉ nằm trong trình duyệt bạn đang dùng.</Text>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                {PROFILE_FIELDS.map((f) => (
                  <Stack key={f.k} gap={2}>
                    <Text size={1} weight="medium">{f.label}</Text>
                    <TextInput value={profile[f.k]} placeholder={f.hint} onChange={(e) => patchProfile(f.k, e.currentTarget.value)} />
                  </Stack>
                ))}
              </div>
            </Stack>
          </Card>
        ) : (
          reportTable(tab)
        )}
      </Stack>
    </Box>
  );
}
