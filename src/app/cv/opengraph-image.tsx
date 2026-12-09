import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'CV · Nguyễn Nhật Minh - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: 'CV', section: 'Curriculum Vitae', title: 'CV · Nguyễn Nhật Minh', subtitle: 'Kinh tế Quốc tế, Học viện Ngoại giao. Bản tiếng Việt, tiếng Anh và tiếng Hàn.', path: '/cv' });
}
