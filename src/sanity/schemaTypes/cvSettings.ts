import { defineArrayMember, defineField, defineType } from 'sanity';

const loc = (name: string, title: string, rows?: number) =>
  defineField({
    name,
    title,
    type: 'object',
    fields: (['vi', 'en', 'ko'] as const).map((l) => ({ name: l, title: l.toUpperCase(), type: rows ? 'text' : 'string', ...(rows ? { rows } : {}) })),
  });

/** Singleton (id "cvSettings"): CV content + the year-of-study engine used site-wide. */
export const cvSettings = defineType({
  name: 'cvSettings',
  title: 'CV & Năm học',
  type: 'document',
  groups: [
    { name: 'year', title: 'Năm học tự động', default: true },
    { name: 'cv', title: 'Nội dung CV' },
    { name: 'private', title: 'Thông tin riêng (tuỳ chọn)' },
  ],
  fields: [
    defineField({ name: 'autoYearLevel', title: 'Tự động lên năm mỗi năm học', type: 'boolean', group: 'year', initialValue: true, description: 'Bật: mọi cụm "sinh viên năm hai / second-year / 2학년" trên web và CV tự đổi sang năm tiếp theo vào đầu tháng chuyển năm.' }),
    defineField({ name: 'studyStartYear', title: 'Năm nhập học', type: 'number', group: 'year', initialValue: 2025, validation: (r) => r.required().min(2015).max(2100) }),
    defineField({ name: 'rolloverMonth', title: 'Tháng chuyển năm học', type: 'number', group: 'year', initialValue: 9, validation: (r) => r.min(1).max(12) }),
    defineField({ name: 'totalYears', title: 'Số năm của chương trình', type: 'number', group: 'year', initialValue: 4 }),
    defineField({ name: 'manualYearLevel', title: 'Năm học thủ công (khi tắt tự động)', type: 'number', group: 'year', options: { list: [1, 2, 3, 4] }, hidden: ({ document }) => document?.autoYearLevel !== false }),

    { ...loc('title', 'Dòng chức danh dưới tên ({year} = năm học hiện tại)'), group: 'cv' },
    { ...loc('summary', 'Giới thiệu chung / Profile', 5), group: 'cv' },
    defineField({ name: 'cvIdPhoto', title: 'Ảnh thẻ CV (3x4)', type: 'image', group: 'cv', options: { hotspot: true }, description: 'Dùng cho bản VI và KO. Để trống sẽ dùng /images/anh-the.jpg.' }),
    defineField({
      name: 'education',
      title: 'Học vấn',
      type: 'array',
      group: 'cv',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'cvEducation',
          fields: [loc('school', 'Trường'), loc('degree', 'Bằng / chuyên ngành'), loc('kind', 'Trạng thái (Đang học / Tốt nghiệp)'), defineField({ name: 'period', title: 'Thời gian', type: 'string' }), defineField({ name: 'bullets', title: 'Gạch đầu dòng', type: 'array', of: [{ type: 'object', name: 'cvBullet', fields: (['vi', 'en', 'ko'] as const).map((l) => ({ name: l, title: l.toUpperCase(), type: 'text', rows: 2 })), preview: { select: { title: 'vi' } } }] })],
          preview: { select: { title: 'school.vi', subtitle: 'period' } },
        }),
      ],
    }),
    defineField({
      name: 'experience',
      title: 'Kinh nghiệm làm việc',
      type: 'array',
      group: 'cv',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'cvExperience',
          fields: [loc('org', 'Đơn vị'), loc('role', 'Vị trí'), loc('location', 'Địa điểm'), defineField({ name: 'period', title: 'Thời gian', type: 'string' }), defineField({ name: 'bullets', title: 'Gạch đầu dòng', type: 'array', of: [{ type: 'object', name: 'cvBullet', fields: (['vi', 'en', 'ko'] as const).map((l) => ({ name: l, title: l.toUpperCase(), type: 'text', rows: 2 })), preview: { select: { title: 'vi' } } }] })],
          preview: { select: { title: 'org.vi', subtitle: 'period' } },
        }),
      ],
    }),
    defineField({
      name: 'certificates',
      title: 'Chứng chỉ',
      type: 'array',
      group: 'cv',
      of: [{ type: 'object', name: 'cvCert', fields: [{ name: 'name', title: 'Tên', type: 'string' }, { name: 'year', title: 'Năm', type: 'string' }, { name: 'score', title: 'Điểm / cấp', type: 'string' }, { name: 'issuer', title: 'Đơn vị cấp', type: 'string' }], preview: { select: { title: 'name', subtitle: 'score' } } }],
    }),
    defineField({ name: 'interests', title: 'Lĩnh vực quan tâm (ngăn cách bằng |)', type: 'string', group: 'cv' }),
    defineField({ name: 'address', title: 'Địa chỉ (hiện công khai trên /cv nếu điền)', type: 'string', group: 'private' }),
    defineField({ name: 'birthDate', title: 'Ngày sinh (chỉ hiện ở bản tiếng Hàn nếu điền)', type: 'date', group: 'private' }),
  ],
  preview: { prepare: () => ({ title: 'CV & Năm học' }) },
});
