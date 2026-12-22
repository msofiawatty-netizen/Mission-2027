import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react';
import { safeSet } from './store';

export type MonthEntry = { kind: string; content: string; image?: string };
type Ev = { id: string; title: string; date: string };
type XpEntry = { date: string; kind: string; category: string; amount: number };

type Props = {
  index: number;
  name: string;
  colour: string;
  entries: MonthEntry[];
  events: Ev[];
  onAdd: (e: MonthEntry) => void;
  onRemove: (i: number) => void;
  onClose: () => void;
};

const YEAR = 2027;
const xpRate: Record<string, number> = { Study: 10, Reading: 5, 'Skill practice': 8, Movement: 5, 'Creative time': 6, Rest: 2, 'Screen time': 0, Other: 2 };
const catColor: Record<string, string> = { Study: '#7185a8', Reading: '#b18a4e', 'Skill practice': '#a66a4e', Movement: '#668b83', 'Creative time': '#96769c', Rest: '#b08d98', Other: '#8c7b6e' };
const kinds: Record<string, string> = { memory: 'Memory', milestone: 'Milestone', reflection: 'Reflection', quote: 'Words to keep', stat: 'A number' };
const prompts = ['What made this month feel like yours?', 'What do you want to remember about these weeks?', 'What did you let go of?', 'What are you proud of, however small?', 'What would you tell yourself at the start of this month?', 'What surprised you?'];

const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const hours = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);

function shrink(file: File): Promise<string> {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => res(String(r.result));
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}

