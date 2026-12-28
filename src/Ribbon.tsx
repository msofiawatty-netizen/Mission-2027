import { useEffect, useRef } from 'react';
import { supabase } from './lib/supabase';
import { isMissionMediaReference, missionMediaPath } from './media';

export type RibbonFrame = { title: string; c0: string; c1: string; done: boolean; image?: string };

// Each photo is shrunk once and kept as two short blob links (colour and grey), so the strip stays light while it waves.
type Prep = { color: string; gray: string; aspect: number };
const prepCache = new Map<string, Promise<Prep>>();
function prep(src: string): Promise<Prep> {
  let p = prepCache.get(src);
  if (!p) {
    p = (async () => {
      let resolved = src, objectUrl = '';
      if (isMissionMediaReference(src)) {
        const { data, error } = await supabase.storage.from('mission-media').download(missionMediaPath(src));
        if (error || !data) throw error || new Error('image');
        objectUrl = URL.createObjectURL(data);
        resolved = objectUrl;
      }
      try {
        const im = new Image();
        await new Promise<void>((resolve, reject) => { im.onload = () => resolve(); im.onerror = () => reject(new Error('image')); im.src = resolved; });
        const sc = Math.min(1, 640 / im.naturalWidth);
        const w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const cx = cv.getContext('2d');
        if (!cx) throw new Error('canvas');
        cx.drawImage(im, 0, 0, w, h);
        const colorBlob = await new Promise<Blob | null>(resolve => cv.toBlob(resolve, 'image/jpeg', 0.85));
        const d = cx.getImageData(0, 0, w, h), pixels = d.data;
        for (let i = 0; i < pixels.length; i += 4) { const v = (0.3 * pixels[i] + 0.59 * pixels[i + 1] + 0.11 * pixels[i + 2]) * 0.92; pixels[i] = pixels[i + 1] = pixels[i + 2] = v; }
        cx.putImageData(d, 0, 0);
        const grayBlob = await new Promise<Blob | null>(resolve => cv.toBlob(resolve, 'image/jpeg', 0.85));
        if (!colorBlob || !grayBlob) throw new Error('blob');
        return { color: URL.createObjectURL(colorBlob), gray: URL.createObjectURL(grayBlob), aspect: w / h };
      } finally { if (objectUrl) URL.revokeObjectURL(objectUrl); }
    })();
    prepCache.set(src, p);
  }
  return p;
}

type Cfg = { W: number; FW: number; GAP: number; H: number; amp: number; lam: number; hp: number; hl: number; flat: number; env: number; persp: number; stageH: number };
const DESKTOP: Cfg = { W: 5, FW: 280, GAP: 24, H: 250, amp: 150, lam: 1000, hp: 22, hl: 12, flat: 70, env: 480, persp: 1500, stageH: 340 };
const PHONE: Cfg = { W: 4, FW: 150, GAP: 14, H: 170, amp: 70, lam: 520, hp: 16, hl: 9, flat: 40, env: 200, persp: 800, stageH: 280 };

const gray = (h: string) => {
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  const v = Math.round(0.3 * r + 0.59 * g + 0.11 * b);
  const s = v.toString(16).padStart(2, '0');
  return '#' + s + s + s;
};
const mixOutline = (k: number) => {
  const a = [0x6b, 0x46, 0x3b], b = [0xf5, 0xef, 0xc6];
  return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
};

/**
 * A film strip that waves in 3D. The strip is drawn as thin vertical slices; each slice is moved and turned
 * along a travelling wave, so frames near the centre face the viewer and frames beside it curl away.
 * `step` slides the strip by whole frames (looping). Achieved frames keep their colour, the rest are grey.
 */
