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

const notResearch = ({ document }: { document?: { [k: string]: unknown } }) => document?.publicationType !== 'research';

/** Publications & research: magazine/photo essays and research papers, rendered at /essays. */
export const essay = defineType({
  name: 'essay',
  title: 'Ấn phẩm & Nghiên cứu',
  groups: [
    { name: 'main', title: 'Chung', default: true },
    { name: 'research', title: 'Nghiên cứu' },
  ],
  type: 'document',
  fields: [
    defineField({
      name: 'publicationType',
      title: 'Loại ấn phẩm',
      type: 'string',
      initialValue: 'editorial',
      options: {
        layout: 'radio',
        direction: 'horizontal',
        list: [
          { title: 'Tạp chí & Nhiếp ảnh / Editorial & Photo', value: 'editorial' },
          { title: 'Nghiên cứu Khoa học / Scientific Research', value: 'research' },
        ],
      },
    }),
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
    defineField({
      name: 'photos',
      title: 'Ảnh minh hoạ trong bài (chèn xen giữa các đoạn)',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Alt', type: 'string' }), defineField({ name: 'caption', title: 'Chú thích', type: 'string' })] }],
    }),
    { ...loc('abstract', 'Tóm tắt nghiên cứu (Abstract)', 6), group: 'research', hidden: notResearch },
    { ...loc('methodology', 'Phương pháp & Dữ liệu', 5), group: 'research', hidden: notResearch },
    defineField({
      name: 'keyFindings',
      title: 'Phát hiện chính (2-4 ý)',
      type: 'array',
      group: 'research',
      hidden: notResearch,
      validation: (r) => r.max(4),
      of: [{ type: 'object', name: 'finding', fields: (['vi', 'en', 'ko'] as const).map((l) => ({ name: l, title: l.toUpperCase(), type: 'text', rows: 2 })), preview: { select: { title: 'vi' } } }],
    }),
    defineField({ name: 'coAuthors', title: 'Đồng tác giả', type: 'array', of: [{ type: 'string' }], group: 'research', hidden: notResearch }),
    defineField({ name: 'citationApa', title: 'Trích dẫn APA', type: 'text', rows: 3, group: 'research', hidden: notResearch }),
    defineField({ name: 'pdfFile', title: 'Toàn văn PDF', type: 'file', options: { accept: 'application/pdf' }, group: 'research', hidden: notResearch }),
  ],
  orderings: [{ title: 'Mới nhất', name: 'dateDesc', by: [{ field: 'publishedDate', direction: 'desc' }] }],
  preview: {
    select: { title: 'title.vi', publication: 'publication', type: 'publicationType', media: 'coverImage' },
    prepare: ({ title, publication, type, media }) => ({ title, subtitle: `${type === 'research' ? 'RESEARCH' : 'EDITORIAL'}${publication ? ` - ${publication}` : ''}`, media }),
  },
});
