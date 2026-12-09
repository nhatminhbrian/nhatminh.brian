import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Thành tích - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '03', section: 'Achievements', title: 'Thành tích', subtitle: 'Theo năm học, học kì và lĩnh vực, từ 2022 đến nay.', path: '/achievements' });
}
