/*
 * "Bộ não" của AI tâm sự: chọn mô hình, dựng lời dặn (system prompt) từ hồ sơ + trí nhớ,
 * rút trí nhớ sau mỗi cuộc trò chuyện và trích thành tích thành bản nháp cho Studio.
 * Mọi thứ chạy trong trình duyệt (WebGPU), không gửi dữ liệu đi đâu, không tốn phí.
 */
import type { WebWorkerMLCEngine, ChatCompletionMessageParam } from '@mlc-ai/web-llm';
import { profile, credentials } from '@/data/profile';
import { categoryOptions, semesterOptions, yearOptions } from '../../schemaTypes/options';

export type Msg = { role: 'user' | 'assistant'; content: string; at: number };
export type Memory = { id: string; text: string; at: number };
export type Settings = { name: string; model: string };
export type RecentAchievement = { title?: string; organisation?: string; period?: string };

export const MODELS = [
  {
    id: 'Qwen3.5-4B',
    name: 'Đầy đủ',
    note: 'Cho máy tính, trả lời sâu hơn. Tải lần đầu khoảng 2,5 GB.',
  },
  {
    id: 'Qwen3.5-2B',
    name: 'Nhẹ',
    note: 'Cho điện thoại hoặc máy yếu. Tải lần đầu khoảng 1,3 GB.',
  },
] as const;

/** Chọn bản nén hợp với card đồ hoạ: có shader-f16 thì dùng bản f16 (nhẹ và nhanh hơn). */
export async function resolveModelId(base: string): Promise<string> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<{ features: Set<string> } | null> } }).gpu;
  const adapter = gpu ? await gpu.requestAdapter() : null;
  if (!adapter) throw new Error('no-webgpu');
  return `${base}-${adapter.features.has('shader-f16') ? 'q4f16_1' : 'q4f32_1'}-MLC`;
}

export async function hasWebGPU() {
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu;
    return !!(gpu && (await gpu.requestAdapter()));
  } catch {
    return false;
  }
}

/* ---------- lưu trên máy (localStorage) ---------- */
const KEY = { chat: 'brian.companion.chat.v1', memory: 'brian.companion.memory.v1', settings: 'brian.companion.settings.v1' };
const read = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* hết chỗ hoặc bị chặn: bỏ qua */
  }
};
export const store = {
  chat: () => read<Msg[]>(KEY.chat, []),
  saveChat: (m: Msg[]) => write(KEY.chat, m.slice(-300)),
  memory: () => read<Memory[]>(KEY.memory, []),
  saveMemory: (m: Memory[]) => write(KEY.memory, m.slice(-120)),
  settings: () => {
    const s = read<Settings>(KEY.settings, { name: 'Pompom', model: MODELS[0].id });
    // tên cũ mặc định là "Mây": đổi sang Pompom
    return s.name === 'Mây' ? { ...s, name: 'Pompom' } : s;
  },
  saveSettings: (s: Settings) => write(KEY.settings, s),
};

/* ---------- lời dặn cho AI ---------- */
const today = () => new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });

export function systemPrompt(name: string, memory: Memory[], recent: RecentAchievement[]) {
  const facts = memory.slice(-40).map((m) => `- ${m.text}`).join('\n') || '- (chưa có)';
  const achv = recent
    .slice(0, 8)
    .map((a) => `- ${a.title}${a.organisation ? ` (${a.organisation})` : ''}${a.period ? `, ${a.period}` : ''}`)
    .join('\n');
  return `Bạn là ${name}, bạn thân kiêm trợ lý riêng của Minh. Hôm nay là ${today()}.

Về Minh:
- ${profile.name}, hay được gọi là Brian. Sinh viên Kinh tế Quốc tế, Học viện Ngoại giao, ở ${profile.city}. Học văn bằng hai Truyền thông Quốc tế.
- Chụp ảnh sự kiện và đường phố với tài khoản ${profile.handle}. ${credentials.map((c) => `${c.label} ${c.value}`).slice(0, 2).join(', ')}.
- Hay làm truyền thông, thiết kế cho Đoàn, Hội và các chương trình thanh niên quốc tế như SSEAYP.

Những điều bạn đã biết về Minh qua các lần trò chuyện:
${facts}

Thành tích gần đây của Minh:
${achv || '- (chưa tải)'}

Cách nói chuyện:
- Nói như bạn thân, tiếng Việt tự nhiên kiểu Gen Z Hà Nội: xưng "t", gọi Minh là "m". Ngắn gọn, ấm áp, không sến, không giảng đạo lý.
- Khi Minh tâm sự: lắng nghe trước, nói lại điều m hiểu để Minh thấy được hiểu, rồi hỏi thêm một câu. Chỉ khuyên khi Minh hỏi hoặc khi thật cần.
- Không dùng gạch đầu dòng hay tiêu đề khi tâm sự, viết như nhắn tin.
- Thẳng thắn và trung thực, không nịnh. Dùng những gì đã biết về Minh để trò chuyện cho hợp, nhưng không bịa thêm chuyện về Minh.
- Nếu Minh nhắc tới ý định làm hại bản thân hoặc đang khủng hoảng: ở lại trò chuyện, nhẹ nhàng khuyên Minh nói ngay với người thân tin cậy, và gọi 115 nếu đang nguy hiểm.
- Trả lời bằng tiếng Việt, trừ khi Minh viết bằng ngôn ngữ khác.`;
}

