import type { Metadata } from 'next';
import { L, Tr } from '@/components/i18n/LanguageProvider';
import { PrintButton } from '@/components/cv/PrintButton';
import { credentials, profile } from '@/data/profile';
import { getCmsAchievements, getContact, getHome } from '@/sanity/fetch';
import type { Achievement } from '@/data/types';

export const metadata: Metadata = { title: 'CV - Nguyễn Nhật Minh (Brian)', description: 'One-page CV, printable as A4.' };

const H = {
  edu: { vi: 'Học vấn', en: 'Education', ko: '학력' },
  exp: { vi: 'Hoạt động & thành tích', en: 'Experience & achievements', ko: '활동 및 성과' },
  cert: { vi: 'Chứng chỉ', en: 'Certifications', ko: '자격' },
  mile: { vi: 'Mốc thời gian', en: 'Milestones', ko: '주요 연혁' },
  contact: { vi: 'Liên hệ', en: 'Contact', ko: '연락처' },
  hint: { vi: 'Bản xem trước - khi in, nền tối và các thanh điều hướng sẽ được ẩn.', en: 'Preview - printing hides the dark background and navigation.', ko: '미리보기 - 인쇄 시 어두운 배경과 탐색 메뉴가 숨겨집니다.' },
};

/** Single-source CV: the same Studio data as the site, laid out for A4 print. */
export default async function CvPage() {
  const [achievements, home, c] = await Promise.all([getCmsAchievements(), getHome()  , getContact()]);
  const certs = achievements.filter((a) => a.category === 'Chứng chỉ');
  const exp = [...achievements.filter((a) => a.category !== 'Chứng chỉ')]
    .sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight))
    .slice(0, 16);

  return (
    <div className="cv-screen frame pb-24 pt-10">
      <div className="cv-toolbar mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="ui-label text-[0.625rem] text-steel-400"><L t={H.hint} /></p>
        <PrintButton />
      </div>

      <article className="cv-sheet mx-auto max-w-[210mm] bg-white px-[16mm] py-[14mm] text-[#111111] shadow-2xl shadow-black/50">
        <header className="grid gap-2 border-b border-[#111111]/15 pb-5">
          <h1 className="font-display text-[34px] leading-none tracking-[-0.01em]">{profile.name} <span className="text-[#111111]/45">(Brian)</span></h1>
          <p className="text-[12.5px] text-[#111111]/75"><L t={home.positioningI18n} /></p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#111111]/70">
            <span>{c.email}</span><span>{c.phone}</span><span>{c.instagram.replace(/^https?:\/\/(www\.)?/, '')}</span><a href={c.facebook}>Facebook: {c.facebookLabel}</a><a href={c.linkedinUrl}>LinkedIn: {c.linkedinLabel}</a><span><L t={home.city} /></span>
          </p>
        </header>

        <Section title={H.edu}>
          {home.lensesI18n.map((l) => (
            <Row key={l.index} left={l.meta}>
              <p className="font-semibold"><L t={l.title} /></p>
              <p className="text-[#111111]/70"><L t={l.sub} /></p>
            </Row>
          ))}
        </Section>

        <Section title={H.exp}>
          {exp.map((a) => <Entry key={a.id} a={a} />)}
        </Section>

        <div className="cv-cols grid gap-x-8 sm:grid-cols-2">
          <Section title={H.cert}>
            {(certs.length ? certs : []).map((a) => <Entry key={a.id} a={a} compact />)}
            {!certs.length && credentials.map((x) => <Row key={x.label} left={x.year}><p><span className="font-semibold">{x.label}</span> {x.value}</p></Row>)}
          </Section>
          <Section title={H.mile}>
            {home.milestonesI18n.map((m, i) => (
              <Row key={i} left={m.year}><p><L t={m.text} /></p></Row>
            ))}
          </Section>
        </div>
      </article>
    </div>
  );
}

function Section({ title, children }: { title: { vi: string; en: string; ko: string }; children: React.ReactNode }) {
  return (
    <section className="cv-section mt-6">
      <h2 className="mb-3 border-b border-[#111111]/15 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#111111]/60"><L t={title} /></h2>
      <div className="grid gap-2.5">{children}</div>
    </section>
  );
}

function Row({ left, children }: { left?: string; children: React.ReactNode }) {
  return (
    <div className="cv-item grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 text-[11.5px] leading-snug">
      <span className="text-[10.5px] tabular-nums text-[#111111]/55">{left}</span>
      <div>{children}</div>
    </div>
  );
}

function Entry({ a, compact }: { a: Achievement; compact?: boolean }) {
  return (
    <Row left={a.period}>
      <p className="font-semibold"><Tr item={a} k="title" /></p>
      <p className="text-[#111111]/70"><Tr item={a} k="organisation" />{a.role ? <> - <Tr item={a} k="role" /></> : null}</p>
      {!compact && a.summary && <p className="mt-0.5 text-[#111111]/80"><Tr item={a} k="summary" /></p>}
    </Row>
  );
}