function useSingle() {
  const q = '(max-width: 760px)';
  const [s, setS] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setS(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return s;
}

export default function MonthBook(p: Props) {
  const single = useSingle();
  const last = single ? 5 : 2;
  const [pos, setPos] = useState(-1);
  const [flip, setFlip] = useState<null | 'next' | 'prev'>(null);
  const [leaving, setLeaving] = useState(false);
  const [kind, setKind] = useState('memory');
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState('');
  const noteKey = 'mission-month-notes';
  const [note, setNote] = useState(() => read<Record<string, string>>(noteKey, {})[p.name] || '');

  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  useEffect(() => { const t = window.setTimeout(() => setFlip('next'), 600); return () => window.clearTimeout(t); }, []);
  useEffect(() => { if (pos > last) setPos(last); }, [last, pos]);

  const go = (d: 'next' | 'prev') => {
    if (flip || leaving) return;
    if (d === 'next' && pos >= last) return;
    if (d === 'prev' && pos <= 0) return;
    setFlip(d);
  };
  const done = () => { setPos(v => (flip === 'next' ? v + 1 : v - 1)); setFlip(null); };
  const close = () => { setLeaving(true); window.setTimeout(p.onClose, 380); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      const t = (e.target as HTMLElement)?.tagName;
      if (t === 'TEXTAREA' || t === 'INPUT' || t === 'SELECT') return;
      if (e.key === 'ArrowRight') go('next');
      if (e.key === 'ArrowLeft') go('prev');
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  /* data for this month */
  const mm = String(p.index + 1).padStart(2, '0');
  const prefix = `${YEAR}-${mm}`;
  const nDays = new Date(YEAR, p.index + 1, 0).getDate();
  const lead = (new Date(YEAR, p.index, 1).getDay() + 6) % 7;
  const info = useMemo(() => {
    const claim = read<Record<string, boolean>>('mission-claim-log', {});
    const xe = read<XpEntry[]>('mission-xp-expenses-v1', []).filter(e => e.kind === 'time' && e.date.startsWith(prefix));
    const days = new Set<number>();
    Object.keys(claim).filter(k => k.startsWith(prefix) && claim[k]).forEach(k => days.add(Number(k.slice(8))));
    xe.forEach(e => days.add(Number(e.date.slice(8))));
    const mins: Record<string, number> = {};
    let xp = Object.keys(claim).filter(k => k.startsWith(prefix) && claim[k]).length * 10;
    xe.forEach(e => { xp += Math.floor(e.amount / 30) * (xpRate[e.category] || 2); if (e.category !== 'Screen time') mins[e.category] = (mins[e.category] || 0) + e.amount; });
    const cats = Object.entries(mins).sort((a, b) => b[1] - a[1]);
    return { days, xp, cats, maxMin: cats[0]?.[1] || 0 };
  }, [prefix]);
  const evs = p.events.filter(e => e.date.startsWith(prefix)).sort((a, b) => a.date.localeCompare(b.date));
  const prompt = prompts[p.index % prompts.length];
  const firstDay = new Date(YEAR, p.index, 1).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const lastDay = new Date(YEAR, p.index, nDays).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const addMoment = () => { if (!text.trim() && !photo) return; p.onAdd({ kind, content: text.trim(), ...(photo ? { image: photo } : {}) }); setText(''); setPhoto(''); };
  const saveNote = (v: string) => { setNote(v); const all = read<Record<string, string>>(noteKey, {}); all[p.name] = v; safeSet(noteKey, JSON.stringify(all)); };

  const cover = (
    <div className="mb-cover" style={{ '--c': p.colour } as React.CSSProperties}>
      <span className="mb-cover-frame" /><small>MISSION 2027</small><b>{p.name}</b><i className="mb-rule" /><small>VOLUME {mm}</small><span className="mb-star">✦</span>
    </div>
  );

  const pages: React.ReactNode[] = [
    /* 0: title (left) */
    <div className="mb-pg mb-title" key="p0">
      <small>CHAPTER {mm}</small>
      <h2>{p.name}</h2>
      <i className="mb-rule dark" />
      <p>{firstDay} — {lastDay} {YEAR}</p>
      <p className="mb-hand">A month of small moments, written down so they stay.</p>
      <span className="mb-star dark">✦</span>
    </div>,
    /* 1: at a glance (right) */
    <div className="mb-pg" key="p1">
      <small>AT A GLANCE</small>
      <h3>How the month went</h3>
      <div className="mb-nums">
        <div><b>{info.days.size}<em>/{nDays}</em></b><span>days showed up</span></div>
        <div><b>{info.xp}</b><span>XP earned</span></div>
        <div><b>{p.entries.length}</b><span>moments saved</span></div>
      </div>
      <div className="mb-cal" aria-label={`${p.name} days`}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="mb-cal-h">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <i key={'b' + i} />)}
        {Array.from({ length: nDays }, (_, i) => <i key={i} className={info.days.has(i + 1) ? 'on' : ''} title={`${i + 1} ${p.name}`}>{i + 1}</i>)}
      </div>
    </div>,
    /* 2: calendar + time (left) */
    <div className="mb-pg" key="p2">
      <small>ON THE CALENDAR</small>
      <h3>Dates this month</h3>
      {evs.length ? <ul className="mb-evs">{evs.map(e => <li key={e.id}><b>{Number(e.date.slice(8))}</b><span>{e.title}</span></li>)}</ul> : <p className="mb-hand mb-faint">Nothing on the calendar yet.</p>}
      <small className="mb-gap">WHERE THE TIME WENT</small>
      {info.cats.length ? <ul className="mb-bars">{info.cats.map(([c, m]) => <li key={c}><span>{c}</span><i><em style={{ width: `${(m / info.maxMin) * 100}%`, background: catColor[c] || '#8c7b6e' }} /></i><b>{hours(m)}</b></li>)}</ul> : <p className="mb-hand mb-faint">Log time on the XP page and it will appear here.</p>}
    </div>,
    /* 3: moments (right) */
    <div className="mb-pg" key="p3">
      <small>MOMENTS</small>
      <h3>Written in</h3>
      {p.entries.length ? <div className="mb-moments">{p.entries.map((e, i) => (
        <article key={i} className={`k-${e.kind}`}>
          {e.image && <img src={e.image} alt="" />}
          {e.content && <p>{e.content}</p>}
          <footer><span>{(kinds[e.kind] || e.kind).toUpperCase()}</span><button aria-label="Remove this moment" onClick={() => p.onRemove(i)}><X size={12} /></button></footer>
        </article>
      ))}</div> : <p className="mb-hand mb-faint">No moments yet. Turn the page to add the first one.</p>}
    </div>,
    /* 4: add (left) */
    <div className="mb-pg" key="p4">
      <small>ADD TO THIS MONTH</small>
      <h3>Write a moment in</h3>
      <label className="mb-field">KIND<select value={kind} onChange={e => setKind(e.target.value)}>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <textarea className="mb-hand-area" value={text} onChange={e => setText(e.target.value)} placeholder="Add your own words…" />
      <div className="mb-add-row">
        <label className="mb-photo"><ImagePlus size={15} /> {photo ? 'Photo added' : 'Add photo'}<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (f) setPhoto(await shrink(f)); e.target.value = ''; }} /></label>
        <button className="mb-ink" onClick={addMoment} disabled={!text.trim() && !photo}>Write it in</button>
      </div>
    </div>,
    /* 5: note (right) */
    <div className="mb-pg" key="p5">
      <small>A NOTE TO THIS MONTH</small>
      <h3>{prompt}</h3>
      <textarea className="mb-hand-area tall" value={note} onChange={e => saveNote(e.target.value)} placeholder="Write here. It saves as you go." />
      <span className="mb-star dark">✦</span>
    </div>,
  ];
  const L = (s: number) => pages[s * 2];
  const R = (s: number) => pages[s * 2 + 1];

  const shifted = !single && ((pos === -1 && flip !== 'next') || (pos === 0 && flip === 'prev'));
  let leftBase: React.ReactNode = null, rightBase: React.ReactNode = null, leaf: React.ReactNode = null, base: React.ReactNode = null;
  if (!single) {
    const lp = flip === 'prev' ? pos - 1 : pos;
    leftBase = lp >= 0 ? L(lp) : null;
    rightBase = flip === 'next' ? R(pos + 1) : pos === -1 ? cover : R(pos);
    if (flip === 'next') leaf = <div className="mb-leaf half-r next" onAnimationEnd={done}><div className="mb-face">{pos === -1 ? cover : R(pos)}</div><div className="mb-face back">{L(pos + 1)}</div></div>;
    if (flip === 'prev') leaf = <div className="mb-leaf half-l prev" onAnimationEnd={done}><div className="mb-face">{L(pos)}</div><div className="mb-face back">{R(pos - 1)}</div></div>;
  } else {
    base = flip === 'next' ? pages[pos + 1] : pos === -1 ? cover : pages[pos];
    if (flip === 'next') leaf = <div className="mb-leaf full next" onAnimationEnd={done}><div className="mb-face">{pos === -1 ? cover : pages[pos]}</div><div className="mb-face back" /></div>;
    if (flip === 'prev') leaf = <div className="mb-leaf full prev" onAnimationEnd={done}><div className="mb-face">{pages[pos - 1]}</div><div className="mb-face back" /></div>;
    if (flip === 'prev') base = pages[pos];
  }
  const label = pos < 0 ? 'Opening…' : single ? `Page ${pos + 1} of 6` : `Pages ${pos * 2 + 1}–${pos * 2 + 2} of 6`;

  return (
    <div className={`mb-overlay ${leaving ? 'leaving' : ''}`} role="dialog" aria-label={`${p.name} book`}>
      <button className="mb-close" onClick={close} aria-label="Close the book"><X size={18} /></button>
      <div className={`mb-book ${single ? 'single' : ''} ${shifted ? 'closed' : ''}`}>
        {single ? <div className={`mb-single ${flip === 'prev' ? 'under' : ''}`}>{base}</div> : <><div className={`mb-half l ${flip === 'next' ? 'under' : ''}`}>{leftBase}</div><div className={`mb-half r ${flip === 'prev' ? 'under' : ''}`}>{rightBase}</div></>}
        {leaf}
      </div>
      <div className="mb-nav">
        <button onClick={() => go('prev')} disabled={pos <= 0 || !!flip} aria-label="Previous page"><ChevronLeft size={22} /></button>
        <span>{label}</span>
        <button onClick={() => go('next')} disabled={pos >= last || !!flip || pos < 0} aria-label="Next page"><ChevronRight size={22} /></button>
      </div>
    </div>
  );
}
