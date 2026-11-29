import { defineField, defineType } from 'sanity';

/** Leads from /collaborate, written by /api/collaborate with the server write token. */
export const collaborationInquiry = defineType({
  name: 'collaborationInquiry',
  title: 'Lời mời hợp tác',
  type: 'document',
  fields: [
    defineField({ name: 'email', title: 'Email', type: 'string', validation: (r) => r.required().email() }),
    defineField({ name: 'facebookUrl', title: 'Facebook', type: 'url', validation: (r) => r.required() }),
    defineField({
      name: 'topic',
      title: 'Chủ đề',
      type: 'string',
      options: {
        list: [
          { title: 'Photography & Visuals', value: 'photography' },
          { title: 'Brand / Media Strategy', value: 'brand' },
          { title: 'Youth & International Project', value: 'youth' },
          { title: 'Other', value: 'other' },
        ],
      },
    }),
    defineField({ name: 'note', title: 'Ghi chú', type: 'text', rows: 3 }),
    defineField({ name: 'language', title: 'Ngôn ngữ', type: 'string', options: { list: ['vi', 'en', 'ko'] } }),
    defineField({ name: 'submittedAt', title: 'Gửi lúc', type: 'datetime' }),
    defineField({
      name: 'status',
      title: 'Trạng thái',
      type: 'string',
      initialValue: 'new',
      options: {
        layout: 'radio',
        direction: 'horizontal',
        list: [
          { title: 'New', value: 'new' },
          { title: 'Replied', value: 'replied' },
          { title: 'Archived', value: 'archived' },
        ],
      },
    }),
  ],
  orderings: [{ title: 'Mới nhất', name: 'newest', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'email', topic: 'topic', status: 'status', at: 'submittedAt' },
    prepare: ({ title, topic, status, at }) => ({
      title,
      subtitle: `${String(status ?? 'new').toUpperCase()} - ${topic ?? 'other'}${at ? ` - ${String(at).slice(0, 10)}` : ''}`,
    }),
  },
});
