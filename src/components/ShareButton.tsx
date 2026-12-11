'use client';

import { useState } from 'react';

/**
 * Chia sẻ trang đang xem: trên điện thoại mở bảng chia sẻ của máy (Messenger, Zalo...),
 * trên máy tính chép đường dẫn và báo "Đã chép".
 */
export function ShareButton({ title, className = '', labelClassName = '', label = 'Share', copiedLabel = 'Link copied' }: { title?: string; className?: string; labelClassName?: string; label?: string; copiedLabel?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void>; canShare?: (d: ShareData) => boolean };
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (coarse && nav.share) {
      try {
        await nav.share({ title: title ?? document.title, url });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Copy this link', url);
    }
  };
  return (
    <button type="button" onClick={share} className={className} aria-live="polite">
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <path d="M8 10V2.5M5 5.5l3-3 3 3M3 8.5v4.5h10V8.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={labelClassName}>{copied ? copiedLabel : label}</span>
    </button>
  );
}
