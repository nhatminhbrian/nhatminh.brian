import { city } from '@/data/home.i18n';
import Link from 'next/link';
import { profile } from '@/data/profile';
import { L, T } from '@/components/i18n/LanguageProvider';
import { getContact } from '@/sanity/fetch';
import { HanoiClock } from '@/components/HanoiClock';

/** Contact details come from Studio (Trang chủ > Liên hệ), falling back to src/data/profile.ts. */
export async function SiteFooter() {
  const c = await getContact();
  const handleOf = (url: string, fb: string) => { const m = /instagram\.com\/([^/?#]+)/.exec(url); return m ? `@${m[1]}` : fb; };
  const tel = `tel:${c.phone.replace(/[^+\d]/g, '')}`;
  return (
    <footer id="contact" className="mt-32 border-t border-hairline">
      <div className="frame grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="eyebrow"><T k="footer.kicker" /></p>
          <p className="display mt-6 text-[clamp(2.75rem,6.2vw,6rem)] [text-wrap:balance]">
            <T k="footer.title1" /> <em className="text-steel-300"><T k="footer.title2" /></em>
          </p>
          <a
            href={`mailto:${c.email}`}
            className="glass glass-sheen mt-8 inline-flex min-h-12 items-center gap-3 rounded-full px-6 ui-label text-[0.6875rem] text-ice-100 transition-colors hover:text-white"
          >
            <T k="footer.write" /> {c.email}
            <span aria-hidden>→</span>
          </a>
          <Link
            href="/collaborate"
            className="mt-3 inline-flex min-h-12 items-center gap-3 rounded-full border border-[#38BDF8]/30 px-6 ui-label text-[0.6875rem] text-[#7dd3fc] transition-colors hover:border-[#38BDF8]/60 hover:text-ice-100 sm:ml-3"
          >
            <T k="footer.collab" />
            <span aria-hidden>→</span>
          </Link>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 self-end text-sm md:col-span-5 xl:grid-cols-[auto_minmax(0,1fr)] xl:gap-x-10">
          <div>
            <dt className="eyebrow"><T k="footer.photo" /></dt>
            <dd className="md:mt-2"><a className="inline-flex min-h-11 items-center hover:text-ice-100 md:min-h-0" href={c.instagram}>{handleOf(c.instagram, profile.handle)}</a></dd>
          </div>
          <div>
            <dt className="eyebrow"><T k="footer.personal" /></dt>
            <dd className="md:mt-2"><a className="inline-flex min-h-11 items-center hover:text-ice-100 md:min-h-0" href={c.instagramMain}>{handleOf(c.instagramMain, profile.handleMain)}</a></dd>
          </div>
          <div>
            <dt className="eyebrow">Facebook</dt>
            <dd className="md:mt-2"><a className="inline-flex min-h-11 items-center hover:text-ice-100 md:min-h-0" href={c.facebook} target="_blank" rel="noopener noreferrer">{c.facebookLabel}</a></dd>
          </div>
          <div>
            <dt className="eyebrow"><T k="footer.phone" /></dt>
            <dd className="md:mt-2"><a className="inline-flex min-h-11 items-center hover:text-ice-100 md:min-h-0" href={tel}>{c.phone}</a></dd>
          </div>
          <div className="col-start-1 row-start-3 xl:col-start-2">
            <dt className="eyebrow">LinkedIn</dt>
            <dd className="md:mt-2"><a className="inline-flex min-h-11 items-center hover:text-ice-100 md:min-h-0" href={c.linkedinUrl} target="_blank" rel="noopener noreferrer">{c.linkedinLabel}</a></dd>
          </div>
          <div className="col-span-2 row-start-4 xl:col-span-1 xl:col-start-1 xl:row-start-3">
            <dt className="eyebrow"><T k="footer.school" /></dt>
            <dd className="md:mt-2"><a className="inline-flex min-h-11 items-center whitespace-nowrap text-[13px] hover:text-ice-100 sm:text-sm md:min-h-0" href={`mailto:${c.emailSchool}`}>{c.emailSchool}</a></dd>
          </div>
        </dl>
      </div>
      <div data-footer-bar className="frame flex flex-col gap-2 border-t border-hairline py-5 ui-label text-[0.6875rem] text-steel-400 sm:flex-row sm:justify-between">
        <span>© Brian · {profile.name} - <L t={city} /></span>
        <HanoiClock />
        <span>{profile.gear}</span>
        <span className="flex gap-5"><Link href="/cv" className="inline-flex min-h-11 items-center text-ice-100 hover:text-white md:min-h-0">CV ↓</Link><Link href="/portfolios" className="inline-flex min-h-11 items-center hover:text-ice-100 md:min-h-0"><T k="footer.download" /></Link></span>
      </div>
    </footer>
  );
}
