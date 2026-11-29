import { defineField, defineType } from 'sanity';

const loc = (name: string, title: string, rows?: number) =>
  defineField({
    name,
    title,
    type: 'object',
    options: { columns: rows ? 1 : 3 },
    fields: (['vi', 'en', 'ko'] as const).map((l) => ({
      name: l,
      title: l === 'vi' ? 'Tiếng Việt' : l === 'en' ? 'English' : '한국어',
      type: rows ? 'text' : 'string',
      ...(rows ? { rows } : {}),
    })),
  });

/** First-person essays / field notes, rendered at /essays. */
export const essay = defineType({
  name: 'essay',
  title: 'Tiểu luận',
  type: 'document',
  fields: [
    loc('title', 'Tiêu đề'),
    defineField({ name: 'slug', title: 'Đường dẫn', type: 'slug', options: { source: 'title.vi', maxLength: 64 }, validation: (r) => r.required() }),
    loc('subtitle', 'Phụ đề'),
    defineField({ name: 'publication', title: 'Nơi đăng (tạp chí, số)', type: 'string' }),
    defineField({ name: 'publishedDate', title: 'Ngày đăng', type: 'date' }),
    defineField({ name: 'readingTime', title: 'Thời gian đọc (phút)', type: 'number' }),
    loc('excerpt', 'Đoạn trích ngắn', 3),
    loc('body', 'Nội dung (xuống dòng 2 lần để tách đoạn)', 24),
    defineField({ name: 'coverImage', title: 'Ảnh bìa', type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Alt', type: 'string' })] }),
    defineField({ name: 'externalUrl', title: 'Link bản gốc (nếu có)', type: 'url' }),
  ],
  orderings: [{ title: 'Mới nhất', name: 'dateDesc', by: [{ field: 'publishedDate', direction: 'desc' }] }],
  preview: { select: { title: 'title.vi', subtitle: 'publication', media: 'coverImage' } },
});
