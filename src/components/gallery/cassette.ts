/**
 * Cassette choreography (DOM + Web Animations; transform / opacity only, so it stays on the compositor).
 *
 * IN  (~4.3s, click or Esc/Enter/Space skips):
 *   1  PULL     the case slides out of the shelf, toward the camera, and turns to show its depth
 *   2  OPEN     the lid swings open sideways like a book: liner notes on the left, the tape in its tray
 *   3  DRAW     the tape stays put while the empty case drops away, off the bottom of the screen
 *   4  LOAD     a deck rises in, its door falls open, the tape flies into the bay, the door shuts
 *   5  PLAY     the Play key goes down, LED + VU meter wake, reels spin, the camera dives into the window
 * OUT (~0.6s): a single zoom-out - the album recedes into the dark, the shelf settles back from close-up.
 */
import { pauseAmbient } from '@/lib/ambientTheme';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN = 'cubic-bezier(0.55, 0, 0.75, 0.2)';
const EASE_IO = 'cubic-bezier(0.65, 0, 0.35, 1)';
export const RETURN_KEY = 'brian.tape.return';
export const ACTIVE_KEY = 'brian.tape.active';
export const FROM_KEY = 'brian.tape.from';
const META_KEY = 'brian.tape.meta';

let busy = false; // isTransitioning lock
export const isTransitioning = () => busy;

export type TapeMeta = { color: string; vol: string; src: string; title?: string; year?: number | string; count?: number; label?: string };
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function el(cls: string, html = '') {
  const d = document.createElement('div');
  d.className = cls;
  d.setAttribute('aria-hidden', 'true');
  d.innerHTML = html;
  return d;
}

/** A compact cassette: coloured shell, paper label, two hub windows with reels, screws, the head notch. */
const tapeHtml = (m: TapeMeta) => `
  <div class="cx-tape-shell" style="--tc:${esc(m.color)}">
    <span class="cx-screw" style="left:4%;top:6%"></span><span class="cx-screw" style="right:4%;top:6%"></span>
    <span class="cx-screw" style="left:4%;bottom:6%"></span><span class="cx-screw" style="right:4%;bottom:6%"></span>
    <div class="cx-label">
      <div class="cx-label-top"><b>A</b><span>VOL. ${esc(m.vol)}</span><i>${esc(m.year ?? '')}</i></div>
      <div class="cx-label-title">${esc(m.title ?? '')}</div>
      <div class="cx-label-win"><span class="cx-reel"></span><span class="cx-ribbon"></span><span class="cx-reel cx-reel-r"></span></div>
    </div>
    <div class="cx-notch"><span></span><span></span><span></span></div>
  </div>`;

/** Case: tray (base) + spine + lid with the cover outside and liner notes inside; the tape sits in the tray. */
function caseNode(m: TapeMeta) {
  const node = el(
    'cx-case',
    `<div class="cx-tray">
       <div class="cx-felt"></div>
       <span class="cx-post" style="left:31%"></span><span class="cx-post" style="right:31%"></span>
       <div class="cx-strip">SIDE A · ${esc(m.count ?? '')} FRAMES · ${esc(m.year ?? '')}</div>
       <div class="cx-tape">${tapeHtml(m)}</div>
     </div>
     <div class="cx-spine" style="background:${esc(m.color)}"><b>VOL. ${esc(m.vol)}</b></div>
     <div class="cx-lid">
       <div class="cx-front" style="background-image:url('${esc(m.src)}')"><span class="cx-glare"></span></div>
       <div class="cx-inner">
         <div class="cx-notes">
           <p class="cx-k">BRIAN · ARCHIVE</p>
           <p class="cx-t">${esc(m.title ?? '')}</p>
           <div class="cx-rule"></div>
           <dl>
             <div><dt>VOL</dt><dd>${esc(m.vol)}</dd></div>
             <div><dt>YEAR</dt><dd>${esc(m.year ?? '-')}</dd></div>
             <div><dt>FRAMES</dt><dd>${esc(m.count ?? '-')}</dd></div>
             ${m.label ? `<div><dt>WITH</dt><dd>${esc(m.label)}</dd></div>` : ''}
           </dl>
           <div class="cx-thumb" style="background-image:url('${esc(m.src)}')"></div>
           <p class="cx-sig">Nguyễn Nhật Minh<span>HANOI</span></p>
         </div>
         <span class="cx-swatch" style="background:${esc(m.color)}"></span>
       </div>
     </div>`,
  );
  node.style.setProperty('--tc', m.color);
  return node;
}

