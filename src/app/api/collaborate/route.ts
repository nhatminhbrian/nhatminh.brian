import { createClient } from '@sanity/client';
import { NextResponse } from 'next/server';
import { apiVersion, dataset, projectId } from '@/sanity/env';

type Lang = 'vi' | 'en' | 'ko';
const TOPICS = {
  photography: { vi: 'Nhiếp ảnh & Hình ảnh', en: 'Photography & Visuals', ko: '사진 & 비주얼' },
  brand: { vi: 'Chiến lược Thương hiệu / Truyền thông', en: 'Brand / Media Strategy', ko: '브랜드 / 미디어 전략' },
  youth: { vi: 'Dự án Thanh niên & Quốc tế', en: 'Youth & International Project', ko: '청년 & 국제 프로젝트' },
  academic: { vi: 'NCKH & Cuộc thi Học thuật', en: 'Academic Research & Competitions', ko: '학술 연구 & 공모전' },
  other: { vi: 'Khác', en: 'Other', ko: '기타' },
} as const;
type Topic = keyof typeof TOPICS;

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const FB_RE = /^https?:\/\/(?:[a-z0-9-]+\.)*(?:facebook\.com|fb\.com)\/\S+$/i;
const SITE = 'https://nhatminhbrian.vercel.app';
const OWNER = 'nhatminh.brian@gmail.com';

/* Best-effort per-instance rate limit: 5 submissions per IP per 10 minutes. */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const COPY = {
  vi: {
    subject: 'Cảm ơn bạn đã kết nối với Brian (Nguyễn Nhật Minh)',
    hi: 'Chào bạn,',
    body: 'Cảm ơn bạn đã để lại email và link Facebook nhé. Mình nhận được lời nhắn rồi, sẽ xem qua profile của bạn và trả lời sớm nhất có thể, qua email hoặc Messenger.',
    topic: 'Chủ đề',
    sign: 'Hẹn sớm nói chuyện nhé,',
    more: 'Trong lúc chờ, bạn ghé xem thêm ảnh của mình ở đây nha:',
  },
  en: {
    subject: 'Thank you for reaching out to Brian (Nguyen Nhat Minh)',
    hi: 'Hi there,',
    body: 'Thanks for leaving your email and Facebook link. Your message landed safely - I will take a look at your profile and get back to you soon, by email or on Messenger.',
    topic: 'Topic',
    sign: 'Talk soon,',
    more: 'In the meantime, here is where my work lives:',
  },
  ko: {
    subject: 'Brian(응우옌 녓 민)에게 연락해 주셔서 감사합니다',
    hi: '안녕하세요,',
    body: '이메일과 페이스북 링크를 남겨 주셔서 감사합니다. 협업 문의가 정상적으로 접수되었습니다. 프로필을 확인한 뒤 이메일 또는 메신저로 최대한 빨리 답변드리겠습니다.',
    topic: '주제',
    sign: '감사합니다,',
    more: '그동안 더 많은 작업은 다음에서 보실 수 있습니다',
  },
} as const;

