'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang, tr, type Lang } from '@/i18n/pick';
import type { Achievement } from '@/data/types';
import type { CvData } from '@/data/cv';

export type CvContact = { email: string; emailSchool: string; phone: string; instagram: string; facebook: string; facebookLabel: string; linkedinUrl: string; linkedinLabel: string };
type Props = { cv: CvData & { level: number }; contact: CvContact; starred: Achievement[]; photo: { src: string; blur?: string } };

const NAME = { vi: 'Nguyễn Nhật Minh', en: 'Nhat Minh Nguyen', ko: '응우옌 녓 민' };
const FORMATS: { id: Lang; label: string; hint: string }[] = [
  { id: 'vi', label: 'Tiếng Việt', hint: 'Có ảnh' },
  { id: 'en', label: 'English', hint: 'No photo' },
  { id: 'ko', label: '한국어', hint: '이력서' },
];
const VI_LEVEL = ['nhất', 'hai', 'ba', 'tư'];
const EN_LEVEL = ['First', 'Second', 'Third', 'Fourth'];

function titleFor(cv: Props['cv'], lang: Lang) {
  const t = pickLang(cv.title, lang);
  const word = lang === 'vi' ? VI_LEVEL[cv.level - 1] : lang === 'en' ? EN_LEVEL[cv.level - 1] : String(cv.level);
  return t.replace('{year}', word ?? String(cv.level));
}

/** Major names that must never break across lines on the CV header. */
const MAJORS = ['International Economics', 'Kinh tế Quốc tế', '국제경제학과'];

/** Keeps the major on one line; in the right-aligned English header the major leads and the year follows. */
function TitleLine({ text, stacked }: { text: string; stacked?: boolean }) {
  const m = MAJORS.find((x) => text.includes(x));
  if (!m) return <>{text}</>;
  const [before, after] = text.split(m);
  if (stacked) {
    const rest = `${before} ${after}`.replace(/\s+/g, ' ').trim();
    return (
      <>
        <span className="block whitespace-nowrap">{m}</span>
        {rest && <span className="block whitespace-nowrap">{rest}</span>}
      </>
    );
  }
  return <>{before}<span className="whitespace-nowrap">{m}</span>{after}</>;
}

const UI = {
  hint: { vi: 'Mỗi ngôn ngữ có một mẫu CV cố định. Khi in, nền tối và thanh điều hướng sẽ được ẩn.', en: 'Each language has its own locked CV format. Printing hides the dark background and navigation.', ko: '언어마다 고정된 이력서 양식이 있습니다. 인쇄 시 어두운 배경과 메뉴는 숨겨집니다.' },
  print: { vi: 'In / Lưu PDF A4', en: 'Print / Save A4 PDF', ko: '인쇄 / A4 PDF 저장' },
  format: { vi: 'Định dạng', en: 'Format', ko: '양식' },
};

