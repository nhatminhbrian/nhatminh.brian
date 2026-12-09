import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Cùng làm dự án - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '04', section: 'Collaborate', title: 'Cùng làm dự án', subtitle: 'Nhiếp ảnh, truyền thông, dự án thanh niên và quốc tế. Ba bước ngắn để bắt đầu.', path: '/collaborate' });
}
