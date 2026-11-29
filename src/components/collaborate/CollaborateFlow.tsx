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
  { id: 'other', label: { vi: 'Khác', en: 'Other', ko: '기타' } },
] as const;

const UI = {
  steps: [
    { vi: 'Email', en: 'Email', ko: '이메일' },
    { vi: 'Facebook', en: 'Facebook', ko: '페이스북' },
    { vi: 'Chủ đề', en: 'Scope', ko: '주제' },
  ],
  q1: { vi: 'Mình nên gửi thư cho bạn ở đâu?', en: 'Where should I write back?', ko: '어디로 답장을 드릴까요?' },
  q2: { vi: 'Facebook của bạn, để mình nhắn trực tiếp.', en: 'Your Facebook, so I can message you directly.', ko: '바로 메시지를 드릴 수 있도록 페이스북을 알려주세요.' },
  q3: { vi: 'Chúng ta sẽ làm gì cùng nhau?', en: 'What shall we make together?', ko: '어떤 협업을 생각하고 계신가요?' },
  next: { vi: 'Tiếp', en: 'Next', ko: '다음' },
  back: { vi: 'Quay lại', en: 'Back', ko: '이전' },
  note: { vi: 'Một dòng ghi chú (không bắt buộc)', en: 'One-line note (optional)', ko: '한 줄 메모 (선택)' },
  send: { vi: 'Gửi & nhận xác nhận', en: 'Send & Get Confirmation', ko: '보내고 확인 메일 받기' },
  sending: { vi: 'Đang gửi…', en: 'Sending…', ko: '보내는 중…' },
  errEmail: { vi: 'Email chưa đúng định dạng, ví dụ ban@ten-mien.com.', en: 'That email does not look right, e.g. you@domain.com.', ko: '이메일 형식을 확인해 주세요. 예: you@domain.com' },
  errFb: { vi: 'Hãy dán link hồ sơ facebook.com hoặc fb.com của bạn.', en: 'Paste a facebook.com or fb.com profile link.', ko: 'facebook.com 또는 fb.com 프로필 링크를 붙여넣어 주세요.' },
  errSend: { vi: 'Chưa gửi được. Thử lại, hoặc email trực tiếp nhatminh.brian@gmail.com.', en: 'Could not send. Try again, or email nhatminh.brian@gmail.com directly.', ko: '전송하지 못했습니다. 다시 시도하거나 nhatminh.brian@gmail.com 으로 직접 연락해 주세요.' },
  errDown: { vi: 'Hệ thống nhận tin đang bảo trì. Bạn email trực tiếp nhatminh.brian@gmail.com giúp mình nhé.', en: 'The inbox is under maintenance. Please email nhatminh.brian@gmail.com directly.', ko: '접수 시스템 점검 중입니다. nhatminh.brian@gmail.com 으로 직접 연락해 주세요.' },
  errRate: { vi: 'Bạn gửi hơi nhanh, thử lại sau vài phút nhé.', en: 'Too many tries, please wait a few minutes.', ko: '요청이 너무 많습니다. 몇 분 후 다시 시도해 주세요.' },
  doneK: { vi: 'Đã nhận', en: 'Received', ko: '접수 완료' },
  doneT: { vi: 'Cảm ơn bạn đã kết nối.', en: 'Thank you for reaching out.', ko: '연락해 주셔서 감사합니다.' },
  doneMail: { vi: 'Thư xác nhận tự động đã được gửi tới', en: 'An automated confirmation has been sent to', ko: '자동 확인 메일이 다음 주소로 발송되었습니다' },
  doneSaved: { vi: 'Mình đã nhận lời mời của bạn và sẽ phản hồi sớm qua', en: 'Your inquiry is in. I will reply soon at', ko: '문의가 접수되었습니다. 곧 다음 주소로 답장드리겠습니다' },
  doneNext: { vi: 'Mình sẽ xem hồ sơ và phản hồi sớm nhất có thể.', en: 'I will review your profile and reply as soon as possible.', ko: '프로필을 확인한 뒤 최대한 빨리 답변드리겠습니다.' },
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
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status !== 'done') input.current?.focus({ preventScroll: true });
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
      else setError(t(m === 'rate' ? UI.errRate : m === 'down' ? UI.errDown : UI.errSend));
    }
  };

  const slide = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 18, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, exit: { opacity: 0, y: -14, filter: 'blur(6px)' } };

  const field = 'w-full min-w-0 border-0 border-b border-white/20 bg-transparent pb-3 text-center font-display text-[clamp(24px,3.6vw,44px)] leading-tight text-ice-100 caret-[#38BDF8] no-ring outline-none transition-colors placeholder:text-steel-500/70 focus:border-[#38BDF8] aria-[invalid=true]:border-[#7dd3fc]';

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
        <p className="mt-5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">{t(UI.doneK)}</p>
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

      <ol className="mb-7 flex justify-center gap-2" aria-label="Steps">
        {UI.steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              disabled={i > step}
              onClick={() => { setError(''); setStep(i); }}
              aria-current={i === step ? 'step' : undefined}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.12em] transition-colors disabled:cursor-default ${
                i === step ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-ice-100' : i < step ? 'border-white/15 text-ice-300 hover:text-ice-100' : 'border-white/[0.06] text-steel-500'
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
                <div role="radiogroup" aria-labelledby="c-topic" className="flex flex-wrap justify-center gap-2">
                  {TOPICS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={topic === o.id}
                      onClick={() => setTopic(o.id)}
                      className={`min-h-11 rounded-full border px-4 text-[14px] transition-colors ${
                        topic === o.id ? 'border-ice-100 bg-ice-100 text-night-950' : 'border-white/12 text-ice-300 hover:border-white/30 hover:text-ice-100'
                      }`}
                    >
                      {t(o.label)}
                    </button>
                  ))}
                </div>
                <label htmlFor="c-note" className="sr-only">{t(UI.note)}</label>
                <input
                  ref={input}
                  id="c-note"
                  maxLength={280}
                  enterKeyHint="send"
                  placeholder={t(UI.note)}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full max-w-lg border-0 border-b border-white/15 bg-transparent pb-2 text-center text-[16px] text-ice-100 caret-[#38BDF8] no-ring outline-none placeholder:text-steel-500 focus:border-[#38BDF8]"
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p id="collab-error" role="alert" className="min-h-6 text-center text-[14px] text-[#7dd3fc]">{error}</p>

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
