import type { Loc } from '@/data/home.i18n';

/** Live web products (not print editions). Each opens on its own domain. */
export type WebProject = {
  slug: string;
  url: string;
  title: string;
  kicker: Loc;
  year: string;
  lede: Loc;
  context: Loc;
  role: Loc;
  rooms: { no: string; name: Loc; note: Loc }[];
  shots: { src: string; alt: Loc; w: number; h: number }[];
  /** the product's own palette, used only inside its showcase block */
  tone: { bg: string; gold: string; ink: string };
};

export const WEB_PROJECTS: WebProject[] = [
  {
    slug: 'cham-ta-di-san',
    url: 'https://cham-ta-di-san.vercel.app',
    title: 'Chạm Tà Di Sản',
    kicker: { vi: 'Bảo tàng Áo dài 3D · Triển lãm số', en: '3D Áo Dài Museum · Digital exhibition', ko: '3D 아오자이 박물관 · 디지털 전시' },
    year: '2026',
    lede: {
      vi: 'Sáu mốc áo dài, từ áo tứ thân tới chiếc áo tay raglan năm 1960, được dựng thành mô hình 3D. Người xem xoay từng chiếc áo, bấm vào các điểm vàng để đọc về cổ áo, khuy cài, đường ráp, rồi mở camera ướm thử áo dài bằng AR.',
      en: 'Six áo dài milestones, from the four-panel áo tứ thân to a 1960 raglan-sleeve áo dài, rebuilt as 3D models. Visitors turn each garment, tap gold hotspots to read about the collar, buttons and seams, then open the camera to try an áo dài on in AR.',
      ko: '사폭 아오자이부터 1960년 래글런 소매 아오자이까지 여섯 시기의 옷을 3D 모델로 만들었습니다. 관람객은 옷을 돌려 보고, 금색 포인트를 눌러 깃·단추·솔기 이야기를 읽은 뒤, 카메라를 켜 AR로 직접 입어 볼 수 있습니다.',
    },
    context: {
      vi: 'Sản phẩm cho bài thuyết trình giữa kì môn Cơ sở văn hóa Việt Nam tại Học viện Ngoại giao. Web có sẵn chế độ Tour thuyết trình 3 phút để trình chiếu trên lớp.',
      en: 'Made for a midterm presentation in Foundations of Vietnamese Culture at the Diplomatic Academy of Viet Nam. A built-in 3-minute presentation tour runs the site on the classroom screen.',
      ko: '외교아카데미 「베트남 문화 기초」 중간 발표를 위해 만들었습니다. 수업 화면에서 바로 쓸 수 있는 3분 발표 투어 모드가 들어 있습니다.',
    },
    role: { vi: 'Ý tưởng, thiết kế & phát triển web', en: 'Concept, design & web development', ko: '기획 · 디자인 · 웹 개발' },
    rooms: [
      { no: '01', name: { vi: 'Tiền thân & Tiến trình Lịch sử', en: 'Origins & Historical Timeline', ko: '기원과 역사적 흐름' }, note: { vi: 'Sáu mốc áo dài 3D, xoay 360° và giải mã từng chi tiết.', en: 'Six áo dài milestones in 3D, turned 360° and decoded detail by detail.', ko: '여섯 시대의 아오자이를 3D로 360° 돌려 보며 세부를 해석합니다.' } },
      { no: '02', name: { vi: 'Truyền thống & Cách tân', en: 'Tradition & Reinvention', ko: '전통과 혁신' }, note: { vi: 'Kéo để so sánh hai dáng áo, phân định cách tân với biến tấu phản cảm.', en: 'Drag to compare two cuts and tell thoughtful reinvention from distortion.', ko: '드래그로 두 디자인을 비교하며 혁신과 왜곡을 구분합니다.' } },
      { no: '03', name: { vi: 'Áo dài & Ngoại giao Văn hóa', en: 'Áo Dài & Cultural Diplomacy', ko: '아오자이와 문화 외교' }, note: { vi: 'Tà áo trên trường quốc tế và cuộc gặp với thổ cẩm các dân tộc.', en: 'The áo dài on the world stage and its meeting with ethnic brocades.', ko: '국제 무대의 아오자이와 소수민족 직물의 만남.' } },
      { no: '04', name: { vi: 'Góc Tư liệu & Phóng sự', en: 'Documentary Corner', ko: '자료 · 르포 코너' }, note: { vi: 'Rạp chiếu di sản với phóng sự thực tế và tư liệu chọn lọc.', en: 'A heritage cinema of field reports and curated archives.', ko: '현장 르포와 엄선한 자료를 상영하는 유산 극장.' } },
      { no: 'AR', name: { vi: 'Thử Áo dài bằng AR', en: 'Try On with AR', ko: 'AR 아오자이 입어 보기' }, note: { vi: 'Mở camera, ướm áo dài lên người và chụp ảnh lưu niệm.', en: 'Open the camera, try an áo dài on and keep a souvenir photo.', ko: '카메라로 아오자이를 입어 보고 기념사진을 남깁니다.' } },
    ],
    shots: [
      { src: '/images/cham/hero.webp', w: 1446, h: 828, alt: { vi: 'Sảnh chính Chạm Tà Di Sản với áo dài 3D trong tủ kính', en: 'Chạm Tà Di Sản lobby with a 3D áo dài in a glass case', ko: '유리 진열장 속 3D 아오자이가 있는 Chạm Tà Di Sản 로비' } },
      { src: '/images/cham/phong-1.webp', w: 1446, h: 828, alt: { vi: 'Phòng 1: áo ngũ thân 3D với các điểm giải mã', en: 'Room 1: a 3D five-panel gown with decoding hotspots', ko: '1관: 해설 포인트가 있는 3D 오폭 아오자이' } },
      { src: '/images/cham/phong-2.webp', w: 1446, h: 828, alt: { vi: 'Phòng 2: thanh kéo so sánh áo dài truyền thống và cách tân', en: 'Room 2: a slider comparing traditional and reinvented áo dài', ko: '2관: 전통과 현대 아오자이를 비교하는 슬라이더' } },
    ],
    tone: { bg: '#120D0B', gold: '#C9A14A', ink: '#F5EEE1' },
  },
];
