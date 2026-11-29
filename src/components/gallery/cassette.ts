/**
 * 4-stage cassette choreography (DOM + Web Animations; transform / clip-path / opacity only).
 * IN  ~1.25s: 1 pull the case out of the shelf, 2 swing the lid open, 3 isometric player:
 *             bay opens, tape glides in, bay shuts, Play key presses, reels spin, 4 barrel iris zoom.
 * OUT ~1.05s: the exact inverse, finishing with the case sliding back into its slot on the shelf.
 */
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const RETURN_KEY = 'brian.tape.return';
export const ACTIVE_KEY = 'brian.tape.active';
export const FROM_KEY = 'brian.tape.from';
const META_KEY = 'brian.tape.meta';

let busy = false; // isTransitioning lock
export const isTransitioning = () => busy;

type Meta = { color: string; vol: string; src: string };
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(cls: string, html = '') {
  const d = document.createElement('div');
  d.className = cls;
  d.setAttribute('aria-hidden', 'true');
  d.innerHTML = html;
  return d;
}

/** Isometric shoebox recorder: grille, thumbwheel, jacks, smoked bay with reels, 5 piano keys. */
function player(m: Meta) {
  const keys = Array.from({ length: 5 }, (_, i) => `<span class="cp-key${i === 1 ? ' cp-play' : ''}"></span>`).join('');
  const stage = el(
    'cp-stage',
    `<div class="cp-iso">
      <div class="cp-body">
        <div class="cp-grille"></div>
        <div class="cp-wheel"></div><div class="cp-jack"></div><div class="cp-jack cp-jack-2"></div>
        <div class="cp-bay">
          <div class="cp-window"><span class="cp-reel"></span><span class="cp-reel cp-reel-r"></span></div>
          <div class="cp-tape" style="background:${m.color}"><b>VOL. ${m.vol}</b></div>
          <div class="cp-baylid"></div>
        </div>
        <div class="cp-keys">${keys}</div>
      </div>
    </div>`,
  );
  stage.style.setProperty('--rim', m.color);
  return stage;
}