export default function Ribbon({ frames, step }: { frames: RibbonFrame[]; step: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(step);
  stepRef.current = step;
  const kickRef = useRef<(() => void) | null>(null);

  useEffect(() => { kickRef.current?.(); }, [step]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let raf = 0;
    let cleanup = () => {};
    let alive = true;
    let pre: (Prep | null)[] = [];

    const build = () => {
      cleanup();
      const wide = el.parentElement ? el.parentElement.clientWidth : window.innerWidth;
      const c = wide > 700 ? DESKTOP : PHONE;
      const { W, FW, GAP, H, amp: A, lam: L, hp: HP, hl: HL, flat: FLAT, env: ENV } = c;
      const P = FW + GAP;
      const M = frames.length;
      if (!M) return;
      let N = Math.ceil((wide * 1.45) / W);
      if (N % 2 === 1) N += 1;
      const C = N / 2;
      el.innerHTML = '';
      el.style.height = c.stageH + 'px';
      el.style.perspective = c.persp + 'px';
      const sl: HTMLDivElement[] = [], ov: HTMLDivElement[] = [];
      for (let i = 0; i < N; i++) {
        const u = (i - C) * W;
        const h = H * (1 - 0.3 * Math.min(1, Math.abs(u) / (N * W / 2)));
        const s = document.createElement('div');
        s.style.cssText = 'position:absolute;left:50%;top:50%;margin-top:' + -h / 2 + 'px;width:' + (W + 0.7) + 'px;height:' + h + 'px;transform-origin:0 50%;background-color:#150C0A;';
        const o = document.createElement('div');
        o.style.cssText = 'position:absolute;top:0;left:0;right:0;bottom:0;background:#000;opacity:0';
        s.appendChild(o); el.appendChild(s); sl.push(s); ov.push(o);
      }
      const bgOf = (i: number, sh: number) => {
        const u = (i - C) * W, fu = u + sh;
        const fi = Math.round(fu / P), pos = fu - fi * P;
        const inF = Math.abs(pos) <= FW / 2;
        const f = frames[((fi % M) + M) % M];
        const c0 = f.done ? f.c0 : gray(f.c0), c1 = f.done ? f.c1 : gray(f.c1);
        const mo = ((fu % HP) + HP) % HP;
        const hole = 'linear-gradient(90deg,#E8D9B0 0,#E8D9B0 ' + HL + 'px,transparent ' + HL + 'px)';
        const bg: string[] = [];
        if (inF) {
          const k = Math.max(0, Math.min(1, 1 - Math.abs(fi * P - sh) / P));
          const oc = mixOutline(k);
          const line = 'linear-gradient(' + oc + ',' + oc + ')';
          bg.push(line + ' 0 22px/100% 3px no-repeat');
          bg.push(line + ' 0 calc(100% - 25px)/100% 3px no-repeat');
          if (Math.abs(pos) > FW / 2 - 3) bg.push(line + ' 0 22px/100% calc(100% - 44px) no-repeat');
        }
        bg.push(hole + ' ' + -mo + 'px 7px/' + HP + 'px 10px repeat-x');
        bg.push(hole + ' ' + -mo + 'px calc(100% - 7px)/' + HP + 'px 10px repeat-x');
        if (inF) {
          const pr = pre[((fi % M) + M) % M];
          if (pr) {
            const hh = H * (1 - 0.3 * Math.min(1, Math.abs(u) / (N * W / 2))) - 44;
            const src = f.done ? pr.color : pr.gray, x0 = pos + FW / 2;
            if (pr.aspect >= FW / hh) bg.push('url("' + src + '") ' + -(x0 + (hh * pr.aspect - FW) / 2) + 'px 22px/auto calc(100% - 44px) no-repeat');
            else bg.push('url("' + src + '") ' + -x0 + 'px ' + (22 + (hh - FW / pr.aspect) / 2) + 'px/' + FW + 'px auto no-repeat');
          } else bg.push('linear-gradient(180deg,' + c0 + ',' + c1 + ') 0 22px/100% calc(100% - 44px) no-repeat');
        }
        return bg.join(',');
      };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let amp = A;
      const z = (x0: number, t: number) => {
        const e = Math.pow(Math.min(1, Math.max(0, (Math.abs(x0) - FLAT) / ENV)), 1.3);
        return amp * e * Math.sin((2 * Math.PI * x0) / L - t);
      };
      let t = 0.8, last = 0, shift = stepRef.current * P;
      const xs = new Array<number>(N), zs = new Array<number>(N), th = new Array<number>(N);
      const paint = () => { for (let i = 0; i < N; i++) { const st = sl[i].style; st.background = bgOf(i, shift); st.backgroundColor = '#150C0A'; } };
      const draw = () => {
        for (let i = 0; i < N; i++) { const x0 = (i - C) * W; th[i] = Math.atan((z(x0 + 2, t) - z(x0 - 2, t)) / 4); }
        xs[C] = 0; zs[C] = z(0, t);
        for (let i = C + 1; i < N; i++) { xs[i] = xs[i - 1] + W * Math.cos(th[i - 1]); zs[i] = zs[i - 1] + W * Math.sin(th[i - 1]); }
        for (let i = C - 1; i >= 0; i--) { xs[i] = xs[i + 1] - W * Math.cos(th[i]); zs[i] = zs[i + 1] - W * Math.sin(th[i]); }
        for (let i = 0; i < N; i++) {
          sl[i].style.transform = 'translate3d(' + xs[i].toFixed(1) + 'px,0,' + zs[i].toFixed(1) + 'px) rotateY(' + (-th[i]).toFixed(3) + 'rad)';
          ov[i].style.opacity = Math.min(0.6, Math.abs(Math.sin(th[i])) * 0.75).toFixed(2);
        }
      };
      paint(); draw();
      if (reduce) {
        kickRef.current = () => { shift = stepRef.current * P; paint(); draw(); };
        cleanup = () => { kickRef.current = null; };
        return;
      }
      const loop = (ts: number) => {
        const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        t += dt * 1.1;
        const target = stepRef.current * P, gap = target - shift;
        if (Math.abs(gap) > 0.3) {
          shift += gap * (1 - Math.exp(-dt * 6));
          amp = A * (1 + 0.7 * Math.min(1, Math.abs(gap) / P));
          paint();
        } else if (shift !== target) { shift = target; amp = A; paint(); } else { amp = A; }
        draw();
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame((ts) => { last = ts; loop(ts); });
      cleanup = () => { cancelAnimationFrame(raf); };
    };

    Promise.all(frames.map(f => (f.image ? prep(f.image).catch(() => null) : Promise.resolve(null)))).then(list => { if (!alive) return; pre = list; build(); });
    let lastWide = el.parentElement ? el.parentElement.clientWidth : 0;
    const ro = new ResizeObserver(() => {
      const w = el.parentElement ? el.parentElement.clientWidth : 0;
      if (Math.abs(w - lastWide) > 40 || (w > 700) !== (lastWide > 700)) { lastWide = w; build(); }
    });
    if (el.parentElement) ro.observe(el.parentElement);
    return () => { alive = false; ro.disconnect(); cleanup(); };
  }, [frames]);

  return <div ref={stageRef} className="ribbon-stage" aria-hidden="true" />;
}