/** Front-facing deck with a little perspective: door, bay, keys, LED, VU meter, speaker grille. */
function deckNode(m: TapeMeta) {
  const keys = ['REC', 'PLAY', 'REW', 'FF', 'STOP'].map((k) => `<span class="cx-key${k === 'PLAY' ? ' cx-play' : ''}"><i>${k === 'PLAY' ? '&#9654;' : k}</i></span>`).join('');
  const node = el(
    'cx-deck',
    `<div class="cx-deck-body">
       <div class="cx-deck-top"><span class="cx-brand">BRIAN<b>.</b> TC-26</span><span class="cx-led"></span><span class="cx-vu">${'<i></i>'.repeat(8)}</span></div>
       <div class="cx-bay">
         <div class="cx-bay-in">${tapeHtml(m)}</div>
         <div class="cx-door"><span class="cx-door-glass"></span><span class="cx-door-tag">AUTO REVERSE · DOLBY B NR</span></div>
       </div>
       <div class="cx-grille"></div>
       <div class="cx-keys">${keys}</div>
       <div class="cx-counter"><span>0</span><span>0</span><span>0</span></div>
     </div>`,
  );
  node.style.setProperty('--tc', m.color);
  return node;
}

export async function openCassette(cover: HTMLElement | null, src: string, href: string, done: () => void, opts: Partial<Omit<TapeMeta, 'src'>> = {}) {
  if (busy) return;
  const meta: TapeMeta = { color: opts.color ?? '#38BDF8', vol: opts.vol ?? '01', src, title: opts.title, year: opts.year, count: opts.count, label: opts.label };
  try { sessionStorage.setItem(FROM_KEY, href); sessionStorage.setItem(RETURN_KEY, '1'); sessionStorage.setItem(META_KEY, JSON.stringify({ color: meta.color })); } catch {}
  if (!cover) return done();
  // "Reduce motion" phones still get the tape, but the closing dive becomes a gentle dissolve
  const calm = reduce();
  busy = true;
  pauseAmbient(true);

  // Skippable: one tap / Esc / Enter / Space fast-forwards every remaining beat.
  let fast = false;
  const scene = el('cx-scene');
  const D = (ms: number) => (fast ? 1 : ms);
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, D(ms)));
  const run = (n: Element, f: Keyframe[], o: KeyframeAnimationOptions) => n.animate(f, { easing: EASE, fill: 'forwards', ...o, duration: D(Number(o.duration) || 0), delay: D(Number(o.delay) || 0) }).finished;
  const skip = () => { if (fast) return; fast = true; scene.getAnimations({ subtree: true }).forEach((a) => { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); }); };
  const onKey = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); skip(); } };

  try {
    const r = cover.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    const shelf = document.querySelector<HTMLElement>('.vhs-stage');
    const shade = el('cx-shade');
    scene.append(shade);
    scene.addEventListener('pointerdown', skip);
    setTimeout(() => addEventListener('keydown', onKey), 250); // not the Enter that started us
    document.body.appendChild(scene);

    // Final size of the closed case: as tall as comfortable, and the open spread (2w) must fit the width.
    const ratio = r.width / r.height || 0.62;
    let h = Math.min(vh * 0.56, 460);
    let w = h * ratio;
    if (w * 2 > vw * 0.9) { w = (vw * 0.9) / 2; h = w / ratio; }
    const L = (vw - w) / 2, T = (vh - h) / 2 - vh * 0.03;
    const box = caseNode(meta);
    Object.assign(box.style, { left: `${L}px`, top: `${T}px`, width: `${w}px`, height: `${h}px` });
    const d = Math.max(10, w * 0.09);
    box.style.setProperty('--d', `${d}px`);
    scene.appendChild(box);
    const s0 = r.width / w, dx = r.left - L, dy = r.top - T;

    /* 1 PULL (0-900ms): out of the slot toward the camera, then glide to centre, turning to show the spine */
    run(shade, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    if (shelf) run(shelf, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0.16, transform: 'scale(0.94)' }], { duration: 700 });
    await run(box, [
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${s0})`, offset: 0 },
      { transform: `translate3d(${dx}px,${dy - 18}px,120px) scale(${s0 * 1.06}) rotateX(-6deg)`, offset: 0.32 },
      { transform: `translate3d(0,0,0) scale(1) rotateX(10deg) rotateY(-24deg)`, offset: 1 },
    ], { duration: 700, easing: EASE_IO });

    /* 2 OPEN (900-1800ms): lid swings open sideways; the case slides right so the spread is centred and squares up */
    const lid = box.querySelector('.cx-lid')!;
    run(lid, [{ transform: `translateZ(${d}px) rotateY(0deg)` }, { transform: `translateZ(${d}px) rotateY(-178deg)` }], { duration: 760, easing: EASE_IO });
    await run(box, [{ transform: 'translate3d(0,0,0) rotateX(10deg) rotateY(-24deg)' }, { transform: `translate3d(${w / 2}px,0,0) rotateX(0deg) rotateY(0deg)` }], { duration: 760, easing: EASE_IO });
    await sleep(220); // let the liner notes be read for a beat

    /* 3 DRAW (2060-2700ms): hand the tape to the scene at its exact on-screen rect, drop the case away */
    const inTray = box.querySelector('.cx-tape') as HTMLElement;
    const tr = inTray.getBoundingClientRect();
    const tape = el('cx-flying', tapeHtml(meta));
    Object.assign(tape.style, { left: `${tr.left}px`, top: `${tr.top}px`, width: `${tr.width}px`, height: `${tr.height}px` });
    scene.appendChild(tape);
    inTray.style.visibility = 'hidden';
    run(tape, [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-tr.left + (vw - tr.width) / 2}px,-${vh * 0.05}px,40px)` }], { duration: 520, easing: EASE_IO });
    await run(box, [{ transform: `translate3d(${w / 2}px,0,0)`, opacity: 1 }, { transform: `translate3d(${w / 2}px,${vh * 1.1}px,0) rotateX(18deg)`, opacity: 1 }], { duration: 520, easing: EASE_IN });
    box.remove();

    /* 4 LOAD (2700-3700ms): deck rises in, door drops open, tape flies into the bay, door shuts */
    const deck = deckNode(meta);
    scene.insertBefore(deck, tape);
    run(deck, [{ opacity: 0, transform: `translate3d(0,${vh * 0.4}px,0) rotateX(24deg)` }, { opacity: 1, transform: 'translate3d(0,0,0) rotateX(8deg)' }], { duration: 460 });
    const door = deck.querySelector('.cx-door')!;
    run(door, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-62deg)' }], { duration: 260, delay: 300 });
    await sleep(480);
    const bay = deck.querySelector('.cx-bay-in') as HTMLElement;
    const br = bay.getBoundingClientRect();
    const k = br.width / tr.width;
    const fx = br.left + br.width / 2 - (tr.left + tr.width / 2), fy = br.top + br.height / 2 - (tr.top + tr.height / 2);
    await run(tape, [
      { transform: `translate3d(${-tr.left + (vw - tr.width) / 2}px,-${vh * 0.05}px,40px)` },
      { transform: `translate3d(${fx}px,${fy - br.height * 0.95}px,70px) scale(${k}) rotateX(-22deg)`, offset: 0.6 },
      { transform: `translate3d(${fx}px,${fy}px,0) scale(${k})` },
    ], { duration: 500, easing: EASE_IO });
    bay.style.opacity = '1';
    tape.remove();
    await run(door, [{ transform: 'rotateX(-62deg)' }, { transform: 'rotateX(0deg)' }], { duration: 240, easing: EASE_IN });

    /* 5 PLAY (3700-4900ms): key down, LED + VU wake, reels spin, camera dives into the window */
    const play = deck.querySelector('.cx-play')!;
    await run(play, [{ transform: 'translateY(0)' }, { transform: 'translateY(5px)' }], { duration: 120 });
    deck.classList.add('cx-on');
    deck.querySelectorAll('.cx-reel').forEach((n) => n.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 900, iterations: Infinity }));
    await sleep(340);
    const win = deck.querySelector('.cx-bay-in .cx-label-win')!.getBoundingClientRect();
    const ox = win.left + win.width / 2, oy = win.top + win.height / 2;
    deck.style.transformOrigin = `${ox}px ${oy}px`;
    const veil = el('cx-veil');
    scene.appendChild(veil);
    run(veil, [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 640, easing: EASE_IN });
    await run(deck, [{ transform: 'translate3d(0,0,0) rotateX(8deg) scale(1)' }, { transform: `translate3d(0,0,0) rotateX(0deg) scale(${calm ? 1.12 : 9})` }], { duration: 640, easing: EASE_IN });

    // Navigate, then hold the dark frame until the album route has actually painted (no flash of the shelf).
    done();
    const t0 = performance.now();
    while (location.pathname !== new URL(href, location.href).pathname && performance.now() - t0 < 5000) await new Promise((r) => setTimeout(r, 60));
    window.scrollTo(0, 0);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await scene.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: EASE, fill: 'forwards' }).finished;
  } finally {
    removeEventListener('keydown', onKey);
    scene.remove();
    document.querySelector<HTMLElement>('.vhs-stage')?.getAnimations().forEach((a) => a.cancel());
    pauseAmbient(false);
    busy = false;
  }
}

