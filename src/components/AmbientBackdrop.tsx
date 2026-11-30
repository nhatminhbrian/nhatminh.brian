'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { getAmbient, isAmbientPaused } from '@/lib/ambientTheme';

/**
 * Liquid-glass backdrop: a zero-dependency WebGL fragment shader (domain-warped
 * fbm with specular ridges in ice blue) plus a cursor-following aura. The aura is
 * a composited layer moved with translate3d; both share one rAF loop with lerped
 * pointer inertia. Paused when the tab is hidden, frozen to one frame for reduced
 * motion, and skipped on /studio. Falls back to a CSS gradient without WebGL.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision mediump float;
#ifndef OCT
#define OCT 5
#endif
uniform vec2 r;uniform float t;uniform vec2 m;uniform float mi;uniform float hero;
uniform vec3 cA;uniform vec3 cB;uniform float ang;uniform float frq;uniform float gain;uniform float swl;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<OCT;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  vec2 mp=(m-.5*r)/r.y;
  float d=length(p-mp);
  float near=mi*exp(-d*d*5.);
  p+=(p-mp)*.18*near;                       /* cursor bends the surface */
  float ca=cos(ang),sa=sin(ang);p=mat2(ca,-sa,sa,ca)*p*frq;   /* per-folder flow direction + wave frequency */
  float rr=length(p);p=mat2(cos(swl*rr+t*.02*swl),-sin(swl*rr+t*.02*swl),sin(swl*rr+t*.02*swl),cos(swl*rr+t*.02*swl))*p; /* orbital swirl */
  vec2 q=vec2(fbm(p*.7+vec2(0.,t*.03)),fbm(p*.7+vec2(5.2,1.3)-t*.026));
  vec2 w=vec2(fbm(p*.6+1.8*q+vec2(1.7,9.2)+t*.018),fbm(p*.6+1.8*q+vec2(8.3,2.8)-t*.016));
  float f=fbm(p*.5+1.9*w);
  float hgt=f*3.2+w.x*1.1;
  float s=abs(sin(hgt*3.14159));
  float ribbon=pow(1.-s,12.);               /* thin specular caustics */
  float sheen=pow(1.-s,2.5);                 /* wider chrome ridge */
  float boost=.62+.38*hero+.55*near;          /* ~38% dimmer outside the Hero, brighter under the aura */
  ribbon*=boost;sheen*=boost;
  vec3 obs=vec3(.016,.027,.051);            /* #04070D */
  vec3 steel=vec3(.027,.051,.078);          /* #070D14 */
  vec3 col=mix(obs,steel,smoothstep(.2,.8,f));
  col+=cA*sheen*.09*(.5+w.y)*gain;                 /* site: #1E88E5 */
  col+=cB*ribbon*.2*gain;                          /* site: #38BDF8 */
  col+=mix(cB,vec3(1.),.6)*pow(ribbon,3.)*.18*gain;
  col+=cB*near*(.05+ribbon*.35)*gain;
  float v=smoothstep(1.35,.15,length(p*vec2(.75,1.)));
  col*=.55+.45*v;
  gl_FragColor=vec4(min(col,vec3(.42)),1.);
}`;

const RES = 0.6; // render below CSS size, upscaled by the browser: soft fluid detail at a fraction of the cost
/** Phones and touch tablets: the fluid is soft and blurred anyway, so a far cheaper pass looks the same. */
const LITE = { res: 0.3, dpr: 1, octaves: 3, fps: 30 };

export function AmbientBackdrop() {
  const pathname = usePathname();
  const studio = pathname.startsWith('/studio');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (studio) return;
    const canvas = canvasRef.current!;
    const aura = auraRef.current!;
    const root = rootRef.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const lite = !fine || window.innerWidth < 768;

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let uA: WebGLUniformLocation | null = null, uB: WebGLUniformLocation | null = null, uAng: WebGLUniformLocation | null = null, uFrq: WebGLUniformLocation | null = null, uGain: WebGLUniformLocation | null = null, uSwl: WebGLUniformLocation | null = null;
    let uR: WebGLUniformLocation | null = null, uT: WebGLUniformLocation | null = null, uM: WebGLUniformLocation | null = null, uMi: WebGLUniformLocation | null = null, uH: WebGLUniformLocation | null = null;
    if (gl) {
      const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
      const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, lite ? `#define OCT ${LITE.octaves}\n${FRAG}` : FRAG);
      if (vs && fs) {
        prog = gl.createProgram()!;
        gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        gl.deleteShader(vs); gl.deleteShader(fs);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.deleteProgram(prog); prog = null; }
      }
      if (prog) {
        gl.useProgram(prog);
        buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        uR = gl.getUniformLocation(prog, 'r'); uT = gl.getUniformLocation(prog, 't');
        uM = gl.getUniformLocation(prog, 'm'); uMi = gl.getUniformLocation(prog, 'mi'); uH = gl.getUniformLocation(prog, 'hero');
        uA = gl.getUniformLocation(prog, 'cA'); uB = gl.getUniformLocation(prog, 'cB'); uAng = gl.getUniformLocation(prog, 'ang'); uFrq = gl.getUniformLocation(prog, 'frq'); uGain = gl.getUniformLocation(prog, 'gain'); uSwl = gl.getUniformLocation(prog, 'swl');
      }
    }
    root.dataset.webgl = prog ? 'on' : 'off';

    let w = 0, h = 0, scale = 1;
    const resize = () => {
      scale = lite ? LITE.dpr * LITE.res : Math.min(window.devicePixelRatio || 1, 1.5) * RES;
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      if (gl && prog) gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    // pointer target + lerped state (CSS px, top-left origin)
    const target = { x: w * 0.62, y: h * 0.38, on: fine ? 0 : 0.7 };
    const cur = { ...target };
    let hero = 1; // 1 in the first viewport, 0 once text-heavy sections take over
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { target.x = e.clientX; target.y = e.clientY; target.on = 1; } };
    const onLeave = () => { target.on = 0; };
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
    }
    window.addEventListener('resize', resize, { passive: true });

    let time = 0, last = performance.now(), raf = 0, drawn = 0;
    // while the page is being scrolled on a phone the backdrop holds still, so the compositor
    // only has to move the page; it picks the flow back up a moment after the finger lifts
    let scrolling = 0;
    const onScroll = () => { if (lite) scrolling = performance.now(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    // lerped theme (colours glide between folders / frames)
    const th = { ...getAmbient(), a: [...getAmbient().a] as number[], b: [...getAmbient().b] as number[] };
    const draw = () => {
      if (gl && prog) {
        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform1f(uT, time * th.speed + th.phase);
        gl.uniform3f(uA, th.a[0], th.a[1], th.a[2]);
        gl.uniform3f(uB, th.b[0], th.b[1], th.b[2]);
        gl.uniform1f(uAng, th.angle); gl.uniform1f(uFrq, th.freq); gl.uniform1f(uGain, th.gain); gl.uniform1f(uSwl, th.swirl);
        gl.uniform2f(uM, cur.x * scale, (h - cur.y) * scale);
        gl.uniform1f(uMi, cur.on);
        gl.uniform1f(uH, hero);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      aura.style.transform = `translate3d(${cur.x - 520}px, ${cur.y - 520}px, 0)`;
      aura.style.opacity = String(cur.on);
    };
    const frame = (now: number) => {
      if (isAmbientPaused() || (lite && (now - scrolling < 220 || now - drawn < 1000 / LITE.fps - 2))) {
        if (now - drawn >= 1000 / LITE.fps - 2 || !lite) last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      drawn = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt; // accumulates forever, never resets
      const goal = getAmbient(), e = Math.min(1, dt * 1.6);
      for (let i = 0; i < 3; i++) { th.a[i] += (goal.a[i] - th.a[i]) * e; th.b[i] += (goal.b[i] - th.b[i]) * e; }
      th.gain += (goal.gain - th.gain) * e; th.swirl += (goal.swirl - th.swirl) * e;
      th.angle += (goal.angle - th.angle) * e; th.freq += (goal.freq - th.freq) * e;
      th.speed = goal.speed; th.phase = goal.phase;
      if (!fine) { // touch: autonomous drift
        target.x = w * (0.5 + 0.32 * Math.sin(time * 0.13));
        target.y = h * (0.45 + 0.28 * Math.sin(time * 0.09 + 1.3));
      }
      const k = 1 - Math.pow(0.0025, dt); // frame-rate independent damping
      cur.x += (target.x - cur.x) * k;
      cur.y += (target.y - cur.y) * k;
      cur.on += (target.on - cur.on) * Math.min(1, dt * 3);
      const heroTarget = Math.max(0, Math.min(1, 1 - window.scrollY / (h * 0.9)));
      hero += (heroTarget - hero) * Math.min(1, dt * 4);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    if (reduce) { cur.on = 0; draw(); } else start();

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }, [studio]);

  if (studio) return null;
  return (
    <div ref={rootRef} aria-hidden className="ambient-liquid pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
      <div className="ambient-liquid-fallback" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div ref={auraRef} className="ambient-aura" />
    </div>
  );
}