export function CvView(props: Props) {
  const { locale } = useLocale();
  const [chosen, setChosen] = useState<Lang | null>(null);
  const fmt = chosen ?? locale;
  // bản CV tiếng Hàn cần font Hàn, kể cả khi cả trang đang ở tiếng Việt
  useEffect(() => {
    if (fmt === 'ko') void import('@/components/i18n/koreanFonts');
  }, [fmt]);
  return (
    <div className="resume-screen frame pb-24 pt-10">
      <div className="resume-toolbar mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-3">
          <p className="max-w-[60ch] text-[13px] text-steel-300">{pickLang(UI.hint, locale)}</p>
          <div role="radiogroup" aria-label={pickLang(UI.format, locale)} className="flex w-fit flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={fmt === f.id}
                onClick={() => setChosen(f.id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13px] transition-colors ${fmt === f.id ? 'bg-ice-100 text-night-950' : 'text-ice-300 hover:text-ice-100'}`}
              >
                {f.label}
                <span className={`text-[11px] ${fmt === f.id ? 'text-night-950/70' : 'text-steel-400'}`}>{f.hint}</span>
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ice-100 px-5 ui-label text-[0.6875rem] text-night-950 transition-colors hover:bg-white">
          {pickLang(UI.print, locale)} <span aria-hidden>↓</span>
        </button>
      </div>

      <FitWidth>
        {fmt === 'vi' && <ClassicSheet {...props} lang="vi" withPhoto />}
        {fmt === 'en' && <ClassicSheet {...props} lang="en" />}
        {fmt === 'ko' && <KoreanSheet {...props} />}
      </FitWidth>
    </div>
  );
}

/** Scales the A4 sheet down to the viewport on phones (no horizontal scroll); print is unaffected. */
function FitWidth({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ k: 1, h: 0 });
  useEffect(() => {
    const el = box.current, sheet = inner.current;
    if (!el || !sheet) return;
    const ro = new ResizeObserver(() => {
      const k = Math.min(1, el.clientWidth / sheet.scrollWidth);
      setFit({ k, h: sheet.scrollHeight * k });
    });
    ro.observe(el);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="resume-scroll w-full overflow-hidden" style={fit.k < 1 ? { height: fit.h } : undefined}>
      <div ref={inner} className="resume-fit w-fit origin-top-left md:mx-auto" style={fit.k < 1 ? { transform: `scale(${fit.k})` } : undefined}>
        {children}
      </div>
    </div>
  );
}

/* ───────────── VI (with photo) and EN (no photo): label rail + hairline sections ───────────── */

const LABELS = {
  vi: { contact: 'Thông tin liên hệ', profile: 'Giới thiệu chung', edu: 'Học vấn', exp: 'Kinh nghiệm làm việc', act: 'Hoạt động & thành tích', cert: 'Chứng chỉ', interests: 'Lĩnh vực quan tâm', phone: 'Điện thoại', email: 'Email', school: 'Email trường', address: 'Địa chỉ', links: 'Liên kết' },
  en: { contact: 'Contact', profile: 'Profile', edu: 'Education', exp: 'Professional experience', act: 'Activities & achievements', cert: 'Certificates', interests: 'Interests', phone: 'Phone', email: 'Email', school: 'School Email', address: 'Address', links: 'Links' },
};

function ClassicSheet({ cv, contact, starred, lang, withPhoto }: Props & { lang: 'vi' | 'en'; withPhoto?: boolean }) {
  const L = LABELS[lang];
  const p = (v: Parameters<typeof pickLang>[0]) => pickLang(v, lang);
  const vi = lang === 'vi';
  return (
    <article lang={lang} className={`resume-sheet resume-${lang} mx-auto w-[210mm] min-w-[210mm] bg-[#fafafa] px-[13mm] py-[14mm] text-[#111] shadow-2xl shadow-black/50`}>
      <header className={`flex items-start justify-between gap-8 ${withPhoto ? 'pb-6' : 'pb-8'}`}>
        <div className={vi ? 'pt-8' : ''}>
          <h1 className={vi ? 'font-display text-[44px] leading-none tracking-[-0.015em] [-webkit-text-stroke:0.7px_currentColor]' : 'text-[34px] font-extrabold leading-none tracking-[-0.02em]'}>{NAME[lang]}</h1>
          {vi && <p className="mt-3 text-[17px] uppercase tracking-[0.02em] text-[#222]"><TitleLine text={titleFor(cv, lang)} /></p>}
        </div>
        {vi && withPhoto && (
          <div className="resume-idphoto relative aspect-[3/4] h-[152px] w-[114px] shrink-0 overflow-hidden border border-[#111]/25 bg-white">
            <Image src={cv.photoUrl ?? '/images/anh-the.jpg'} alt="Ảnh thẻ" fill sizes="114px" className="object-cover object-top" />
          </div>
        )}
        {!vi && <p className="shrink-0 text-right text-[20px] font-light leading-tight"><TitleLine text={titleFor(cv, lang)} stacked={lang === 'en'} /></p>}
      </header>

      <Block label={L.contact}>
        <div className="grid grid-cols-[1fr_1.15fr] gap-x-6 gap-y-0.5 text-[11px]">
          <p><b>{L.phone}</b>: {contact.phone}</p>
          <p><b>{L.email}</b>: {contact.email}</p>
          {cv.address ? <p><b>{L.address}</b>: {cv.address}</p> : <p><b>LinkedIn</b>: <a href={contact.linkedinUrl}>{contact.linkedinLabel}</a></p>}
          <p className="col-span-2 whitespace-nowrap"><b>{L.school}</b>: {contact.emailSchool}</p>
          <p className="col-span-2 mt-1 text-[10.5px] text-[#444]">Portfolio: nhatminhbrian.vercel.app · Instagram: @_wandergraph_ · Facebook: {contact.facebookLabel}{cv.address ? ` · LinkedIn: ${contact.linkedinLabel}` : ''}</p>
        </div>
      </Block>

      <Block label={L.profile}>
        <p className="text-justify text-[11.5px] leading-[1.55]">{p(cv.summary)}</p>
      </Block>

      <Block label={L.edu}>
        <div className="grid gap-3">
          {cv.education.map((e, i) => (
            <div key={i}>
              <p className="text-[12px] font-bold uppercase">{p(e.school)} | {e.period}</p>
              <p className="text-[11.5px]">{p(e.degree)}</p>
              <Bullets items={e.bullets.map(p)} />
            </div>
          ))}
        </div>
      </Block>

      <Block label={L.exp}>
        <div className="grid gap-3">
          {cv.experience.map((x, i) => (
            <div key={i}>
              <p className="text-[12px] font-bold">{p(x.org)}{x.location ? ` - ${p(x.location)}` : ''} | {x.period}</p>
              <p className="text-[11.5px]">{p(x.role)}</p>
              <Bullets items={x.bullets.map(p)} />
            </div>
          ))}
        </div>
      </Block>

      {starred.length > 0 && (
        <Block label={L.act}>
          <ul className="grid gap-1.5">
            {starred.map((a) => (
              <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 text-[11px] leading-snug">
                <span>
                  <b>{tr(a, 'title', lang) as string}</b>
                  <span className="text-[#444]"> - {tr(a, 'organisation', lang) as string}{a.role ? `, ${tr(a, 'role', lang) as string}` : ''}</span>
                </span>
                <span className="whitespace-nowrap tabular-nums text-[#555]">{a.period}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      <Block label={L.cert}>
        <div className="grid grid-cols-2 gap-x-6 text-[11.5px]">
          {cv.certificates.map((c) => (
            <div key={c.name}>
              <p className="font-bold">{c.name} | {c.year}</p>
              <p>{c.score}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block label={L.interests} last>
        <p className="text-[11.5px] font-bold uppercase leading-relaxed">{cv.interests.split('|').map((s) => s.trim()).join(' | ')}</p>
      </Block>
    </article>
  );
}

function Block({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <section className={`resume-block grid grid-cols-[34mm_minmax(0,1fr)] gap-x-4 border-t border-[#111]/70 py-4 ${last ? '' : ''}`}>
      <h2 className="text-[11px] font-bold uppercase leading-tight tracking-[0.02em]">{label}</h2>
      <div>{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-1 list-disc pl-5 text-justify text-[11.5px] leading-[1.5] marker:text-[#111]">
      {items.filter(Boolean).map((b, i) => <li key={i}>{b}</li>)}
    </ul>
  );
}

/* ───────────── KO: standard 이력서 (photo cell, ruled tables, reverse chronological) ───────────── */

function KoreanSheet({ cv, contact, starred }: Props) {
  const p = (v: Parameters<typeof pickLang>[0]) => pickLang(v, 'ko');
  const today = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
  const th = 'border border-[#111]/60 bg-[#eef1f4] px-2 py-1.5 text-[11px] font-semibold';
  const td = 'border border-[#111]/60 px-2 py-1.5 text-[11px] align-top';
  return (
    <article lang="ko" className="resume-sheet resume-ko mx-auto w-[210mm] min-w-[210mm] bg-white px-[14mm] py-[14mm] text-[#111] shadow-2xl shadow-black/50">
      <h1 className="mb-6 text-center text-[28px] font-bold tracking-[0.6em]">이력서</h1>

      <table className="w-full border-collapse">
        <tbody>
          <tr>
            <td rowSpan={5} className="w-[34mm] border border-[#111]/60 p-1.5 align-middle">
              <div className="resume-idphoto relative mx-auto aspect-[3/4] h-[40mm] w-[30mm] overflow-hidden border border-[#111]/25 bg-white">
                <Image src={cv.photoUrl ?? '/images/anh-the.jpg'} alt="사진" fill sizes="120px" className="object-cover object-top" />
              </div>
            </td>
            <th className={th} rowSpan={2}>성명</th>
            <th className={`${th} w-[18mm]`}>한글</th>
            <td className={td} colSpan={3}>{NAME.ko}</td>
          </tr>
          <tr>
            <th className={th}>영문</th>
            <td className={td} colSpan={3}>NGUYEN NHAT MINH (Brian)</td>
          </tr>
          <tr>
            <th className={th} colSpan={2}>소속</th>
            <td className={td} colSpan={3}>{titleFor(cv, 'ko')}</td>
          </tr>
          <tr>
            <th className={th} colSpan={2}>연락처</th>
            <td className={td}>{contact.phone}</td>
            <th className={th}>{cv.birthDate ? '생년월일' : '국적'}</th>
            <td className={td}>{cv.birthDate ?? '베트남'}</td>
          </tr>
          <tr>
            <th className={th} colSpan={2}>이메일</th>
            <td className={td} colSpan={3}>{contact.email}<br /><span className="whitespace-nowrap">{contact.emailSchool}</span>{cv.address ? <><br />{cv.address}</> : null}</td>
          </tr>
        </tbody>
      </table>

      <KoTable title="학력사항" head={['기간', '학교명', '전공 / 내용', '구분']} widths={['32mm', '', '', '18mm']}>
        {cv.education.map((e, i) => (
          <tr key={i}>
            <td className={`${td} whitespace-nowrap text-[10.5px] tabular-nums`}>{e.period.replace('-', ' ~ ')}</td>
            <td className={td}>{p(e.school)}</td>
            <td className={td}>{p(e.degree)}</td>
            <td className={`${td} text-center`}>{e.kind ? p(e.kind) : ''}</td>
          </tr>
        ))}
      </KoTable>

      <KoTable title="경력사항" head={['기간', '기관명', '직위', '담당업무']} widths={['32mm', '40mm', '32mm', '']}>
        {cv.experience.map((x, i) => (
          <tr key={i}>
            <td className={`${td} whitespace-nowrap text-[10.5px] tabular-nums`}>{x.period.replace('-', ' ~ ')}</td>
            <td className={td}>{p(x.org)}</td>
            <td className={td}>{p(x.role)}</td>
            <td className={td}>{x.bullets.map(p).filter(Boolean).join(' ')}</td>
          </tr>
        ))}
      </KoTable>

      <KoTable title="자격증 및 어학능력" head={['취득연도', '자격 / 어학명', '등급 / 점수', '발급기관']} widths={['32mm', '', '30mm', '']}>
        {cv.certificates.map((c) => (
          <tr key={c.name}>
            <td className={`${td} tabular-nums`}>{c.year}</td>
            <td className={td}>{c.name}</td>
            <td className={td}>{/TOPIK/i.test(c.name) ? `${c.score}급` : c.score}</td>
            <td className={td}>{c.issuer ?? ''}</td>
          </tr>
        ))}
      </KoTable>

      {starred.length > 0 && (
        <KoTable title="대외활동 및 수상경력" head={['기간', '활동 / 수상명', '기관']} widths={['32mm', '', '52mm']}>
          {starred.map((a) => (
            <tr key={a.id}>
              <td className={`${td} whitespace-nowrap text-[10.5px] tabular-nums`}>{a.period}</td>
              <td className={td}>{tr(a, 'title', 'ko') as string}</td>
              <td className={td}>{tr(a, 'organisation', 'ko') as string}</td>
            </tr>
          ))}
        </KoTable>
      )}

      <KoTable title="자기소개 요약 및 관심분야" head={[]} widths={[]}>
        <tr>
          <td className={`${td} leading-relaxed`}>
            {p(cv.summary)}
            <p className="mt-1.5 font-semibold">{cv.interests}</p>
          </td>
        </tr>
      </KoTable>

      <p className="mt-8 text-center text-[12px]">위의 기재 사항은 사실과 다름이 없음을 확인합니다.</p>
      <p className="mt-3 text-center text-[12px] tabular-nums">{today}</p>
      <p className="mt-3 text-right text-[12px]">작성자: {NAME.ko} (인)</p>
    </article>
  );
}

function KoTable({ title, head, widths, children }: { title: string; head: string[]; widths: string[]; children: React.ReactNode }) {
  return (
    <section className="resume-block mt-6">
      <h2 className="mb-1.5 text-[13px] font-bold">■ {title}</h2>
      <table className="w-full table-fixed border-collapse">
        {head.length > 0 && (
          <>
            <colgroup>{widths.map((w, i) => <col key={i} style={w ? { width: w } : undefined} />)}</colgroup>
            <thead>
              <tr>{head.map((h) => <th key={h} className="border border-[#111]/60 bg-[#eef1f4] px-2 py-1.5 text-[11px] font-semibold">{h}</th>)}</tr>
            </thead>
          </>
        )}
        <tbody>{children}</tbody>
      </table>
    </section>
  );
}
