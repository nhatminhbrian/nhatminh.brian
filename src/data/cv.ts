/** CV defaults, taken from Brian's VI/EN CV templates. Studio (CV / Hồ sơ) overrides every field. */
type L3 = { vi?: string; en?: string; ko?: string };

export type CvEducation = { school: L3; degree: L3; period: string; bullets: L3[]; kind?: L3 };
export type CvExperience = { org: L3; role: L3; period: string; location?: L3; bullets: L3[] };
export type CvCert = { name: string; year: string; score: string; issuer?: string };

export type CvData = {
  /** {year} is replaced by the current year of study (word in vi/en, number in ko) */
  title: L3;
  summary: L3;
  education: CvEducation[];
  experience: CvExperience[];
  certificates: CvCert[];
  interests: string;
  address?: string;
  birthDate?: string;
  photoId: string;
  photoUrl?: string;
};

export const CV_DEFAULT: CvData = {
  title: {
    vi: 'Sinh viên năm {year} · Kinh tế Quốc tế',
    en: '{year}-year International Economics Undergraduate',
    ko: '외교아카데미 국제경제학과 {year}학년',
  },
  summary: {
    vi: 'Sinh viên năng động, chú trọng hiệu quả thực thi với kinh nghiệm thực tế trong điều phối dự án, cung cấp dịch vụ lấy khách hàng làm trọng tâm và vận hành kinh doanh sáng tạo. Có khả năng chuyển đổi nhu cầu của khách hàng thành kết quả cụ thể thông qua hợp tác, tinh thần làm chủ công việc và kỹ năng giải quyết vấn đề trực tiếp. Đặc biệt quan tâm đến lĩnh vực kinh doanh tiêu dùng toàn cầu và các chương trình phát triển quản trị viên.',
    en: 'A youth-focused, execution-driven undergraduate with hands-on experience in project coordination, customer-centric service delivery, and creative business operations. Proven ability to translate client needs into structured outcomes through collaboration, ownership, and on-site problem-solving. Strong interest in global consumer business and management development programs.',
    ko: '프로젝트 조율, 고객 중심 서비스, 크리에이티브 비즈니스 운영 분야의 실무 경험을 갖춘 실행 중심의 대학생입니다. 협업과 주인의식, 현장 문제 해결 능력을 바탕으로 고객의 요구를 구체적인 성과로 전환해 왔으며, 글로벌 소비재 비즈니스와 관리자 육성 프로그램에 깊은 관심을 가지고 있습니다.',
  },
  education: [
    {
      school: { vi: 'Học viện Ngoại giao', en: 'Diplomatic Academy of Vietnam', ko: '베트남 외교아카데미' },
      degree: { vi: 'Cử nhân ngành Kinh tế Quốc tế', en: 'Bachelor of International Economics', ko: '국제경제학 학사' },
      kind: { vi: 'Đang theo học', en: 'In progress', ko: '재학' },
      period: '2025-2029',
      bullets: [
        { vi: 'Tập trung vào kinh tế học, kinh doanh quốc tế và hệ thống thị trường.', en: 'Focus on economics, international business, and market systems.', ko: '경제학, 국제경영, 시장 시스템 집중 학습.' },
        { vi: 'Được rèn luyện tư duy phân tích và ra quyết định thông qua phương pháp học tập tình huống (case-study).', en: 'Trained in analytical thinking and decision-making through case-based learning.', ko: '사례 기반 학습을 통한 분석적 사고와 의사결정 역량 함양.' },
        { vi: 'Thực tập sinh Khoa Kinh tế Quốc tế; Cộng tác viên Đoàn Thanh niên Học viện Ngoại giao, tham gia cuộc thi Economist-Up 2026; Thành viên CLB Nhiếp ảnh Học viện Ngoại giao - SPC và các câu lạc bộ, sự kiện khác.', en: 'Intern, Faculty of International Economics; Collaborator, DAV Ho Chi Minh Communist Youth Union; Economist-Up 2026; Member, DAV Student Photography Club (SPC) and other clubs and events.', ko: '국제경제학부 인턴, 외교아카데미 청년연맹 협력위원, Economist-Up 2026 참가, 외교아카데미 사진동아리(SPC) 회원.' },
      ],
    },
    {
      school: { vi: 'Trường THPT Chuyên Ngoại ngữ', en: 'Foreign Language Specialized School - VNU', ko: '하노이국립대 외국어영재고등학교' },
      degree: { vi: 'Tốt nghiệp THPT | Chuyên tiếng Hàn', en: 'High School Diploma | Korean Language Specialized Class', ko: '고등학교 졸업 | 한국어 전공반' },
      kind: { vi: 'Tốt nghiệp', en: 'Graduated', ko: '졸업' },
      period: '2022-2025',
      bullets: [
        { vi: 'GPA: 9.4/10', en: 'GPA: 9.4/10', ko: 'GPA: 9.4/10' },
        { vi: 'Được đào tạo chuyên sâu về tiếng Hàn và giao tiếp đa văn hóa.', en: 'Specialized training in Korean language and cross-cultural communication.', ko: '한국어 및 다문화 커뮤니케이션 심화 교육.' },
        { vi: 'Đảm nhiệm các vị trí lãnh đạo bao gồm: Phó Chủ tịch (Dự án Maskros), Trưởng ban Thiết kế và Trưởng ban Truyền thông, đóng góp vào 48 dự án và câu lạc bộ do học sinh dẫn dắt trong các lĩnh vực học thuật, nghệ thuật, nhiếp ảnh và khởi nghiệp.', en: 'Held leadership roles including Vice President (Maskros Project), Head of Design, and Head of Media, contributing to 48 student-led projects and clubs across academics, arts, photography, and entrepreneurship.', ko: 'Maskros 프로젝트 부회장, 디자인팀장, 미디어팀장 등을 역임하며 학술, 예술, 사진, 창업 분야 48개 학생 주도 프로젝트 및 동아리에 기여.' },
      ],
    },
  ],
  experience: [
    {
      org: { vi: 'Tàu Thanh niên Đông Nam Á - Nhật Bản (SSEAYP) lần thứ 49', en: 'Ship for Southeast Asian and Japanese Youth Program (SSEAYP) 49th', ko: '제49회 동남아시아-일본 청년의 배 (SSEAYP)' },
      role: { vi: 'Cộng tác viên truyền thông và Hỗ trợ Đại biểu', en: 'Media Collaborator & Delegate Support', ko: '미디어 협력위원 및 대표단 지원' },
      location: { vi: 'Hà Nội, Việt Nam', en: 'Hanoi, Vietnam', ko: '베트남 하노이' },
      period: '01/2026-03/2026',
      bullets: [
        { vi: 'Trực tiếp hỗ trợ sản xuất ấn phẩm truyền thông và hỗ trợ đại biểu quốc tế xuyên suốt Lễ ra quân và các Unitour, đảm bảo tiến độ của các sự kiện ngoại giao có lịch trình dày đặc với tác phong chuyên nghiệp và kỷ luật thời gian.', en: 'Produced media assets and supported international delegates throughout the send-off ceremony and Unitours, keeping tightly scheduled diplomatic events on time with professional conduct.', ko: '발대식 및 유니투어 기간 동안 홍보물 제작과 국제 대표단 지원을 담당하며, 빡빡한 외교 행사 일정을 전문적으로 관리.' },
      ],
    },
    {
      org: { vi: 'Jan21st Studio', en: 'Jan21st Studio', ko: 'Jan21st Studio' },
      role: { vi: 'Thực tập sinh Nhiếp ảnh và Sáng tạo Concept', en: 'Photography and Concept Creation Intern', ko: '사진 및 콘셉트 기획 인턴' },
      location: { vi: 'Hà Nội, Việt Nam', en: 'Hanoi, Vietnam', ko: '베트남 하노이' },
      period: '03/2025-05/2025',
      bullets: [
        { vi: 'Lên ý tưởng, điều phối ekip và trực tiếp vận hành các dự án hình ảnh/sự kiện giới trẻ, đảm bảo tiến độ gấp và nhạy bén xử lý sự cố tại hiện trường.', en: 'Supported concept development and execution for high school yearbook photography, student events, and youth-led projects; coordinated creative teams under tight timelines and solved problems on site.', ko: '고등학교 졸업앨범 촬영, 학생 행사, 청년 프로젝트의 콘셉트 기획과 실행을 지원하고, 촉박한 일정 속에서 팀을 조율하며 현장 문제를 해결.' },
      ],
    },
  ],
  certificates: [
    { name: 'IELTS', year: '2024', score: '8.5', issuer: 'IDP Education' },
    { name: 'TOPIK II', year: '2023', score: '4', issuer: 'NIIED' },
  ],
  interests: 'GLOBAL CONSUMER BRANDS | YOUTH CULTURE | VISUAL COMMUNICATION | CREATIVE BUSINESS STRATEGY',
  photoId: 'project-f588',
};
