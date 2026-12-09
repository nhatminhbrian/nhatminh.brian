'use client';

/**
 * Sanity Studio, mounted at /studio. Minh signs in with GitHub and manages
 * Trang chủ (home copy, VI/EN/KO), Thư mục ảnh, Thành tích, Tiểu luận, Case study and pitch links here.
 */
import { CompanionTool } from './src/sanity/tools/companion/CompanionTool';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { media } from 'sanity-plugin-media';
import { apiVersion, dataset, projectId } from './src/sanity/env';
import { photoFolder } from './src/sanity/schemaTypes/photoFolder';
import { achievement } from './src/sanity/schemaTypes/achievement';
import { homePage } from './src/sanity/schemaTypes/homePage';
import { caseStudy } from './src/sanity/schemaTypes/caseStudy';
import { applicationPreset } from './src/sanity/schemaTypes/applicationPreset';
import { essay } from './src/sanity/schemaTypes/essay';
import { loiMoiHopTac } from './src/sanity/schemaTypes/loiMoiHopTac';
import { cvSettings } from './src/sanity/schemaTypes/cvSettings';
import { ContactSheet } from './src/sanity/tools/ContactSheet';
import { ReportTool } from './src/sanity/tools/report/ReportTool';
import { HIDEABLE, HiddenBadge, ToggleHideAction } from './src/sanity/actions/hide';

export default defineConfig({
  name: 'nhatminh',
  title: 'Nhật Minh - Studio',
  basePath: '/studio',
  projectId,
  dataset,
  schema: {
    types: [homePage, photoFolder, achievement, caseStudy, applicationPreset, essay, loiMoiHopTac, cvSettings],
    // singleton: no "create new" / duplicate for Trang chủ
    templates: (t) => t.filter((x) => x.schemaType !== 'homePage'),
  },
  document: {
    actions: (prev, ctx) => {
      if (ctx.schemaType === 'homePage') return prev.filter((a) => !['duplicate', 'delete', 'unpublish'].includes(a.action ?? ''));
      // "Tạm thời ẩn" sits right after Publish so it is one click away
      return HIDEABLE.includes(ctx.schemaType) ? [prev[0], ToggleHideAction, ...prev.slice(1)] : prev;
    },
    badges: (prev, ctx) => (HIDEABLE.includes(ctx.schemaType) ? [HiddenBadge, ...prev] : prev),
  },
  tools: (prev) => [...prev, { name: 'lien-he', title: 'Bảng liên hệ', component: ContactSheet }, { name: 'khai-thanh-tich', title: 'Khai thành tích', component: ReportTool }, { name: 'tam-su', title: 'Tâm sự', component: CompanionTool }],
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Nội dung')
          .items([
            S.listItem().title('Trang chủ').id('homePage').child(S.document().schemaType('homePage').documentId('homePage').title('Trang chủ')),
            S.divider(),
            S.listItem()
              .title('Thư mục ảnh')
              .child(
                S.list()
                  .title('Thư mục ảnh')
                  .items([
                    S.listItem().title('Tất cả (mới nhất trước)').child(S.documentTypeList('photoFolder').title('Tất cả thư mục').defaultOrdering([{ field: 'date', direction: 'desc' }])),
                    S.listItem().title('Đang nổi bật').child(S.documentTypeList('photoFolder').title('Nổi bật').filter('_type == "photoFolder" && featured == true')),
                    S.listItem().title('Đang tạm ẩn').child(S.documentTypeList('photoFolder').title('Đang tạm ẩn').filter('_type == "photoFolder" && anTamThoi == true')),
                    ...['2026', '2025', '2024', '2023', '2022'].map((y) =>
                      S.listItem().title(`Năm ${y}`).child(S.documentTypeList('photoFolder').title(`Năm ${y}`).filter('_type == "photoFolder" && year == $y').params({ y: Number(y) })),
                    ),
                  ]),
              ),
            S.listItem()
              .title('Thành tích')
              .child(
                S.list()
                  .title('Thành tích')
                  .items([
                    S.listItem().title('Tất cả (theo thứ tự hiển thị)').child(S.documentTypeList('achievement').title('Tất cả thành tích').defaultOrdering([{ field: 'order', direction: 'asc' }])),
                    S.listItem().title('Đang tạm ẩn').child(S.documentTypeList('achievement').title('Đang tạm ẩn').filter('_type == "achievement" && anTamThoi == true')),
                    ...['Kinh tế', 'Nhiếp ảnh', 'Truyền thông', 'Quốc tế', 'Lãnh đạo', 'Học thuật', 'Cộng đồng', 'Chứng chỉ'].map((c) =>
                      S.listItem().title(c).child(S.documentTypeList('achievement').title(c).filter('_type == "achievement" && category == $c').params({ c })),
                    ),
                  ]),
              ),
            S.divider(),
            S.listItem().title('CV & Năm học').id('cvSettings').child(S.document().schemaType('cvSettings').documentId('cvSettings').title('CV & Năm học')),
            S.listItem().title('Ấn phẩm & Nghiên cứu').child(S.documentTypeList('essay').title('Ấn phẩm & Nghiên cứu').defaultOrdering([{ field: 'publishedDate', direction: 'desc' }])),
            S.listItem()
              .id('loiMoiHopTac')
              .title('Lời mời hợp tác')
              .child(
                S.list()
                  .title('Lời mời hợp tác')
                  .items([
                    S.listItem().title('Bảng tính (tất cả)').id('bangTinh').child(S.component(ContactSheet).title('Bảng liên hệ')),
                    S.divider(),
                    S.listItem().title('Mới').id('moi').child(S.documentTypeList('loiMoiHopTac').title('Mới').filter('_type == "loiMoiHopTac" && (status == "moi" || !defined(status))').defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])),
                    S.listItem().title('Đã trả lời').id('daTraLoi').child(S.documentTypeList('loiMoiHopTac').title('Đã trả lời').filter('_type == "loiMoiHopTac" && status == "daTraLoi"')),
                    S.listItem().title('Lưu trữ').id('luuTru').child(S.documentTypeList('loiMoiHopTac').title('Lưu trữ').filter('_type == "loiMoiHopTac" && status == "luuTru"')),
                    S.listItem().title('Tất cả').id('tatCa').child(S.documentTypeList('loiMoiHopTac').title('Tất cả').defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])),
                  ]),
              ),
            S.listItem().title('Case study').child(S.documentTypeList('caseStudy').title('Case study')),
            S.listItem().title('Link ứng tuyển (/?for=)').child(S.documentTypeList('applicationPreset').title('Link ứng tuyển')),
          ]),
    }),
    media(),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
