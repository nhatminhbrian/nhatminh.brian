import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Nhãn Quan Thế Kỷ - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '02', section: 'Portfolios', title: 'Nhãn Quan Thế Kỷ', subtitle: 'Tiểu luận thị giác về tính vật chất của truyền thông.', path: '/portfolios/nhan-quan-the-ky' });
}
