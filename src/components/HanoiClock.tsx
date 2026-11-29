'use client';

import { useEffect, useState } from 'react';

const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());

/** Quiet live clock for the footer: HANOI · HH:MM GMT+7. */
export function HanoiClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setTime(fmt());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 15000);
    return () => { window.clearTimeout(first); window.clearInterval(id); };
  }, []);
  return (
    <span className="inline-flex items-center gap-2 tabular-nums" aria-label={time ? `Hanoi time ${time}` : 'Hanoi time'}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sky-400/80 motion-safe:animate-pulse" />
      HANOI · {time ?? '--:--'} GMT+7
    </span>
  );
}
