/**
 * Home-page copy in VI / EN / KO. Rendered with <L t={…} /> so every block follows
 * the interface language. Keep the three languages in step when editing.
 */
export type Loc = { vi: string; en: string; ko: string };

export const city: Loc = { vi: 'Hà Nội, Việt Nam', en: 'Hanoi, Vietnam', ko: '베트남 하노이' };

export const positioningI18n: Loc = { vi: 'Tư duy phân tích x Kể chuyện bằng hình ảnh', en: 'Analytical Mind x Visual Storytelling', ko: '분석적 사고 x 시각적 스토리텔링' };
export const statusI18n: Loc = {
  vi: 'Hà Nội, VN - Kinh tế Quốc tế & Truyền thông @ HVNG - Sẵn sàng hợp tác 2026',
  en: 'Hanoi, VN - International Economics & Media @ DAV - Open to 2026 Collaborations',
  ko: '베트남 하노이 - 외교아카데미 국제경제 & 미디어 - 2026 협업 가능',
};

export const lensesI18n = [
  {
    index: '(A)',
    label: { vi: 'Lăng kính A', en: 'Lens A', ko: '렌즈 A' } as Loc,
    title: { vi: 'Kinh tế Quốc tế', en: 'International Economics', ko: '국제경제학' } as Loc,
    sub: { vi: 'International Economics', en: 'Kinh tế Quốc tế', ko: 'International Economics' } as Loc,
    meta: 'DAV · KTQT52C1 · 2025 - 2029',
    body: [
      {
        vi: 'Cử nhân ngành Kinh tế Quốc tế tại Học viện Ngoại giao (2025-2029), tập trung vào kinh tế học, kinh doanh quốc tế và hệ thống thị trường - rèn luyện tư duy phân tích và ra quyết định qua phương pháp học tình huống.',
        en: 'Bachelor of International Economics at the Diplomatic Academy of Vietnam (2025-2029), focused on economics, international business and market systems - sharpening analysis and decision-making through case-study learning.',
        ko: '베트남 외교아카데미 국제경제학 학사 과정(2025-2029). 경제학, 국제경영, 시장 시스템을 중심으로 사례 연구 방식을 통해 분석력과 의사결정 역량을 키우고 있습니다.',
      },
      {
        vi: 'Phát triển bền vững không chỉ được đo bằng chính sách, dữ liệu hay chỉ số kinh tế, mà còn bằng những trải nghiệm sống, cảm xúc con người và những tiếng nói thường không được lắng nghe.',
        en: 'Sustainable development is not only measured through policies, data or economic indicators, but also through lived experiences, human emotions, and the voices that often go unheard.',
        ko: '지속가능한 발전은 정책, 데이터, 경제 지표만으로 측정되지 않습니다. 삶의 경험과 인간의 감정, 그리고 자주 외면받는 목소리로도 측정됩니다.',
      },
    ] as Loc[],
  },
  {
    index: '(B)',
    label: { vi: 'Lăng kính B', en: 'Lens B', ko: '렌즈 B' } as Loc,
    title: { vi: 'Truyền thông Quốc tế', en: 'International Communications', ko: '국제커뮤니케이션' } as Loc,
    sub: {
      vi: 'Chuyên sâu Truyền thông Marketing Quốc tế',
      en: 'Specialising in International Marketing Communications',
      ko: '국제 마케팅 커뮤니케이션 전공',
    } as Loc,
    meta: 'DAV · Double degree',
    body: [
      {
        vi: 'Văn bằng thứ hai ngành Truyền thông Quốc tế tại Học viện Ngoại giao, chuyên sâu Truyền thông Marketing Quốc tế - kể chuyện thương hiệu, truyền thông marketing tích hợp (IMC) và chiến lược hình ảnh sáng tạo.',
        en: 'A second bachelor’s degree in International Communications at the Diplomatic Academy of Vietnam, specialising in International Marketing Communications - brand storytelling, integrated marketing communications (IMC) and creative visual strategy.',
        ko: '베트남 외교아카데미 국제커뮤니케이션 복수학위 과정으로, 국제 마케팅 커뮤니케이션을 전공합니다. 브랜드 스토리텔링, 통합 마케팅 커뮤니케이션(IMC), 크리에이티브 비주얼 전략을 다룹니다.',
      },
      {
        vi: 'Tại đây, nhiếp ảnh trở thành một công cụ chiến lược: biến dữ liệu và thông điệp thương hiệu thành những câu chuyện thị giác mà công chúng toàn cầu có thể cảm nhận.',
        en: 'Here photography becomes a strategic tool: turning brand messages and insight into visual stories that global audiences can feel.',
        ko: '여기서 사진은 전략적 도구가 됩니다. 브랜드 메시지와 인사이트를 전 세계 관객이 느낄 수 있는 시각적 이야기로 바꿉니다.',
      },
    ] as Loc[],
  },
];

