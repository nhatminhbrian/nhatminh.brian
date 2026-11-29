/** Year-of-study engine: rolls "second-year" to "third-year" (and vi/ko equivalents) every September. */
export type StudyCfg = { startYear: number; rolloverMonth: number; totalYears: number; auto: boolean; manualLevel?: number | null };

export const STUDY_DEFAULT: StudyCfg = { startYear: 2025, rolloverMonth: 9, totalYears: 4, auto: true };

/** 1-based level in Asia/Ho_Chi_Minh time. Sept 2025 - Aug 2026 = 1, Sept 2026 - Aug 2027 = 2, ... */
export function yearLevel(cfg: StudyCfg = STUDY_DEFAULT, now: Date = new Date()): number {
  if (!cfg.auto && cfg.manualLevel) return Math.min(Math.max(1, cfg.manualLevel), cfg.totalYears);
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: 'numeric' }).formatToParts(now);
  const y = Number(parts.find((p) => p.type === 'year')?.value);
  const m = Number(parts.find((p) => p.type === 'month')?.value);
  const level = y - cfg.startYear + (m >= cfg.rolloverMonth ? 1 : 0);
  return Math.min(Math.max(1, level), cfg.totalYears);
}

const VI = ['nhất', 'hai', 'ba', 'tư', 'năm'];
const EN = ['first', 'second', 'third', 'fourth', 'fifth'];
const EN_NUM = ['1st', '2nd', '3rd', '4th', '5th'];
const cap = (src: string, w: string) => (src[0] === src[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w);

const RE_VI = /(sinh viên|SV)(\s+)năm(\s+)(nhất|hai|ba|tư|bốn)\b/giu;
const RE_EN = /\b(first|second|third|fourth|1st|2nd|3rd|4th)([- ])year\b/gi;
const RE_KO = /(?<!\d)([1-4])학년/g;

/** Rewrites every "năm hai" / "second-year" / "2학년" style phrase to the current level. */
export function applyStudyYear(s: string, level: number): string {
  if (!s || s.length < 4) return s;
  const i = level - 1;
  let out = s;
  if (/năm/i.test(out)) out = out.replace(RE_VI, (_m, who, a, b, w) => `${who}${a}năm${b}${cap(w, VI[i])}`);
  if (/year/i.test(out)) out = out.replace(RE_EN, (_m, w, sep) => `${/\d/.test(w) ? EN_NUM[i] : cap(w, EN[i])}${sep}year`);
  if (out.includes('학년')) out = out.replace(RE_KO, `${level}학년`);
  return out;
}

export function deepApplyStudyYear<T>(v: T, level: number): T {
  if (typeof v === 'string') return applyStudyYear(v, level) as T;
  if (Array.isArray(v)) return v.map((x) => deepApplyStudyYear(x, level)) as T;
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = deepApplyStudyYear(x, level);
    return out as T;
  }
  return v;
}

export const LEVEL_WORD = { vi: VI, en: EN };
