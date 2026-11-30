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
    subject: 'Mình đã nhận được lời nhắn của bạn - Brian (Nguyễn Nhật Minh)',
    pre: 'Cảm ơn bạn đã kết nối. Mình sẽ phản hồi sớm qua email hoặc Messenger.',
    hi: 'Chào bạn,',
    body: 'Cảm ơn bạn đã ghé qua và để lại lời nhắn nhé. Mình đã nhận được thông tin dưới đây, sẽ xem qua profile của bạn và trả lời sớm nhất có thể, thường trong 1-3 ngày, qua email hoặc Messenger.',
    receipt: 'Thông tin bạn đã gửi',
    topic: 'Chủ đề', email: 'Email', fb: 'Facebook', note: 'Lời nhắn', at: 'Thời gian',
    next: 'Trong lúc chờ, bạn có thể xem thêm ảnh và dự án của mình:',
    site: 'Trang portfolio', ig: 'Instagram ảnh',
    sign: 'Hẹn sớm nói chuyện nhé,',
    foot: 'Bạn nhận được email này vì vừa gửi lời mời hợp tác trên nhatminhbrian.vercel.app. Nếu không phải bạn, cứ bỏ qua email này nhé.',
  },
  en: {
    subject: 'Got your message - Brian (Nguyen Nhat Minh)',
    pre: 'Thanks for reaching out. I will reply soon by email or on Messenger.',
    hi: 'Hi there,',
    body: 'Thanks for stopping by and leaving a note. Your details below came through safely - I will look at your profile and get back to you soon, usually within 1-3 days, by email or on Messenger.',
    receipt: 'What you sent',
    topic: 'Topic', email: 'Email', fb: 'Facebook', note: 'Note', at: 'Sent',
    next: 'In the meantime, here is where my work lives:',
    site: 'Portfolio', ig: 'Photography on Instagram',
    sign: 'Talk soon,',
    foot: 'You are receiving this because you sent a collaboration request on nhatminhbrian.vercel.app. If that was not you, simply ignore this email.',
  },
  ko: {
    subject: '메시지 잘 받았습니다 - Brian (응우옌 녓 민)',
    pre: '연락 주셔서 감사합니다. 이메일 또는 메신저로 곧 답장드리겠습니다.',
    hi: '안녕하세요,',
    body: '방문해 주시고 메시지를 남겨 주셔서 감사합니다. 아래 내용이 정상적으로 접수되었습니다. 프로필을 확인한 뒤 보통 1-3일 안에 이메일 또는 메신저로 답장드리겠습니다.',
    receipt: '보내신 내용',
    topic: '주제', email: '이메일', fb: '페이스북', note: '메모', at: '보낸 시각',
    next: '그동안 더 많은 작업은 여기에서 보실 수 있습니다:',
    site: '포트폴리오', ig: '인스타그램 사진',
    sign: '감사합니다,',
    foot: 'nhatminhbrian.vercel.app에서 협업 문의를 보내셔서 발송된 메일입니다. 본인이 아니라면 이 메일은 무시하셔도 됩니다.',
  },
} as const;

type Sub = { email: string; facebookUrl: string; topic: Topic; note: string; lang: Lang; at: string };
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Be Vietnam Pro',Roboto,Helvetica,Arial,sans-serif";
const when = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(lang === 'ko' ? 'ko-KR' : lang === 'en' ? 'en-GB' : 'vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'medium', timeStyle: 'short' }) + ' (GMT+7)';

/** Light editorial stationery: #F3F4F6 canvas, white card with an obsidian 3px bar. Table-based for Gmail/Outlook/Apple Mail. */
function stationery(lang: Lang, preheader: string, inner: string, foot: string) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Brian</title></head>
<body style="margin:0;padding:0;background:#F3F4F6;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F3F4F6">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F4F6"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;border-collapse:separate">
<tr><td style="height:3px;line-height:3px;font-size:0;background:#070D14">&nbsp;</td></tr>
<tr><td style="padding:28px 32px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid #F0F1F3"><tr>
    <td style="padding:0 0 14px;font-family:${FONT};font-size:12px;color:#6B7280">Nguyễn Nhật Minh (Brian)</td>
    <td align="right" style="padding:0 0 14px;font-family:${FONT};font-size:12px;color:#6B7280">@_wandergraph_</td>
  </tr></table>
</td></tr>
<tr><td style="padding:24px 32px 36px;font-family:${FONT};font-size:15px;line-height:1.7;color:#1F2937">${inner}</td></tr>
</table>
<p style="max-width:520px;margin:18px auto 0;font-family:${FONT};font-size:11.5px;line-height:1.6;color:#9CA3AF;text-align:center">${esc(foot)}</p>
</td></tr></table></body></html>`;
}

function receipt(rows: [string, string][], title: string) {
  const tr = rows
    .map(([k, v]) => `<tr><td valign="top" style="padding:5px 14px 5px 0;width:96px;font-family:${FONT};font-size:12.5px;color:#64748B;white-space:nowrap">${k}</td><td style="padding:5px 0;font-family:${FONT};font-size:14px;color:#0F172A;word-break:break-word">${v}</td></tr>`)
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 24px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;border-collapse:separate"><tr><td style="padding:18px 20px">
<p style="margin:0 0 8px;font-family:${FONT};font-size:12px;font-weight:600;color:#334155">${title}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${tr}</table></td></tr></table>`;
}

