/**
 * Credits for the cinema-archival showcase cards (Featured Works, /portfolios, /gallery).
 * Keyed by edition slug or gallery collection slug. Quotes are Minh's own words from the PDFs.
 */
export type ShowcaseCredit = {
  year: string;
  role: string;
  yearSemester: string;
  gearClient: string;
  specs: string;
  quote: string;
  loc?: Partial<Record<'role' | 'yearSemester' | 'gearClient' | 'quote', { vi?: string; en?: string; ko?: string }>>;
};

export const editionCredits: Record<string, ShowcaseCredit> = {
  project: {
    year: '2025',
    role: 'Author · Photographer · Designer',
    yearSemester: '2024-2025 · Kì 2',
    gearClient: 'Application portfolio · Personal project',
    specs: '42PP · EN',
    quote: 'Photography is not just my passion but my way of expressing perspectives and identities.',
    loc: {
      role: { vi: 'Tác giả · Nhiếp ảnh · Thiết kế', en: 'Author · Photographer · Designer', ko: '저자 · 사진 · 디자인' },
      yearSemester: { vi: '2024-2025 · Kì 2', en: '2024-2025 · Semester 2', ko: '2024-2025 · 2학기' },
      gearClient: { vi: 'Portfolio ứng tuyển · Dự án cá nhân', en: 'Application portfolio · Personal project', ko: '지원용 포트폴리오 · 개인 프로젝트' },
      quote: { vi: 'Nhiếp ảnh không chỉ là đam mê, mà là cách mình bày tỏ góc nhìn và bản sắc.', en: 'Photography is not just my passion but my way of expressing perspectives and identities.', ko: '사진은 단순한 열정이 아니라 나의 시선과 정체성을 표현하는 방식입니다.' },
    },
  },
  sseayp: {
    year: '2026',
    role: 'Media collaborator · Photographer',
    yearSemester: '2025-2026 · Kì 2',
    gearClient: 'SSEAYP 49th Viet Nam Contingent',
    specs: '16PP · 4 ACTS',
    quote: 'Behind the lens, my mission was never just to document schedules. I wanted to freeze time.',
    loc: {
      role: { vi: 'Cộng tác truyền thông · Nhiếp ảnh', en: 'Media collaborator · Photographer', ko: '미디어 협업 · 사진' },
      yearSemester: { vi: '2025-2026 · Kì 2', en: '2025-2026 · Semester 2', ko: '2025-2026 · 2학기' },
      gearClient: { vi: 'Đoàn đại biểu Việt Nam SSEAYP 49', en: 'SSEAYP 49th Viet Nam Contingent', ko: 'SSEAYP 49기 베트남 대표단' },
      quote: { vi: 'Sau ống kính, nhiệm vụ của mình chưa bao giờ chỉ là ghi lại lịch trình. Mình muốn giữ lại thời gian.', en: 'Behind the lens, my mission was never just to document schedules. I wanted to freeze time.', ko: '렌즈 뒤에서 제 임무는 일정을 기록하는 것만이 아니었습니다. 시간을 멈추고 싶었어요.' },
    },
  },
  'nhan-quan-the-ky': {
    year: '2026',
    role: 'Photographer · Art direction',
    yearSemester: '2025-2026 · Kì 2',
    gearClient: 'Đại cương truyền thông quốc tế',
    specs: '12PP · VI',
    quote: 'Mỗi vết xước, một thế kỷ.',
    loc: {
      role: { vi: 'Nhiếp ảnh · Chỉ đạo nghệ thuật', en: 'Photographer · Art direction', ko: '사진 · 아트 디렉션' },
      yearSemester: { vi: '2025-2026 · Kì 2', en: '2025-2026 · Semester 2', ko: '2025-2026 · 2학기' },
      gearClient: { vi: 'Đại cương truyền thông quốc tế', en: 'Intro to International Communication', ko: '국제 커뮤니케이션 개론' },
      quote: { vi: 'Mỗi vết xước, một thế kỷ.', en: 'Every scratch, a century.', ko: '긁힌 자국 하나마다, 한 세기.' },
    },
  },
};

export const collectionCredits: Record<string, ShowcaseCredit> = {
  sseayp: {
    year: '2026',
    role: 'Event photographer',
    yearSemester: '2025-2026 · Kì 2',
    gearClient: 'Canon 6D · EF 24-105mm f/4',
    specs: 'Event · 29 frames',
    quote: 'Through my viewfinder, it is an ecosystem of raw emotions.',
  },
  'doan-thanh-nien-hvng': {
    year: '2026',
    role: 'Collaborator · Photographer',
    yearSemester: '2025-2026 · Kì 1',
    gearClient: 'D.A.V Youth Union',
    specs: 'Client · 12 frames',
    quote: 'A place I deeply and proudly call “Home”.',
  },
  'street-heritage': {
    year: '2023-26',
    role: 'Street & documentary',
    yearSemester: 'Personal archive',
    gearClient: 'Canon 6D · EF 24-105mm f/4',
    specs: 'Personal · 21 frames',
    quote: 'My grandfather was a photojournalist. Through him I learned the power of capturing real life.',
  },
  'concept-studio': {
    year: '2023-25',
    role: 'Concept · Lighting · Post',
    yearSemester: '2022-2025',
    gearClient: 'VAXcine crew · Jan21st Studio',
    specs: 'Studio · 37 frames',
    quote: 'If Red Sun is the relentless pursuit, then Blue Moon is the quiet surrender.',
  },
  'youth-events': {
    year: '2022-25',
    role: 'Event recap photographer',
    yearSemester: '2022-2025',
    gearClient: 'THPT Chuyên Ngoại ngữ clubs',
    specs: 'Event · 22 frames',
    quote: 'As an “observer,” my responsibility is to capture these moments as truthfully as possible.',
  },
};
