import { defineArrayMember, defineField, defineType } from 'sanity';

const loc = (name: string, title: string, rows?: number) =>
  defineField({
    name,
    title,
    type: 'object',
    options: { columns: rows ? 1 : 3 },
    fields: (['vi', 'en', 'ko'] as const).map((l) => ({ name: l, title: l.toUpperCase(), type: rows ? 'text' : 'string', ...(rows ? { rows } : {}) })),
  });

/** A tailored pitch: visiting /?for=<slug> swaps the Hero copy and reorders works and achievements. */
export const applicationPreset = defineType({
  name: 'applicationPreset',
  title: 'Link ứng tuyển (/?for=)',
  type: 'document',
  fields: [
    defineField({ name: 'slug', title: 'Mã link (/?for=...)', type: 'slug', options: { source: 'recipientLabel', maxLength: 48 }, validation: (r) => r.required() }),
    defineField({ name: 'recipientLabel', title: 'Gửi tới (tên tổ chức / chương trình)', type: 'string', validation: (r) => r.required() }),
    loc('headline', 'Câu định vị thay thế (Hero)'),
    loc('positioning', 'Đoạn giới thiệu thay thế', 3),
    defineField({
      name: 'featuredWorks',
      title: 'Ưu tiên tác phẩm (theo thứ tự)',
      description: 'Mã thẻ trong Đang chiếu: project, sseayp, nhan-quan-the-ky hoặc slug thư mục ảnh.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'highlightedAchievements',
      title: 'Thành tích nổi bật (theo thứ tự)',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'achievement' }] })],
    }),
  ],
  preview: { select: { title: 'recipientLabel', subtitle: 'slug.current' }, prepare: ({ title, subtitle }) => ({ title, subtitle: `/?for=${subtitle ?? ''}` }) },
});
