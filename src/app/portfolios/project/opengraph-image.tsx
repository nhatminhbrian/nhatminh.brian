import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Project Portfolio - Brian · Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ index: '02', section: 'Portfolios', title: 'Project Portfolio', subtitle: 'luminescent., The Closet và ảnh đường phố chọn lọc, bản dựng lại cho web.', path: '/portfolios/project' });
}