const caseHtml = (m: Meta) =>
  `<div class="cp-shell" style="background:${m.color}"><b>VOL. ${m.vol}</b><span class="cp-r"></span><span class="cp-r cp-r2"></span></div><div class="cp-lid" style="background-image:url('${m.src}')"></div>`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const run = (node: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => node.animate(frames, { easing: EASE, fill: 'forwards', ...o }).finished;
const irisAt = (p: HTMLElement, color: string) => {
  const w = p.querySelector('.cp-window')!.getBoundingClientRect();
  const iris = el('cp-iris');
  iris.style.setProperty('--x', `${w.left + w.width / 2}px`);
  iris.style.setProperty('--y', `${w.top + w.height / 2}px`);
  iris.style.setProperty('--rim', color);
  return iris;
};

export async function openCassette(cover: HTMLElement | null, src: string, href: string, done: () => void, opts: { color?: string; vol?: string } = {}) {
  if (busy) return;
  const meta: Meta = { color: opts.color ?? '#38BDF8', vol: opts.vol ?? '01', src };
  try { sessionStorage.setItem(FROM_KEY, href); sessionStorage.setItem(RETURN_KEY, '1'); sessionStorage.setItem(META_KEY, JSON.stringify(meta)); } catch {}
  if (!cover || reduce()) return done();
  busy = true;
  try {
    const r = cover.getBoundingClientRect();
    const shelf = document.querySelector<HTMLElement>('.vhs-stage');

    // stage 1 (0-280ms): pull the case out, recede the shelf
    const scene = el('cp-scene');
    const box = el('cp-case', caseHtml(meta));
    Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    scene.appendChild(box);
    document.body.appendChild(scene);
    if (shelf) run(shelf, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0.22, transform: 'scale(0.96)' }], { duration: 280 });
    run(box, [{ transform: 'perspective(1400px) translate3d(0,0,0)' }, { transform: 'perspective(1400px) translate3d(0,-14px,190px)' }], { duration: 280 });

    // stage 2 (260-560ms): lid swings open on its left hinge
    await sleep(260);
    run(box.querySelector('.cp-lid')!, [{ transform: 'perspective(1400px) rotateY(0deg)' }, { transform: 'perspective(1400px) rotateY(-118deg)' }], { duration: 300 });

    // stage 3 (520-880ms): recorder; bay opens, tape in, bay shuts, Play key, reels
    await sleep(260);
    const p = player(meta);
    scene.appendChild(p);
    run(p, [{ opacity: 0, transform: 'translate3d(0,24px,0) scale(0.92)' }, { opacity: 1, transform: 'none' }], { duration: 200 });
    run(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 60 });
    const bay = p.querySelector('.cp-baylid')!, tape = p.querySelector('.cp-tape')!, play = p.querySelector('.cp-play')!;
    run(bay, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(36deg)' }], { duration: 90 });
    run(tape, [{ transform: 'translate3d(0,-120%,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }], { duration: 160, delay: 60 });
    await sleep(230);
    run(bay, [{ transform: 'rotateX(36deg)' }, { transform: 'rotateX(0deg)' }], { duration: 90 });
    run(play, [{ transform: 'translateY(0)' }, { transform: 'translateY(4px)' }], { duration: 80, delay: 60 });
    p.querySelectorAll('.cp-reel').forEach((n) => n.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 700, iterations: Infinity }));

    // stage 4 (840-1250ms): barrel iris from the cassette window
    await sleep(160);
    const iris = irisAt(p, meta.color);
    scene.appendChild(iris);
    await run(iris, [{ transform: 'translate(-50%,-50%) scale(0.04)' }, { transform: 'translate(-50%,-50%) scale(1.45)' }], { duration: 410 });

    done();
    await sleep(280);
    await run(scene, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
    scene.remove();
    shelf?.getAnimations().forEach((a) => a.cancel());
  } finally {
    busy = false;
  }
}

/** OUT part 1 (album page): iris contracts into the player window, key pops up, tape ejects. */
export async function closeCassette(done: () => void) {
  if (busy) return;
  let meta: Meta = { color: '#38BDF8', vol: '01', src: '' };
  try { meta = { ...meta, ...JSON.parse(sessionStorage.getItem(META_KEY) ?? '{}') }; sessionStorage.setItem(RETURN_KEY, '1'); } catch {}
  if (reduce()) return done();
  busy = true;
  try {
    const scene = el('cp-scene cp-out');
    const p = player(meta);
    scene.appendChild(p);
    document.body.appendChild(scene);
    const play = p.querySelector('.cp-play') as HTMLElement, bay = p.querySelector('.cp-baylid')!, tape = p.querySelector('.cp-tape')!;
    play.style.transform = 'translateY(4px)';
    const reels = [...p.querySelectorAll('.cp-reel')].map((n) => n.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-360deg)' }], { duration: 700, iterations: Infinity }));
    const iris = irisAt(p, meta.color);
    scene.appendChild(iris);
    await run(iris, [{ transform: 'translate(-50%,-50%) scale(1.45)' }, { transform: 'translate(-50%,-50%) scale(0.04)' }], { duration: 290 });
    iris.remove();
    run(play, [{ transform: 'translateY(4px)' }, { transform: 'translateY(0)' }], { duration: 80 });
    reels.forEach((a) => a.cancel());
    run(bay, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(36deg)' }], { duration: 90, delay: 40 });
    await run(tape, [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-120%,0)', opacity: 0 }], { duration: 160, delay: 90 });
    done();
    window.setTimeout(() => scene.remove(), 1600); // foldBack() removes it earlier once the shelf mounts
  } finally {
    busy = false;
  }
}

/** OUT part 2 (shelf): the case closes and slides back into its slot. */
export async function foldBack(cover: HTMLElement | null) {
  document.querySelectorAll('.cp-out').forEach((n) => n.remove());
  if (!cover || reduce()) return;
  let meta: Meta = { color: '#38BDF8', vol: '01', src: '' };
  try { meta = { ...meta, ...JSON.parse(sessionStorage.getItem(META_KEY) ?? '{}') }; } catch {}
  const r = cover.getBoundingClientRect();
  const scene = el('cp-scene');
  const box = el('cp-case', caseHtml(meta));
  Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, transform: 'perspective(1400px) translate3d(0,-14px,190px)' });
  scene.appendChild(box);
  document.body.appendChild(scene);
  (box.querySelector('.cp-lid') as HTMLElement).animate([{ transform: 'perspective(1400px) rotateY(-118deg)' }, { transform: 'perspective(1400px) rotateY(0deg)' }], { duration: 260, easing: EASE, fill: 'forwards' });
  await sleep(240);
  await run(box, [{ transform: 'perspective(1400px) translate3d(0,-14px,190px)' }, { transform: 'perspective(1400px) translate3d(0,0,0)' }], { duration: 220 });
  await run(scene, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
  scene.remove();
}