export const aboutI18n: Loc[] = [
  {
    vi: 'Mình là Nguyễn Nhật Minh (Brian), sinh viên năm hai hệ song bằng Kinh tế quốc tế và Truyền thông quốc tế tại Học viện Ngoại giao. Máy ảnh đến với mình từ những cuốn album cũ của ông ngoại - người từng đi khắp các tỉnh thành để chụp lại đời sống Việt Nam.',
    en: "I'm Nguyen Nhat Minh (Brian), a second-year dual-degree student in International Economics and International Communication at the Diplomatic Academy of Vietnam. The camera came to me through my grandfather's old photo albums - he travelled the provinces recording everyday Vietnamese life.",
    ko: '외교아카데미에서 국제경제학과 국제커뮤니케이션학을 복수전공하는 2학년 응우옌 녓 민(Brian)입니다. 베트남 곳곳의 일상을 기록하시던 외할아버지의 오래된 사진 앨범을 통해 카메라를 처음 만났습니다.',
  },
  {
    vi: 'Kinh tế dạy mình đọc vấn đề bằng số liệu và tư duy hệ thống; nhiếp ảnh dạy mình kể chuyện con người bằng ánh sáng thật. Cả hai bắt đầu ở cùng một chỗ: quan sát thật kỹ trước khi lên tiếng.',
    en: 'Economics taught me to read a problem through data and systems; photography taught me to tell human stories in honest light. Both begin in the same place: observing closely before speaking.',
    ko: '경제학은 데이터와 시스템으로 문제를 읽는 법을, 사진은 솔직한 빛으로 사람의 이야기를 전하는 법을 가르쳐 주었습니다. 둘은 같은 곳에서 시작합니다. 말하기 전에 먼저 깊이 관찰하는 것.',
  },
];

export const visionI18n: Loc = {
  vi: 'Mình chụp để giữ lại những gì mắt thường dễ lướt qua - một vệt nắng chiều trên cầu Long Biên, ánh mắt tập trung trước giờ lên sân khấu, hay nhịp sống bình dị của Hà Nội.',
  en: 'I shoot to hold onto what the eye easily passes by - late afternoon sun on Long Bien Bridge, quiet focus before stepping on stage, and the everyday rhythm of Hanoi.',
  ko: '무심코 지나치기 쉬운 장면들을 붙잡기 위해 셔터를 누릅니다 - 롱비엔 다리 위의 늦은 오후 햇살, 무대에 오르기 직전의 집중된 눈빛, 그리고 하노이의 담백한 일상처럼요.',
};

export const philosophyI18n: Loc[] = [
  { vi: 'Chính trực. Không dàn dựng sai sự thật, không nhận vơ tác phẩm của người khác.', en: "Integrity. Never stage a falsehood or claim work that isn't mine.", ko: '정직. 사실을 꾸미지 않고, 남의 작업을 내 것이라 하지 않는다.' },
  { vi: 'Chất lượng trước số lượng. Chỉ nhận việc mình làm được đến nơi đến chốn.', en: 'Quality over quantity. Only take on what I can finish properly.', ko: '양보다 질. 끝까지 해낼 수 있는 일만 맡는다.' },
  { vi: 'Đi cùng nhau. Tin cộng sự, bắt đầu bằng đam mê và giữ cam kết đến cùng.', en: 'Go together. Trust partners, start with passion, keep the commitment to the end.', ko: '함께 간다. 동료를 믿고, 열정으로 시작해 약속을 끝까지 지킨다.' },
];

