'use client';

import { useEffect, useState } from 'react';
import type { ResolvedMedia } from '@/data/types';
import { Lightbox } from '@/components/gallery/Lightbox';

/**
 * One lightbox for a whole edition: any element carrying data-lb (src) opens it, and the sequence is every
 * plate on the page in reading order. Enter / Space on a focused plate opens it too.
 */
export function PortfolioLightbox({ label }: { label: string }) {
  const [photos, setPhotos] = useState<ResolvedMedia[]>([]);
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const open = (el: HTMLElement) => {
      const all = [...document.querySelectorAll<HTMLElement>('[data-lb]')];
      const seen = new Set<string>();
      const list: ResolvedMedia[] = [];
      let at = 0;
      for (const n of all) {
        const src = n.dataset.lb!;
        if (n === el) at = list.findIndex((p) => p.src === src) >= 0 ? list.findIndex((p) => p.src === src) : list.length;
        if (seen.has(src)) continue;
        seen.add(src);
        list.push({ id: n.dataset.lbId || src, src, alt: n.dataset.lbAlt || '', width: Number(n.dataset.lbW) || 1600, height: Number(n.dataset.lbH) || 1067, blur: '' });
      }
      setPhotos(list);
      setIndex(at);
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-lb]');
      if (el) { e.preventDefault(); open(el); }
    };
    const onKey = (e: KeyboardEvent) => {
      const el = (e.target as HTMLElement)?.closest?.<HTMLElement>('[data-lb]');
      if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(el); }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  return <Lightbox photos={photos} index={index} onIndex={setIndex} onClose={() => setIndex(null)} label={label} />;
}
