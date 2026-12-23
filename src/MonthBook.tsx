import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus, Minus, Palette, Plus, RotateCcw, RotateCw, StickyNote, Trash2, X } from 'lucide-react';
import { safeSet } from './store';
import { Clip, CutoutTitle, PAPERS, STICKERS, Sticker, paperFor, type StickerName } from './Scrap';
import './MonthScrap.css';

export type MonthEntry = { kind: string; content: string; image?: string };
type Ev = { id: string; title: string; date: string };
type XpEntry = { date: string; kind: string; category: string; amount: number };

type Item = { id: string; type: 'sticker' | 'note'; name?: StickerName; text?: string; x: number; y: number; rot: number; s: number; tint?: number };
type Scrap = { paper?: number; items: Item[] };
const SCRAP_KEY = 'mission-month-scrap-v1';
const NOTE_TINTS = ['#f7e7a0', '#f3c9bb', '#cfdcec', '#cfdcbd'];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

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
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [scrap, setScrap] = useState<Scrap>(() => { const a = read<Record<string, Scrap>>(SCRAP_KEY, {})[p.name]; return { paper: a?.paper, items: a?.items || [] }; });
  const scrapRef = useRef(scrap);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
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

  const commit = (next: Scrap) => { scrapRef.current = next; setScrap(next); const all = read<Record<string, Scrap>>(SCRAP_KEY, {}); all[p.name] = next; safeSet(SCRAP_KEY, JSON.stringify(all)); };
  const addItem = (it: Partial<Item>) => { const id = crypto.randomUUID(); commit({ ...scrap, items: [...scrap.items, { id, type: 'sticker', x: 26 + Math.random() * 34, y: 18 + Math.random() * 38, rot: Math.round((Math.random() - 0.5) * 30), s: 1, ...it } as Item] }); setSel(id); };
  const patch = (id: string, f: (i: Item) => Item) => commit({ ...scrap, items: scrap.items.map(i => (i.id === id ? f(i) : i)) });
  const paperIdx = scrap.paper ?? p.index;
  const grab = (e: React.PointerEvent<HTMLDivElement>, it: Item) => {
    const t = e.target as HTMLElement;
    setSel(it.id);
    if (t.tagName === 'TEXTAREA' || t.closest('.sb-ctl')) return;
    const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    drag.current = { id: it.id, dx: ((e.clientX - r.left) / r.width) * 100 - it.x, dy: ((e.clientY - r.top) / r.height) * 100 - it.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveItem = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d) return;
    const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const x = clamp(((e.clientX - r.left) / r.width) * 100 - d.dx, -4, 86), y = clamp(((e.clientY - r.top) / r.height) * 100 - d.dy, -4, 84);
    const next = { ...scrapRef.current, items: scrapRef.current.items.map(i => (i.id === d.id ? { ...i, x, y } : i)) };
    scrapRef.current = next; setScrap(next);
  };
  const dropItem = () => { if (drag.current) { drag.current = null; commit(scrapRef.current); } };

  const cover = (
    <div className="mb-cover" style={{ '--c': p.colour } as React.CSSProperties}>
      <span className="mb-cover-frame" /><small>MISSION 2027</small><b>{p.name}</b><i className="mb-rule" /><small>VOLUME {mm}</small><span className="mb-star">✦</span>
    </div>
  );

  const paperCss = paperFor(p.index).css;
  const tilt = (i: number) => [-3, 2.5, -1.5, 3.5, -2.5, 1.5][i % 6];
  const pages: React.ReactNode[] = [
    /* 0: title (left) */
    <div className="mb-pg sb-page sb-title" key="p0">
      <div className="sb-paper big" style={{ background: paperCss }}>
        <i className="sb-tape a" /><i className="sb-tape b" />
        <div className="sb-card">
          <small>CHAPTER {mm} · {YEAR}</small>
          <CutoutTitle text={p.name} />
          <p className="mb-hand">{firstDay} — {lastDay}</p>
        </div>
        <span className="sb-stk s1"><Sticker name="flower" size={58} /></span>
        <span className="sb-stk s2"><Sticker name={['star', 'heart', 'sun', 'bow'][p.index % 4] as StickerName} size={50} /></span>
      </div>
      <div className="sb-ticket" aria-label="Month at a glance">
        <div><b>{info.days.size}<em>/{nDays}</em></b><span>days showed up</span></div>
        <div><b>{info.xp}</b><span>XP earned</span></div>
        <div><b>{p.entries.length}</b><span>moments</span></div>
      </div>
    </div>,
    /* 1: calendar (right) */
    <div className="mb-pg sb-page" key="p1">
      <div className="sb-calcard" style={{ transform: 'rotate(-.8deg)' }}>
        <Clip />
        <header><b>{p.name.toLowerCase()}</b><span>{YEAR}</span></header>
        <div className="sb-cal" aria-label={`${p.name} days`}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <em key={i} className="sb-cal-h">{d}</em>)}
          {Array.from({ length: lead }, (_, i) => <i key={'b' + i} />)}
          {Array.from({ length: nDays }, (_, i) => { const d = i + 1; const on = info.days.has(d); const ev = evs.some(e => Number(e.date.slice(8)) === d); return <i key={d} className={`${on ? 'on' : ''} ${ev ? 'ev' : ''}`} title={`${d} ${p.name}`}>{d}</i>; })}
        </div>
        <footer><span><i className="on" />showed up</span><span><i className="ev" />a date</span></footer>
      </div>
      <p className="sb-type"><mark>{prompt}</mark></p>
      <span className="sb-stk s3"><Sticker name="leaf" size={56} /></span>
    </div>,
    /* 2: dates + time (left) */
    <div className="mb-pg sb-page" key="p2">
      <span className="sb-label" style={{ background: 'repeating-linear-gradient(45deg,#D9694F 0 7px,#e48a72 7px 14px)' }}>ON THE CALENDAR</span>
      {evs.length ? <ul className="sb-tickets">{evs.map((e, i) => <li key={e.id} style={{ transform: `rotate(${tilt(i)}deg)` }}><b>{Number(e.date.slice(8))}</b><span>{e.title}<em>{new Date(e.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long' })}</em></span></li>)}</ul> : <p className="mb-hand mb-faint">Nothing on the calendar yet.</p>}
      <span className="sb-label" style={{ background: 'repeating-linear-gradient(45deg,#7f9ec2 0 7px,#A5BCD6 7px 14px)' }}>WHERE THE TIME WENT</span>
      {info.cats.length ? <ul className="sb-washi-bars">{info.cats.map(([c, m]) => <li key={c}><span>{c}</span><i><em style={{ width: `${(m / info.maxMin) * 100}%`, background: `repeating-linear-gradient(45deg,${catColor[c] || '#8c7b6e'} 0 6px,rgba(255,255,255,.28) 6px 12px)` }} /></i><b>{hours(m)}</b></li>)}</ul> : <p className="mb-hand mb-faint">Log time on the XP page and it will appear here.</p>}
    </div>,
    /* 3: moments (right) */
    <div className="mb-pg sb-page" key="p3">
      <span className="sb-label" style={{ background: 'repeating-linear-gradient(45deg,#9DB38A 0 7px,#b3c6a3 7px 14px)' }}>MOMENTS</span>
      <div className="sb-moments">
        {p.entries.map((e, i) => (
          <article key={i} className={`sb-polaroid k-${e.kind}`} style={{ transform: `rotate(${tilt(i)}deg)` }}>
            <i className="sb-tape pol" />
            {e.image ? <img src={e.image} alt="" /> : <div className="sb-slip">{e.kind === 'quote' ? <mark>{e.content}</mark> : <p>{e.content}</p>}</div>}
            {e.image && e.content && <p className="sb-cap">{e.content}</p>}
            <footer><span>{(kinds[e.kind] || e.kind).toLowerCase()}</span><button aria-label="Remove this moment" onClick={() => p.onRemove(i)}><X size={12} /></button></footer>
          </article>
        ))}
        {adding ? (
          <div className="sb-form">
            <select aria-label="Kind of moment" value={kind} onChange={e => setKind(e.target.value)}>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Write it in your own words…" />
            <div>
              <label className="sb-photo"><ImagePlus size={14} /> {photo ? 'Photo added' : 'Add photo'}<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (f) setPhoto(await shrink(f)); e.target.value = ''; }} /></label>
              <button className="sb-go" onClick={() => { addMoment(); setAdding(false); }} disabled={!text.trim() && !photo}>Stick it in</button>
              <button className="sb-x" onClick={() => { setAdding(false); setText(''); setPhoto(''); }}>Cancel</button>
            </div>
          </div>
        ) : (
          <button className="sb-polaroid sb-add" style={{ transform: `rotate(${tilt(p.entries.length)}deg)` }} onClick={() => setAdding(true)}><span><Plus size={26} /></span><b>add a moment</b></button>
        )}
      </div>
    </div>,
    /* 4: scrapbook page (left) */
    <div className="mb-pg sb-page sb-canvas-pg" key="p4" style={{ background: PAPERS[paperIdx % PAPERS.length].css }}>
      <div className="sb-canvas" onPointerDown={e => { if (e.target === e.currentTarget) setSel(null); }}>
        {!scrap.items.length && <p className="sb-empty">Your page.<br />Stick things here.</p>}
        {scrap.items.map(it => (
          <div key={it.id} className={`sb-item ${it.type} ${sel === it.id ? 'sel' : ''}`} style={{ left: it.x + '%', top: it.y + '%', transform: `rotate(${it.rot}deg) scale(${it.s})`, zIndex: sel === it.id ? 9 : 1 }}
            onPointerDown={e => grab(e, it)} onPointerMove={moveItem} onPointerUp={dropItem} onPointerCancel={dropItem}>
            {it.type === 'sticker' ? <Sticker name={it.name as StickerName} size={64} /> : <div className="sb-sticky" style={{ background: NOTE_TINTS[(it.tint || 0) % NOTE_TINTS.length] }}><i className="sb-tape pol" /><textarea aria-label="Sticky note" value={it.text || ''} placeholder="write…" onChange={e => patch(it.id, i => ({ ...i, text: e.target.value }))} /></div>}
          </div>
        ))}
        {scrap.items.some(i => i.id === sel) && (
          <div className="sb-ctl" onPointerDown={e => e.stopPropagation()}>
            <button aria-label="Turn left" onClick={() => patch(sel!, i => ({ ...i, rot: i.rot - 15 }))}><RotateCcw size={13} /></button>
            <button aria-label="Turn right" onClick={() => patch(sel!, i => ({ ...i, rot: i.rot + 15 }))}><RotateCw size={13} /></button>
            <button aria-label="Smaller" onClick={() => patch(sel!, i => ({ ...i, s: clamp(i.s - 0.15, 0.5, 2.4) }))}><Minus size={13} /></button>
            <button aria-label="Bigger" onClick={() => patch(sel!, i => ({ ...i, s: clamp(i.s + 0.15, 0.5, 2.4) }))}><Plus size={13} /></button>
            <button aria-label="Remove" onClick={() => { commit({ ...scrap, items: scrap.items.filter(x => x.id !== sel) }); setSel(null); }}><Trash2 size={13} /></button>
          </div>
        )}
      </div>
      <div className="sb-tray" role="toolbar" aria-label="Scrapbook tools">
        {STICKERS.map(n => <button key={n} aria-label={`Add ${n} sticker`} onClick={() => addItem({ type: 'sticker', name: n })}><Sticker name={n} size={26} /></button>)}
        <i />
        <button aria-label="Add a sticky note" title="Sticky note" onClick={() => addItem({ type: 'note', text: '', tint: scrap.items.length })}><StickyNote size={18} /></button>
        <button aria-label="Change paper" title={`Paper: ${PAPERS[paperIdx % PAPERS.length].name}`} onClick={() => commit({ ...scrap, paper: (paperIdx + 1) % PAPERS.length })}><Palette size={18} /></button>
      </div>
    </div>,
    /* 5: note (right) */
    <div className="mb-pg sb-page sb-notepg" key="p5">
      <i className="sb-tape n" />
      <small>A NOTE TO THIS MONTH</small>
      <h3 className="mb-hand-title">{prompt}</h3>
      <textarea className="mb-hand-area tall" value={note} onChange={e => saveNote(e.target.value)} placeholder="Write here. It saves as you go." />
      <span className="sb-stk s4"><Sticker name={['heart', 'sun', 'star', 'bow'][(p.index + 2) % 4] as StickerName} size={46} /></span>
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