/** OUT (album page): one clean zoom-out - the album recedes and dims, then we leave. */
export async function closeCassette(done: () => void) {
  if (busy) return;
  try { sessionStorage.setItem(RETURN_KEY, '1'); } catch {}
  if (reduce()) return done();
  busy = true;
  pauseAmbient(true);
  try {
    // Animate the album itself, never the shared layout <main>: that element survives the route change
    // and a filled transform/opacity on it would leave the shelf dim and soft.
    const page = document.querySelector<HTMLElement>('.album-room') ?? document.querySelector<HTMLElement>('main > *');
    const veil = el('cx-scene cx-out');
    document.body.appendChild(veil);
    if (page) {
      // zoom out around the centre of what is on screen, not the middle of a several-thousand-pixel page
      const r = page.getBoundingClientRect();
      page.style.transformOrigin = `${innerWidth / 2 - r.left}px ${innerHeight / 2 - r.top}px`;
      page.style.willChange = 'transform, opacity';
      page.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0.88)', opacity: 0.25 }], { duration: 620, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
    }
    // the veil trails the zoom slightly, so the album visibly recedes before the dark closes over it
    await veil.animate([{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], { duration: 620, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }).finished;
    done();
    window.setTimeout(clearResidue, 2500); // safety net if the shelf never mounts
  } finally {
    pauseAmbient(false);
    busy = false;
  }
}

