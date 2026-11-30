'use client';

import { useEffect, useState } from 'react';
import { useDocumentOperation, type DocumentActionComponent, type DocumentBadgeComponent } from 'sanity';

const EyeOpenIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3.5 12.5s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" /><circle cx="12.5" cy="12.5" r="2.5" /></svg>
);
const EyeClosedIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3.5 12.5s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" /><path d="M5 20 20 5" /></svg>
);

/** Types that carry the "Tạm thời ẩn" (anTamThoi) switch. */
export const HIDEABLE = ['achievement', 'photoFolder', 'essay', 'caseStudy'];

/** One-click hide / restore: flips anTamThoi and publishes straight away. */
export const ToggleHideAction: DocumentActionComponent = (props) => {
  const { patch, publish } = useDocumentOperation(props.id, props.type);
  const doc = (props.draft || props.published) as { anTamThoi?: boolean } | null;
  const hidden = Boolean(doc?.anTamThoi);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (busy && !props.draft) setBusy(false);
  }, [busy, props.draft]);

  return {
    label: busy ? 'Đang cập nhật...' : hidden ? 'Hiện lại trên web' : 'Tạm thời ẩn',
    title: hidden ? 'Đưa mục này trở lại trang web công khai' : 'Ẩn mục này khỏi trang web công khai, không xóa dữ liệu',
    icon: hidden ? EyeOpenIcon : EyeClosedIcon,
    tone: hidden ? 'positive' : 'caution',
    disabled: busy || !doc || Boolean(publish.disabled && publish.disabled !== 'ALREADY_PUBLISHED' && publish.disabled !== 'NO_CHANGES'),
    onHandle: () => {
      setBusy(true);
      patch.execute([{ set: { anTamThoi: !hidden } }]);
      publish.execute();
      // ask the site to drop its cached copy once the publish has landed
      const ping = () => fetch('/api/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ _type: props.type }) }).catch(() => {});
      setTimeout(ping, 2500);
      setTimeout(ping, 7000);
      props.onComplete();
    },
  };
};

/** "ĐANG ẨN" badge in the document header while the switch is on. */
export const HiddenBadge: DocumentBadgeComponent = (props) => {
  const doc = (props.draft || props.published) as { anTamThoi?: boolean } | null;
  return doc?.anTamThoi ? { label: 'Đang ẩn', title: 'Mục này đang tạm thời ẩn khỏi trang web', color: 'warning' } : null;
};
