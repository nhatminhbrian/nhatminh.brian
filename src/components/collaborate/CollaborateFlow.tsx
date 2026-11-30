'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang, type Localized } from '@/i18n/pick';

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const FB_RE = /^https?:\/\/(?:[a-z0-9-]+\.)*(?:facebook\.com|fb\.com)\/\S+$/i;
const EASE = [0.22, 1, 0.36, 1] as const;

const TOPICS = [
  { id: 'photography', label: { vi: 'Nhiếp ảnh & Hình ảnh', en: 'Photography & Visuals', ko: '사진 & 비주얼' } },
  { id: 'brand', label: { vi: 'Thương hiệu / Truyền thông', en: 'Brand / Media Strategy', ko: '브랜드 / 미디어 전략' } },
  { id: 'youth', label: { vi: 'Dự án Thanh niên & Quốc tế', en: 'Youth & International Project', ko: '청년 & 국제 프로젝트' } },
  { id: 'academic', label: { vi: 'NCKH & Cuộc thi Học thuật', en: 'Academic Research & Competitions', ko: '학술 연구 & 공모전' } },
  { id: 'other', label: { vi: 'Khác', en: 'Other', ko: '기타' } },
] as const;

const UI = {
  steps: [
    { vi: 'Email', en: 'Email', ko: '이메일' },
    { vi: 'Facebook', en: 'Facebook', ko: '페이스북' },
    { vi: 'Chủ đề', en: 'Scope', ko: '주제' },
  ],
  q1: { vi: 'Email của bạn là gì để mình tiện phản hồi?', en: 'Where should I send my reply?', ko: '회신받으실 이메일을 알려주세요.' },
  q2: { vi: 'Cho mình xin link Facebook để tiện trao đổi nhanh nhé', en: 'Drop your Facebook link so we can connect faster', ko: '빠른 소통을 위해 페이스북 링크를 남겨주세요.' },
  q3: { vi: 'Mình cùng làm gì với nhau nhỉ?', en: 'What are we collaborating on?', ko: '어떤 협업을 함께할까요?' },
  next: { vi: 'Tiếp', en: 'Next', ko: '다음' },
  back: { vi: 'Quay lại', en: 'Back', ko: '이전' },
  note: { vi: 'Nhắn nhủ thêm cho mình (không bắt buộc)', en: "Anything else you'd like to share? (optional)", ko: '간단한 메모 (선택 사항)' },
  notePh: { vi: 'VD: Mình muốn book chụp bộ ảnh kỷ yếu / sự kiện tháng tới...', en: 'e.g., Looking to shoot a portrait series next month...', ko: '예: 다음 달 행사 스케치 촬영을 문의하고 싶어요...' },
  notePhAcademic: { vi: 'VD: Tìm đồng đội thi Case Competition hoặc đồng tác giả NCKH Kinh tế / Truyền thông...', en: "e.g., Looking for a case competition teammate or Int'l Economics / Marketing co-author...", ko: '예: 학술 공모전 팀 빌딩 또는 국제경제·국제마케팅 공동 연구 제안...' },
  send: { vi: 'Gửi cho mình', en: 'Send it over', ko: '보내기' },
  sending: { vi: 'Đang gửi…', en: 'Sending…', ko: '보내는 중…' },
  errEmail: { vi: 'Email này có vẻ chưa đúng, bạn kiểm tra lại giúp mình nhé (VD: ban@gmail.com).', en: 'That email looks a little off - mind checking it? (e.g. you@gmail.com)', ko: '이메일 주소를 다시 확인해 주세요. (예: you@gmail.com)' },
  errFb: { vi: 'Bạn dán link trang cá nhân Facebook (facebook.com/...) giúp mình nhé.', en: 'Paste your Facebook profile link (facebook.com/...) here.', ko: '페이스북 프로필 링크(facebook.com/...)를 붙여넣어 주세요.' },
  errSend: { vi: 'Hộp thư tự động đang tạm gián đoạn một chút - bạn nhắn thẳng qua email nhatminh.brian@gmail.com hoặc Facebook của mình nhé.', en: 'The auto-form hit a quick snag - feel free to email me directly at nhatminh.brian@gmail.com or message me on Facebook.', ko: '자동 접수에 일시적인 오류가 발생했습니다. nhatminh.brian@gmail.com 또는 페이스북으로 직접 연락해 주세요.' },
  errDown: { vi: 'Hộp thư tự động đang bảo trì. Lời nhắn của bạn vẫn còn nguyên - bấm nút dưới đây để gửi thẳng qua email nhé.', en: 'The auto-inbox is under maintenance. Your message is still here - tap below to send it straight by email.', ko: '자동 접수함이 점검 중입니다. 작성하신 내용은 그대로 있어요 - 아래 버튼으로 이메일을 바로 보내 주세요.' },
  viaMail: { vi: 'Gửi qua email (đã soạn sẵn)', en: 'Send by email (pre-filled)', ko: '이메일로 보내기 (자동 작성)' },
  copy: { vi: 'Sao chép nội dung', en: 'Copy message', ko: '내용 복사' },
  copied: { vi: 'Đã sao chép', en: 'Copied', ko: '복사됨' },
  errRate: { vi: 'Bạn gửi hơi nhanh rồi, đợi vài phút rồi thử lại nhé.', en: 'That was a lot of tries - give it a few minutes and try again.', ko: '잠시 후 다시 시도해 주세요.' },
  doneK: { vi: 'Đã nhận', en: 'Received', ko: '접수 완료' },
  doneT: { vi: 'Cảm ơn bạn nhiều nha!', en: 'Thanks so much for reaching out!', ko: '연락 주셔서 정말 감사해요!' },
  doneMail: { vi: 'Mình vừa gửi một email xác nhận tới', en: 'A quick confirmation email is on its way to', ko: '확인 메일을 다음 주소로 보내드렸어요:' },
  doneSaved: { vi: 'Mình nhận được lời nhắn rồi, sẽ trả lời bạn sớm qua', en: 'Got your message - I will reply soon at', ko: '메시지 잘 받았어요. 곧 다음 주소로 답장드릴게요:' },
  doneNext: { vi: 'Để mình xem qua profile của bạn rồi nhắn lại sớm nhất nhé.', en: 'I will take a look at your profile and get back to you soon.', ko: '프로필 확인 후 최대한 빨리 연락드릴게요.' },
} satisfies Record<string, Localized | Localized[]>;