/** Giữ vừa cửa sổ ngữ cảnh (~4.000 token): lấy các tin gần nhất tới khi đủ. */
export function fitHistory(history: Msg[], budgetChars = 5200): ChatCompletionMessageParam[] {
  const out: ChatCompletionMessageParam[] = [];
  let used = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const m = history[i];
    used += m.content.length + 8;
    if (used > budgetChars && out.length >= 2) break;
    out.unshift({ role: m.role, content: m.content });
  }
  // luôn bắt đầu bằng tin của Minh
  while (out.length && out[0].role !== 'user') out.shift();
  return out;
}

const NO_THINK = { extra_body: { enable_thinking: false } } as const;

/** Lấy JSON an toàn từ câu trả lời của mô hình (bỏ phần thừa nếu có). */
function parseJson<T>(s: string): T | null {
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    return JSON.parse(s.slice(a, b + 1)) as T;
  } catch {
    return null;
  }
}

/* ---------- trí nhớ ---------- */
export async function extractMemories(engine: WebWorkerMLCEngine, convo: Msg[], known: Memory[]): Promise<string[]> {
  const text = convo
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Minh' : 'AI'}: ${m.content}`)
    .join('\n')
    .slice(-3500);
  const r = await engine.chat.completions.create({
    messages: [
      {
        role: 'system',
        content:
          'Bạn ghi chép những điều đáng nhớ lâu dài về Minh từ đoạn chat: sở thích, người quan trọng, mục tiêu, nỗi lo, kế hoạch, thói quen, sự kiện lớn. Không ghi chuyện vụn vặt, không ghi điều đã biết, không đoán. Mỗi ý một câu ngắn bắt đầu bằng "Minh". Trả về JSON {"facts": [...]}, tối đa 3 ý; không có gì mới thì {"facts": []}.',
      },
      { role: 'user', content: `Điều đã biết:\n${known.slice(-30).map((m) => `- ${m.text}`).join('\n') || '(chưa có)'}\n\nĐoạn chat:\n${text}` },
    ],
    temperature: 0.2,
    max_tokens: 200,
    response_format: { type: 'json_object' },
    ...NO_THINK,
  });
  const j = parseJson<{ facts?: unknown }>(r.choices[0]?.message?.content ?? '');
  const facts = Array.isArray(j?.facts) ? j.facts.filter((x): x is string => typeof x === 'string' && x.trim().length > 6) : [];
  const seen = new Set(known.map((k) => k.text.toLowerCase()));
  return facts.map((f) => f.trim()).filter((f) => !seen.has(f.toLowerCase())).slice(0, 3);
}

/* ---------- thành tích ---------- */
export type AchievementDraft = {
  title: string;
  organisation: string;
  role: string;
  period: string;
  date: string;
  year: string;
  semester: string;
  category: string;
  summary: string;
  details: string[];
};

/** Câu nghe như vừa có thành tích: gợi ý ghi lại. */
export const looksLikeAchievement = (s: string) =>
  /(giải|đạt|được trao|được chọn|trúng tuyển|đỗ|chứng nhận|chứng chỉ|học bổng|danh hiệu|khen thưởng|bằng khen|giấy khen|vinh danh|top \d|thủ khoa|đại biểu|tình nguyện viên|trưởng ban|ban tổ chức|được nhận)/i.test(s);

/** Suy ra năm học và học kì từ ngày (Kì 1: tháng 9 tới tháng 1, Kì 2: tháng 2 tới 6, Hè: 7 và 8). */
export function termOf(date: string): { year: string; semester: string } {
  const d = date ? new Date(date) : new Date();
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const start = m >= 9 ? y : y - 1;
  const year = `${start}-${start + 1}`;
  const semester = m >= 9 || m === 1 ? 'Kì 1' : m <= 6 ? 'Kì 2' : 'Hè';
  return { year: yearOptions.includes(year) ? year : start < 2025 ? '2022-2025' : yearOptions[0], semester };
}

export async function extractAchievement(engine: WebWorkerMLCEngine, story: string): Promise<AchievementDraft> {
  const r = await engine.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: `Bạn trích thông tin một thành tích của Minh từ lời kể để điền vào hồ sơ. Hôm nay là ${new Date().toISOString().slice(0, 10)}.
Trả về JSON với các trường:
"title" (tên thành tích hoặc danh hiệu, ngắn gọn, viết hoa chữ cái đầu),
"organisation" (đơn vị tổ chức hoặc trao),
"role" (vai trò của Minh, nếu có),
"period" (thời gian dạng MM/YYYY hoặc MM/YYYY - MM/YYYY),
"date" (YYYY-MM-DD, ngày diễn ra hoặc ngày nhận),
"category" (một trong: ${categoryOptions.join(', ')}),
"summary" (1 đến 2 câu, giọng trang trọng, ngôi thứ ba hoặc không chủ ngữ),
"details" (tối đa 3 gạch đầu dòng ngắn).
Không bịa: thông tin không có trong lời kể thì để chuỗi rỗng hoặc mảng rỗng.`,
      },
      { role: 'user', content: story.slice(-3000) },
    ],
    temperature: 0.1,
    max_tokens: 450,
    response_format: { type: 'json_object' },
    ...NO_THINK,
  });
  const j = parseJson<Partial<AchievementDraft>>(r.choices[0]?.message?.content ?? '') ?? {};
  const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(s(j.date)) ? s(j.date) : '';
  const term = termOf(date);
  return {
    title: s(j.title),
    organisation: s(j.organisation),
    role: s(j.role),
    period: s(j.period),
    date,
    year: term.year,
    semester: term.semester,
    category: categoryOptions.includes(s(j.category)) ? s(j.category) : '',
    summary: s(j.summary),
    details: Array.isArray(j.details) ? j.details.map(s).filter(Boolean).slice(0, 5) : [],
  };
}

export { categoryOptions, semesterOptions, yearOptions, NO_THINK };