/** Remove every overlay and filled animation the choreography left behind, so the shelf is rasterised crisp again. */
function clearResidue() {
  document.querySelectorAll('.cx-scene').forEach((n) => n.remove());
  const main = document.querySelector<HTMLElement>('main');
  main?.getAnimations().forEach((a) => a.cancel());
  for (const n of document.querySelectorAll<HTMLElement>('.vhs-stage, .album-room')) {
    n.getAnimations().forEach((a) => a.cancel());
    n.style.removeProperty('transform');
    n.style.removeProperty('opacity');
    n.style.removeProperty('filter');
    n.style.removeProperty('will-change');
    n.style.removeProperty('transform-origin');
  }
}

/** OUT part 2 (shelf mounts): the shelf settles back from a close-up as the dark lifts, then everything is cleared. */
export async function foldBack() {
  const veils = [...document.querySelectorAll<HTMLElement>('.cx-out')];
  const shelf = document.querySelector<HTMLElement>('.vhs-stage');
  document.querySelector('main')?.getAnimations().forEach((a) => a.cancel());
  if (reduce() || !veils.length) { clearResidue(); return; }
  if (shelf) shelf.style.willChange = 'transform, opacity';
  const settle = shelf?.animate([{ transform: 'scale(1.1)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 720, easing: EASE });
  await Promise.all([settle?.finished, ...veils.map((v) => v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, easing: EASE, fill: 'forwards' }).finished)].filter(Boolean));
  clearResidue();
}
