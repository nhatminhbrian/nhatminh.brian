import type { ExhibitionMode, FolderView } from '@/data/types';

export type Mode = Exclude<ExhibitionMode, 'auto'>;

/** Studio choice wins; otherwise pick by group, title and the album's aspect ratios. */
export function resolveMode(f: Pick<FolderView, 'exhibitionMode' | 'title' | 'organization' | 'partnerGroup' | 'images' | 'story'>): Mode {
  if (f.exhibitionMode && f.exhibitionMode !== 'auto') return f.exhibitionMode;
  const t = `${f.title} ${f.organization ?? ''}`.toLowerCase();
  const wide = f.images.filter((p) => p.width / p.height > 1.3).length / Math.max(1, f.images.length);
  if (/luminescent|sân khấu|stage|concert|show|nhạc kịch|theatre/.test(t)) return 'cinema-widescreen';
  if (/portrait|chân dung|sunset|closet|eden|lookbook|fashion|thời trang/.test(t)) return 'editorial-lookbook';
  if (/bảo tàng|museum|long biên|heritage|di sản|gyeongbok|kiến trúc|street|phố/.test(t) || f.partnerGroup === 'street') return 'museum-monograph';
  if ((f.story?.join(' ').length ?? 0) > 700) return 'split-narrative';
  if (wide > 0.75 && f.images.length <= 8) return 'cinema-widescreen';
  return 'light-table';
}

export const MODE_LABEL: Record<Mode, { vi: string; en: string; ko: string }> = {
  'light-table': { vi: 'Bàn soi phim', en: 'Light table', ko: '라이트 테이블' },
  'cinema-widescreen': { vi: 'Màn ảnh rộng', en: 'Widescreen', ko: '와이드스크린' },
  'editorial-lookbook': { vi: 'Lookbook', en: 'Lookbook', ko: '룩북' },
  'museum-monograph': { vi: 'Chuyên khảo', en: 'Monograph', ko: '모노그래프' },
  'split-narrative': { vi: 'Tự sự', en: 'Narrative', ko: '내러티브' },
};