type Status = 'idle' | 'sending' | 'done';

export function CollaborateFlow() {
  const { locale } = useLocale();
  const t = (v: Localized) => pickLang(v, locale);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [fb, setFb] = useState('');
  const [topic, setTopic] = useState<string>('photography');
  const [note, setNote] = useState('');
  const [hp, setHp] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [mailed, setMailed] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (status !== 'done') (step === 2 ? noteRef.current : input.current)?.focus({ preventScroll: true });
  }, [step, status]);

  const normFb = (v: string) => {
    const s = v.trim();
    return s && !/^https?:\/\//i.test(s) ? `https://${s}` : s;
  };

  const advance = () => {
    setError('');
    if (step === 0) {
      if (!EMAIL_RE.test(email.trim())) return setError(t(UI.errEmail));
      return setStep(1);
    }
    if (step === 1) {
      const v = normFb(fb);
      if (!FB_RE.test(v)) return setError(t(UI.errFb));
      setFb(v);
      return setStep(2);
    }
    void submit();
  };

  const submit = async () => {
    setStatus('sending');
    setError('');
    setFallback(false);
    try {
      const r = await fetch('/api/collaborate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), facebookUrl: normFb(fb), topic, note, language: locale, website: hp }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 429) throw new Error('rate');
      if (!r.ok || !j.ok) throw new Error(j.error === 'facebook' ? 'fb' : j.error === 'email' ? 'email' : j.error === 'not_delivered' ? 'down' : 'send');
      setMailed(!!j.mailed);
      setStatus('done');
    } catch (e) {
      const m = (e as Error).message;
      setStatus('idle');
      if (m === 'fb') { setStep(1); setError(t(UI.errFb)); }
      else if (m === 'email') { setStep(0); setError(t(UI.errEmail)); }
      else {
        setError(t(m === 'rate' ? UI.errRate : m === 'down' ? UI.errDown : UI.errSend));
        if (m !== 'rate') setFallback(true);
      }
    }
  };

  const summary = () =>
    [`Email: ${email.trim()}`, `Facebook: ${normFb(fb)}`, `Topic: ${TOPICS.find((x) => x.id === topic)?.label.en ?? topic}`, note ? `Note: ${note}` : ''].filter(Boolean).join('\n');
  const mailto = () =>
    `mailto:nhatminh.brian@gmail.com?subject=${encodeURIComponent(`[nhatminhbrian.vercel.app] ${TOPICS.find((x) => x.id === topic)?.label[locale] ?? 'Collaboration'}`)}&body=${encodeURIComponent(summary())}`;

  const slide = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 18, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, exit: { opacity: 0, y: -14, filter: 'blur(6px)' } };

  const field = 'w-full min-w-0 border-0 border-b border-white/20 bg-transparent pb-3 text-center font-sans not-italic font-normal text-[clamp(22px,3vw,36px)] leading-tight text-white caret-[#38BDF8] no-ring outline-none transition-colors placeholder:text-steel-400 focus:border-[#38BDF8] aria-[invalid=true]:border-[#7dd3fc]';

  if (status === 'done') {
    return (
      <motion.div
        {...slide}
        transition={{ duration: 0.6, ease: EASE }}
        role="status"
        className="mx-auto w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.035] p-7 text-center shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] backdrop-blur-xl md:p-10"
      >
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#38BDF8]/40 text-[#38BDF8]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <p className="mt-5 font-sans text-[13px] font-medium text-[#7dd3fc]">{t(UI.doneK)}</p>
        <p className="display mt-3 text-[clamp(28px,4vw,40px)] text-ice-100">{t(UI.doneT)}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-steel-300">
          {t(mailed ? UI.doneMail : UI.doneSaved)} <span className="whitespace-nowrap text-ice-100">{email.trim()}</span>.
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-steel-300">{t(UI.doneNext)}</p>
      </motion.div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => { e.preventDefault(); advance(); }}
      className="mx-auto w-full max-w-2xl"
      aria-describedby={error ? 'collab-error' : undefined}
    >
      {/* honeypot */}
      <input tabIndex={-1} autoComplete="off" aria-hidden name="website" value={hp} onChange={(e) => setHp(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <ol className="mb-7 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label="Steps">
        {UI.steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              disabled={i > step}
              onClick={() => { setError(''); setStep(i); }}
              aria-current={i === step ? 'step' : undefined}
              className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 font-sans sm:px-3.5 md:min-h-9 text-[13px] font-medium tracking-normal transition-colors disabled:cursor-default ${
                i === step ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-ice-100' : i < step ? 'border-white/15 text-ice-300 hover:text-ice-100' : 'border-white/[0.06] text-steel-400'
              }`}
            >
              <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span> {t(s)}
            </button>
          </li>
        ))}
      </ol>

      <div className="relative min-h-[8.5rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} {...slide} transition={{ duration: 0.45, ease: EASE }} className="grid justify-items-center gap-6">
            {step === 0 && (
              <>
                <label htmlFor="c-email" className="text-center text-[15px] text-steel-300">{t(UI.q1)}</label>
                <input
                  ref={input}
                  id="c-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                  aria-invalid={!!error}
                  className={field}
                />
              </>
            )}
            {step === 1 && (
              <>
                <label htmlFor="c-fb" className="text-center text-[15px] text-steel-300">{t(UI.q2)}</label>
                <input
                  ref={input}
                  id="c-fb"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="facebook.com/your.profile"
                  value={fb}
                  onChange={(e) => { setFb(e.target.value); if (error) setError(''); }}
                  aria-invalid={!!error}
                  className={field}
                />
              </>
            )}
            {step === 2 && (
              <>
                <p id="c-topic" className="text-center text-[15px] text-steel-300">{t(UI.q3)}</p>
                <div role="radiogroup" aria-labelledby="c-topic" className="flex max-w-xl flex-wrap justify-center gap-2">
                  {TOPICS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={topic === o.id}
                      onClick={() => setTopic(o.id)}
                      className={`min-h-11 rounded-full border px-4 font-sans text-[14px] font-medium transition-colors ${
                        topic === o.id ? 'border-ice-100 bg-ice-100 text-night-950' : 'border-white/12 text-ice-300 hover:border-white/30 hover:text-ice-100'
                      }`}
                    >
                      {t(o.label)}
                    </button>
                  ))}
                </div>
                <label htmlFor="c-note" className="mt-2 text-center text-[14px] text-steel-300">{t(UI.note)}</label>
<textarea
                  ref={noteRef}
                  id="c-note"
                  rows={2}
                  maxLength={280}
                  enterKeyHint="send"
                  placeholder={t(topic === 'academic' ? UI.notePhAcademic : UI.notePh)}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); advance(); } }}
                  className="mx-auto block w-full max-w-2xl resize-none border-0 border-b border-white/15 bg-transparent pb-2 text-center font-sans not-italic text-[16px] leading-relaxed text-white caret-[#38BDF8] no-ring outline-none [field-sizing:content] placeholder:text-steel-400 focus:border-[#38BDF8]"
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p id="collab-error" role="alert" className="mx-auto min-h-6 max-w-lg text-center text-[14px] leading-relaxed text-[#7dd3fc]">{error}</p>
      {fallback && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a href={mailto()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#38BDF8] px-5 text-[14px] font-medium text-night-950 transition-colors hover:bg-[#7dd3fc]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5 12 13l8.5-6.5" /></svg>
            {t(UI.viaMail)}
          </a>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(summary()).then(() => setCopied(true)); }} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-[14px] text-ice-100 transition-colors hover:border-[#38BDF8]/50">
            {t(copied ? UI.copied : UI.copy)}
          </button>
        </div>
      )}

      <div className="mt-2 flex items-center justify-center gap-3">
        {step > 0 && (
          <button type="button" onClick={() => { setError(''); setStep(step - 1); }} className="inline-flex min-h-12 items-center rounded-full px-4 text-[14px] text-steel-300 transition-colors hover:text-ice-100">
            ← {t(UI.back)}
          </button>
        )}
        <button
          type="submit"
          disabled={status === 'sending'}
          className={`group inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[14px] font-medium transition-[background-color,transform,box-shadow] duration-300 active:scale-[0.98] disabled:opacity-60 ${
            step === 2 ? 'bg-ice-100 text-night-950 shadow-[0_12px_40px_-12px_rgb(56_189_248/0.6)] hover:bg-white' : 'border border-white/15 text-ice-100 hover:border-[#38BDF8]/50'
          }`}
        >
          {step === 2 ? t(status === 'sending' ? UI.sending : UI.send) : t(UI.next)}
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
        </button>
      </div>
    </form>
  );
}
