import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Publications & Research - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '05', section: 'Publications', title: 'Publications & Research', subtitle: 'Bài viết tạp chí ảnh, tiểu luận văn hoá và nghiên cứu kinh tế.', path: '/essays' });
}
