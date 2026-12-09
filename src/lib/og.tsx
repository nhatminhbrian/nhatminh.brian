import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

/*
 * Ảnh xem trước khi gửi link (Messenger, Zalo, LinkedIn, X...). Cùng bảng màu Nocturnal Steel
 * với trang, chữ Newsreader + Be Vietnam Pro (bản TTF trong src/fonts/og, đủ dấu tiếng Việt).
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = 'image/png';

let fonts: Promise<{ name: string; data: Buffer; weight: 300 | 500; style: 'normal' | 'italic' }[]> | null = null;
function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), 'src/fonts/og/Newsreader_300Light.ttf')).then((data) => ({ name: 'Newsreader', data, weight: 300 as const, style: 'normal' as const })),
    readFile(join(process.cwd(), 'src/fonts/og/Newsreader_300Light_Italic.ttf')).then((data) => ({ name: 'Newsreader', data, weight: 300 as const, style: 'italic' as const })),
    readFile(join(process.cwd(), 'src/fonts/og/BeVietnamPro_500Medium.ttf')).then((data) => ({ name: 'Be Vietnam Pro', data, weight: 500 as const, style: 'normal' as const })),
  ]);
  return fonts;
}

/** Chỉ ảnh trên Sanity CDN mới đưa vào thẻ (ép sang JPEG, cắt đúng khung). */
function coverUrl(src?: string) {
  if (!src || !src.startsWith('https://cdn.sanity.io/')) return undefined;
  const u = new URL(src);
  u.searchParams.set('w', '520');
  u.searchParams.set('h', '630');
  u.searchParams.set('fit', 'crop');
  u.searchParams.set('fm', 'jpg');
  u.searchParams.set('q', '80');
  return u.toString();
}

export type OgCard = {
  /** số mục như trên thanh điều hướng, ví dụ "02" */
  index: string;
  section: string;
  title: string;
  subtitle?: string;
  /** đường dẫn hiện ở chân thẻ, ví dụ "/gallery" */
  path: string;
  cover?: string;
};

export async function ogImage({ index, section, title, subtitle, path, cover }: OgCard) {
  const img = coverUrl(cover);
  const len = title.length;
  const titleSize = img ? (len > 46 ? 58 : len > 28 ? 70 : 86) : len > 52 ? 66 : len > 30 ? 82 : 104;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: 'radial-gradient(60% 70% at 78% 30%, rgba(56,189,248,0.16), rgba(7,13,20,0) 70%), linear-gradient(160deg, #04070D 0%, #070D14 60%, #04070D 100%)',
          color: '#F4F7FA',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '60px 68px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Be Vietnam Pro', fontSize: 19, letterSpacing: 4, color: '#8FA3B8' }}>
            <span>
              ({index}) {section.toUpperCase()}
            </span>
            {!img && <span>BRIAN · NGUYỄN NHẬT MINH</span>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontFamily: 'Newsreader', fontWeight: 300, fontSize: titleSize, lineHeight: 1.04, letterSpacing: -1.5 }}>{title}</div>
            {subtitle && (
              <div style={{ display: 'flex', fontFamily: 'Newsreader', fontStyle: 'italic', fontWeight: 300, fontSize: 34, lineHeight: 1.25, color: '#B8CEE0', marginTop: 18, maxWidth: 900 }}>
                {subtitle.length > 110 ? `${subtitle.slice(0, 107).trimEnd()}...` : subtitle}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontFamily: 'Be Vietnam Pro', fontSize: 21, color: '#E2EDF5' }}>
            <span style={{ fontFamily: 'Newsreader', fontSize: 40, lineHeight: 1 }}>
              Brian<span style={{ color: '#8FA3B8' }}>.</span>
            </span>
            <span style={{ display: 'flex', height: 1, width: 64, background: 'rgba(255,255,255,0.3)' }} />
            <span style={{ color: '#8FA3B8' }}>nhatminhbrian.vercel.app{path}</span>
          </div>
        </div>
        {img && (
          <div style={{ display: 'flex', position: 'relative', width: 430, height: '100%' }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={img} width={430} height={630} style={{ width: 430, height: 630, objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', background: 'linear-gradient(90deg, #070D14 0%, rgba(7,13,20,0) 35%)' }} />
          </div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
}
