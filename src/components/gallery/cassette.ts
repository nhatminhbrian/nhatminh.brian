/**
 * Cassette-opening choreography (DOM + Web Animations, transform / clip-path / opacity only).
 * 0-320ms: the cover lid swings open on its left hinge while two reels spin in the housing.
 * 220-900ms: a dark liquid-glass sheet unspools from the cover rect to the full viewport.
 * Then `done()` navigates; the album page fades in underneath the sheet.
 */
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const RETURN_KEY = 'brian.tape.return';
export const ACTIVE_KEY = 'brian.tape.active';
export const FROM_KEY = 'brian.tape.from';

function sheetEl() {
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.className = 'cassette-sheet';
  document.body.appendChild(el);
  return el;
}

const inset = (r: DOMRect) =>
  `inset(${r.top}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${r.left}px round 4px)`;

export function openCassette(cover: HTMLElement | null, src: string, href: string, done: () => void) {
  try { sessionStorage.setItem(FROM_KEY, href); } catch {}
  if (!cover || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  const r = cover.getBoundingClientRect();

  // housing with two reels, sitting exactly where the cover is
  const housing = document.createElement('div');
  housing.className = 'cassette-housing';
  housing.setAttribute('aria-hidden', 'true');
  Object.assign(housing.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  housing.innerHTML = '<span class="reel reel-l"></span><span class="reel reel-r"></span><span class="lid"></span>';
  const lid = housing.querySelector('.lid') as HTMLElement;
  lid.style.backgroundImage = `url("${src}")`;
  document.body.appendChild(housing);

  housing.querySelectorAll('.reel').forEach((reel) =>
    reel.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(540deg)' }], { duration: 900, easing: EASE, fill: 'forwards' }),
  );
  lid.animate(
    [{ transform: 'perspective(1600px) rotateY(0deg)' }, { transform: 'perspective(1600px) rotateY(-82deg)' }],
    { duration: 320, easing: EASE, fill: 'forwards' },
  );

  const sheet = sheetEl();
  const anim = sheet.animate(
    [
      { clipPath: inset(r), opacity: 0.4 },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 },
    ],
    { duration: 680, delay: 220, easing: EASE, fill: 'forwards' },
  );
  housing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 520, fill: 'forwards' });

  try { sessionStorage.setItem(RETURN_KEY, '1'); } catch {}
  anim.finished.then(() => {
    done();
    // let the album route paint under the sheet, then lift it
    window.setTimeout(() => {
      sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: EASE, fill: 'forwards' }).finished.then(() => sheet.remove());
      housing.remove();
    }, 260);
  });
}

/** Reverse fold-back: a full-viewport sheet collapses into the centred cover on the shelf. */
export function foldBack(cover: HTMLElement | null) {
  if (!cover || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = cover.getBoundingClientRect();
  const sheet = sheetEl();
  sheet
    .animate(
      [
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 },
        { clipPath: inset(r), opacity: 0.2 },
      ],
      { duration: 600, easing: EASE, fill: 'forwards' },
    )
    .finished.then(() => sheet.remove());
}
