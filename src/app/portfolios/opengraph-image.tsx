import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Portfolios - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '02', section: 'Portfolios', title: 'Portfolios', subtitle: 'Bản web của các portfolio in, cùng sản phẩm web Chạm Tà Di Sản.', path: '/portfolios' });
}
