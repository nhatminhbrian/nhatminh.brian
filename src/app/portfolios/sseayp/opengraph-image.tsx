import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'SSEAYP 49th Photo Portfolio - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '02', section: 'Portfolios', title: 'SSEAYP 49th Photo Portfolio', subtitle: 'Đoàn Việt Nam trên Tàu Thanh niên Đông Nam Á - Nhật Bản, kể trong bốn chương.', path: '/portfolios/sseayp' });
}
