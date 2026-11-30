'use client';

import { usePathname } from 'next/navigation';

/** On the homepage the contact block is section (05) of the sequence; elsewhere it carries no number. */
export function FooterKicker() {
  return usePathname() === '/' ? <span>(05) - </span> : null;
}
