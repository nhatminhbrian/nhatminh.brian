import { defineArrayMember, defineField, defineType } from 'sanity';

/** {vi, en, ko} object - Vietnamese first, EN/KO fall back to VI on the site. */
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

const img = (name: string, title: string) =>
  defineField({ name, title, type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Alt', type: 'string' })] });

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case study',
  type: 'document',
  fields: [
    loc('title', 'Tiêu đề'),
    defineField({ name: 'anTamThoi', title: 'Tạm thời ẩn', type: 'boolean', initialValue: false, options: { layout: 'switch' }, description: 'Bật để tạm thời ẩn mục này khỏi trang web công khai mà không cần xóa dữ liệu.' }),
    defineField({ name: 'slug', title: 'Đường dẫn', type: 'slug', options: { source: 'title.vi', maxLength: 64 }, validation: (r) => r.required() }),
    loc('kicker', 'Dòng nhỏ phía trên (VD: Case study - 2026)'),
    loc('summary', 'Tóm tắt', 3),
    img('cover', 'Ảnh bìa'),
    defineField({
      name: 'meta',
      title: 'Thông tin',
      type: 'array',
      of: [defineArrayMember({ type: 'object', fields: [loc('label', 'Nhãn'), loc('value', 'Giá trị')], preview: { select: { title: 'label.vi', subtitle: 'value.vi' } } })],
    }),
    defineField({ name: 'year', title: 'Năm', type: 'string' }),
    defineField({ name: 'order', title: 'Thứ tự', type: 'number' }),
    defineField({
      name: 'blocks',
      title: 'Nội dung (các khối)',
      type: 'array',
      of: [
        defineArrayMember({ name: 'narrativeText', title: 'Đoạn kể', type: 'object', fields: [loc('heading', 'Tiêu đề'), loc('body', 'Nội dung', 6), img('image', 'Ảnh cho sân khấu bên phải')], preview: { select: { title: 'heading.vi', media: 'image' }, prepare: ({ title, media }) => ({ title: title || 'Đoạn kể', subtitle: 'Narrative', media }) } }),
        defineArrayMember({ name: 'splitImage', title: 'Hai ảnh', type: 'object', fields: [img('left', 'Ảnh trái'), img('right', 'Ảnh phải'), loc('caption', 'Chú thích')], preview: { select: { media: 'left' }, prepare: ({ media }) => ({ title: 'Hai ảnh', media }) } }),
        defineArrayMember({
          name: 'artifactHotspot',
          title: 'Hiện vật có điểm chú thích',
          type: 'object',
          fields: [
            img('image', 'Ảnh'),
            loc('caption', 'Chú thích'),
            defineField({
              name: 'spots',
              title: 'Điểm chú thích (% theo ảnh)',
              type: 'array',
              of: [defineArrayMember({ type: 'object', fields: [defineField({ name: 'x', title: 'X (%)', type: 'number' }), defineField({ name: 'y', title: 'Y (%)', type: 'number' }), loc('label', 'Nội dung')], preview: { select: { title: 'label.vi' } } })],
            }),
          ],
          preview: { select: { title: 'caption.vi', media: 'image' }, prepare: ({ title, media }) => ({ title: title || 'Hiện vật', subtitle: 'Hotspot', media }) },
        }),
        defineArrayMember({
          name: 'metricStrip',
          title: 'Dải số liệu',
          type: 'object',
          fields: [defineField({ name: 'items', title: 'Số liệu', type: 'array', of: [defineArrayMember({ type: 'object', fields: [defineField({ name: 'value', title: 'Giá trị', type: 'string' }), loc('label', 'Nhãn')], preview: { select: { title: 'value', subtitle: 'label.vi' } } })] })],
          preview: { prepare: () => ({ title: 'Dải số liệu' }) },
        }),
        defineArrayMember({ name: 'pullQuote', title: 'Trích dẫn', type: 'object', fields: [loc('quote', 'Câu trích', 3), loc('cite', 'Nguồn')], preview: { select: { title: 'quote.vi' }, prepare: ({ title }) => ({ title: title || 'Trích dẫn', subtitle: 'Pull quote' }) } }),
      ],
    }),
  ],
  preview: {
    select: { title: 'title.vi', year: 'year', media: 'cover', hidden: 'anTamThoi' },
    prepare: ({ title, year, media, hidden }) => ({ title, subtitle: `${hidden ? '[Đang ẩn] · ' : ''}${year ?? ''}`, media }),
  },
});