export const milestonesI18n: { year: string; text: Loc }[] = [
  { year: '2022', text: { vi: 'Vào THPT Chuyên Ngoại ngữ, chuyên tiếng Hàn.', en: 'Joined the Foreign Language Specialized School, Korean major.', ko: '외국어 전문 고등학교 한국어과 입학.' } },
  { year: '2023', text: { vi: 'TOPIK II cấp 4; phụ trách truyền thông & thiết kế các CLB.', en: 'TOPIK II Level 4; led media & design for school clubs.', ko: 'TOPIK II 4급, 교내 동아리 미디어·디자인 담당.' } },
  { year: '2024', text: { vi: 'IELTS 8.5; album ảnh đôi luminescent.', en: 'IELTS 8.5; the double photo album luminescent.', ko: 'IELTS 8.5, 더블 사진 앨범 〈luminescent.〉' } },
  { year: '2025', text: { vi: 'Thực tập Jan21st Studio; GPA 9.4, vào Học viện Ngoại giao.', en: 'Jan21st Studio internship; GPA 9.4, then the Diplomatic Academy.', ko: 'Jan21st Studio 인턴, GPA 9.4로 졸업 후 외교아카데미 입학.' } },
  { year: '2026', text: { vi: 'Cộng tác truyền thông SSEAYP 49; Đại biểu Hội trại Thanh niên Việt Nam lần thứ III.', en: 'SSEAYP 49th media collaborator; delegate to the 3rd Vietnam Youth Camp.', ko: 'SSEAYP 49기 미디어 협력, 제3회 베트남 청년 캠프 대표.' } },
];

/** Showcase/featured metadata terms that come from content (semesters, groups, courses). */
export const termsI18n: Record<string, Omit<Loc, 'vi'>> = {
  'Kì 1': { en: 'Semester 1', ko: '1학기' },
  'Kì 2': { en: 'Semester 2', ko: '2학기' },
  'Hè': { en: 'Summer', ko: '여름학기' },
  'Nhiếp ảnh': { en: 'Photography', ko: '사진' },
  'Truyền thông': { en: 'Communications', ko: '미디어·홍보' },
  'Quốc tế': { en: 'International', ko: '국제교류' },
  'Lãnh đạo': { en: 'Leadership', ko: '리더십' },
  'Học thuật': { en: 'Academic', ko: '학술' },
  'Cộng đồng': { en: 'Community', ko: '공익·봉사' },
  'Chứng chỉ': { en: 'Certifications', ko: '자격·어학' },
  'Kinh tế': { en: 'Economics', ko: '경제' },
  'HVNG & Các Khoa': { en: 'DAV & Faculties', ko: '외교아카데미·학부' },
  'Triển lãm & Nghệ thuật': { en: 'Exhibitions & Art', ko: '전시·예술' },
  'Cấp 3 & Cộng đồng': { en: 'High School & Community', ko: '고등학교·커뮤니티' },
  'Street & Travel': { en: 'Street & Travel', ko: '거리·여행' },
  'Đại cương truyền thông quốc tế': { en: 'Intro to International Communication', ko: '국제커뮤니케이션 개론' },
  'Học viện Ngoại giao': { en: 'Diplomatic Academy of Vietnam', ko: '베트남 외교아카데미' },
  'Đoàn Thanh niên Học viện Ngoại giao': { en: 'DAV Youth Union', ko: '외교아카데미 청년연맹' },
  'Bảo tàng Báo chí Việt Nam': { en: 'Vietnam Press Museum', ko: '베트남 언론박물관' },
  'Lớp 12': { en: 'Grade 12', ko: '12학년' },
};

export const credentialLabels: Record<string, Loc> = {
  IELTS: { vi: 'IELTS', en: 'IELTS', ko: 'IELTS' },
  'TOPIK II': { vi: 'TOPIK II', en: 'TOPIK II', ko: 'TOPIK II' },
  'GPA · THPT Chuyên Ngoại ngữ': { vi: 'GPA · THPT Chuyên Ngoại ngữ', en: 'GPA · Foreign Language Specialized School', ko: 'GPA · 외국어 전문 고등학교' },
  'Head of department roles': { vi: 'Vị trí Trưởng ban', en: 'Head of department roles', ko: '팀장 역임' },
};
/** value / year lines that need translating in VI and KO */
export const credentialValues: Record<string, Loc> = {
  'Level 4': { vi: 'Cấp 4', en: 'Level 4', ko: '4급' },
  '2022-2025 · Media': { vi: '2022-2025 · Media & Truyền thông', en: '2022-2025 · Media & Communications', ko: '2022-2025 · 미디어·홍보' },
};

export const interestsI18n: Loc[] = [
  { vi: 'Thương hiệu tiêu dùng toàn cầu', en: 'Global Consumer Brands', ko: '글로벌 소비자 브랜드' },
  { vi: 'Văn hóa giới trẻ', en: 'Youth Culture', ko: '청년 문화' },
  { vi: 'Truyền thông thị giác', en: 'Visual Communication', ko: '시각 커뮤니케이션' },
  { vi: 'Chiến lược kinh doanh sáng tạo', en: 'Creative Business Strategy', ko: '크리에이티브 비즈니스 전략' },
];
