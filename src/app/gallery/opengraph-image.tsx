import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Gallery - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '01', section: 'Gallery', title: 'Gallery', subtitle: 'Ảnh sự kiện theo năm và theo nhóm đối tác, chụp bởi Brian.', path: '/gallery' });
}