function shell(inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#070D14;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#E2EDF5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;border:1px solid rgba(255,255,255,0.1);border-radius:16px;background:#0B131D">
<tr><td style="padding:32px 32px 8px;font-family:Georgia,'Times New Roman',serif;font-size:28px;color:#F4F7FA">Brian<span style="color:#38BDF8">.</span></td></tr>
<tr><td style="padding:8px 32px 32px;font-size:15px;line-height:1.7;color:#C9D6E2">${inner}</td></tr>
</table>
<p style="margin:16px 0 0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#5B6B7C">Hanoi // ${new Date().getFullYear()}</p>
</td></tr></table></body></html>`;
}

function visitorMail(lang: Lang, topic: Topic) {
  const c = COPY[lang];
  return shell(`<p style="margin:0 0 16px">${c.hi}</p>
<p style="margin:0 0 16px">${c.body}</p>
<p style="margin:0 0 24px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#7DD3FC">${c.topic}: ${esc(TOPICS[topic][lang])}</p>
<p style="margin:0 0 4px">${c.more}</p>
<p style="margin:0 0 24px"><a href="${SITE}" style="color:#F4F7FA">nhatminhbrian.vercel.app</a> &nbsp;·&nbsp; <a href="https://www.instagram.com/_wandergraph_/" style="color:#F4F7FA">@_wandergraph_</a></p>
<p style="margin:0">${c.sign}<br>Brian - Nguyễn Nhật Minh</p>`);
}

function ownerMail(d: { email: string; facebookUrl: string; topic: Topic; note: string; lang: Lang; at: string }) {
  const row = (k: string, v: string) => `<tr><td style="padding:6px 16px 6px 0;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#7DD3FC;vertical-align:top">${k}</td><td style="padding:6px 0;color:#F4F7FA">${v}</td></tr>`;
  return shell(`<p style="margin:0 0 16px">New collaboration inquiry</p>
<table role="presentation" cellpadding="0" cellspacing="0">
${row('Email', `<a href="mailto:${esc(d.email)}" style="color:#F4F7FA">${esc(d.email)}</a>`)}
${row('Facebook', `<a href="${esc(d.facebookUrl)}" style="color:#F4F7FA">${esc(d.facebookUrl)}</a>`)}
${row('Topic', esc(TOPICS[d.topic].en))}
${row('Note', d.note ? esc(d.note) : '-')}
${row('Lang', d.lang.toUpperCase())}
${row('Time', esc(d.at))}
</table>
<p style="margin:24px 0 0"><a href="${SITE}/studio" style="color:#F4F7FA">Open Studio</a></p>`);
}

const FROM = () => process.env.RESEND_FROM_EMAIL || process.env.RESEND_FROM || 'onboarding@resend.dev';

/** One Resend call. Throws with Resend's own message so the caller can log it. Returns the email id. */
async function send(key: string, to: string, subject: string, html: string, replyTo?: string): Promise<string> {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM(), to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  const j = (await r.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
  if (!r.ok || !j.id) throw new Error(`${r.status} ${j.name ?? ''} ${j.message ?? ''}`.trim());
  return j.id;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4000) return NextResponse.json({ ok: false, error: 'too_large' }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  // Honeypot: bots fill every field; pretend success.
  if (typeof body.website === 'string' && body.website) return NextResponse.json({ ok: true });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });

  const email = String(body.email ?? '').trim().slice(0, 254);
  const facebookUrl = String(body.facebookUrl ?? '').trim().slice(0, 300);
  const topic: Topic = (Object.keys(TOPICS) as Topic[]).includes(body.topic as Topic) ? (body.topic as Topic) : 'other';
  const note = String(body.note ?? '').replace(/\s+/g, ' ').trim().slice(0, 280);
  const lang: Lang = body.language === 'en' || body.language === 'ko' ? body.language : 'vi';

  if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: 'email' }, { status: 422 });
  if (!FB_RE.test(facebookUrl)) return NextResponse.json({ ok: false, error: 'facebook' }, { status: 422 });

  const at = new Date().toISOString();

  // 1) Save to Studio (Lời mời hợp tác > Mới). Independent of email.
  let stored = false;
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN;
  if (!token) console.warn('[collaborate] no SANITY_API_WRITE_TOKEN / SANITY_API_TOKEN set: inquiry not saved to Studio');
  else {
    try {
      const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });
      // The dot in the id keeps leads out of the public dataset API; Studio still lists them.
      await client.create({ _id: `inquiry.${crypto.randomUUID()}`, _type: 'loiMoiHopTac', email, facebookUrl, topic, note, language: lang, submittedAt: at, status: 'moi' });
      stored = true;
    } catch (e) {
      console.error('[collaborate] sanity create failed:', (e as Error).message);
    }
  }

  // 2) Lead notification to Brian. Always attempted, independent of the auto-reply.
  // 3) Auto-reply to the visitor. Resend's sandbox sender only delivers to the account owner,
  //    so a rejection here is logged and never fails the request.
  let owner = false;
  let visitor = false;
  const key = process.env.RESEND_API_KEY;
  if (!key) console.warn('[collaborate] no RESEND_API_KEY set: emails skipped');
  else {
    try {
      await send(key, OWNER, `New inquiry - ${TOPICS[topic].en} - ${email}`, ownerMail({ email, facebookUrl, topic, note, lang, at }), email);
      owner = true;
    } catch (e) {
      console.error('[collaborate] owner notification failed:', (e as Error).message);
    }
    try {
      await send(key, email, COPY[lang].subject, visitorMail(lang, topic), OWNER);
      visitor = true;
    } catch (e) {
      console.warn('[collaborate] visitor auto-reply not sent (verify a domain in Resend and set RESEND_FROM_EMAIL):', (e as Error).message);
    }
  }

  // Nothing reached Brian: tell the visitor instead of faking success.
  if (!stored && !owner) return NextResponse.json({ ok: false, error: 'not_delivered' }, { status: 503 });
  return NextResponse.json({ ok: true, stored, mailed: visitor, notified: owner });
}