const link = (href: string, text: string) => `<a href="${esc(href)}" style="color:#0B63CE;text-decoration:underline;text-underline-offset:2px">${esc(text)}</a>`;

function visitorMail(d: Sub) {
  const c = COPY[d.lang];
  const inner = `<p style="margin:0 0 14px;font-size:16px;color:#0F172A">${c.hi}</p>
<p style="margin:0">${c.body}</p>
${receipt([
    [c.topic, esc(TOPICS[d.topic][d.lang])],
    [c.email, esc(d.email)],
    [c.fb, link(d.facebookUrl, d.facebookUrl.replace(/^https?:\/\/(www\.)?/, ''))],
    ...(d.note ? [[c.note, esc(d.note)] as [string, string]] : []),
    [c.at, esc(when(d.at, d.lang))],
  ], c.receipt)}
<p style="margin:0 0 6px">${c.next}</p>
<p style="margin:0 0 26px">${link(SITE, c.site)} &nbsp;·&nbsp; ${link('https://www.instagram.com/_wandergraph_/', c.ig)}</p>
<p style="margin:0;color:#374151">${c.sign}<br><span style="font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#070D14">Brian</span> <span style="color:#6B7280">- Nguyễn Nhật Minh</span></p>`;
  return stationery(d.lang, c.pre, inner, c.foot);
}

function ownerMail(d: Sub) {
  const inner = `<p style="margin:0 0 4px;font-size:16px;font-weight:600;color:#0F172A">New collaboration inquiry</p>
<p style="margin:0;color:#6B7280;font-size:13.5px">Reply to this email to answer ${esc(d.email)} directly.</p>
${receipt([
    ['Email', link(`mailto:${d.email}`, d.email)],
    ['Facebook', link(d.facebookUrl, d.facebookUrl)],
    ['Topic', esc(TOPICS[d.topic].en)],
    ['Note', d.note ? esc(d.note) : '-'],
    ['Language', d.lang.toUpperCase()],
    ['Time', esc(when(d.at, 'en'))],
  ], 'Inquiry')}
<p style="margin:0">${link(`${SITE}/studio`, 'Open Studio')} &nbsp;·&nbsp; ${link(d.facebookUrl, 'Open Facebook profile')}</p>`;
  return stationery('en', `${TOPICS[d.topic].en} - ${d.email}`, inner, 'Sent by the /collaborate form on nhatminhbrian.vercel.app');
}

const SENDER_NAME = 'Brian - Nguyễn Nhật Minh';

/**
 * Mail transport. Gmail SMTP first (GMAIL_USER + GMAIL_APP_PASSWORD): it can mail any visitor from a .vercel.app
 * site with no domain to verify. Resend (RESEND_API_KEY) is the fallback. Throws with the provider's message.
 */
function transport(): { send: (to: string, subject: string, html: string, replyTo?: string) => Promise<void>; owner: string } | null {
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (user && pass) {
    return {
      owner: user,
      send: async (to, subject, html, replyTo) => {
        const nodemailer = (await import('nodemailer')).default;
        const t = nodemailer.createTransport({ service: 'gmail', auth: { user, pass: pass.replace(/\s+/g, '') } });
        await t.sendMail({ from: { name: SENDER_NAME, address: user }, to, subject, html, replyTo });
      },
    };
  }
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const from = process.env.RESEND_FROM_EMAIL || process.env.RESEND_FROM || 'onboarding@resend.dev';
    return {
      owner: OWNER,
      send: async (to, subject, html, replyTo) => {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: from.includes('<') ? from : `${SENDER_NAME} <${from}>`, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
        });
        const j = (await r.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
        if (!r.ok || !j.id) throw new Error(`resend ${r.status} ${j.name ?? ''} ${j.message ?? ''}`.trim());
      },
    };
  }
  return null;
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

  // 2) Lead notification to Brian (reply-to = visitor) and 3) the visitor's confirmation in their language.
  //    Email never decides success: a saved inquiry is a success even before mail is configured.
  let owner = false;
  let visitor = false;
  const mail = transport();
  if (!mail) console.warn('[collaborate] no GMAIL_USER/GMAIL_APP_PASSWORD (or RESEND_API_KEY) set: emails skipped');
  else {
    const sub: Sub = { email, facebookUrl, topic, note, lang, at };
    const [o, v] = await Promise.allSettled([
      mail.send(mail.owner, `New inquiry - ${TOPICS[topic].en} - ${email}`, ownerMail(sub), email),
      mail.send(email, COPY[lang].subject, visitorMail(sub), mail.owner),
    ]);
    owner = o.status === 'fulfilled';
    visitor = v.status === 'fulfilled';
    if (o.status === 'rejected') console.error('[collaborate] owner notification failed:', (o.reason as Error).message);
    if (v.status === 'rejected') console.warn('[collaborate] visitor confirmation failed (Resend needs a verified domain for other recipients):', (v.reason as Error).message);
  }

  // Nothing reached Brian: tell the visitor instead of faking success.
  if (!stored && !owner) return NextResponse.json({ ok: false, error: 'not_delivered' }, { status: 503 });
  return NextResponse.json({ ok: true, stored, mailed: visitor, notified: owner });
}
