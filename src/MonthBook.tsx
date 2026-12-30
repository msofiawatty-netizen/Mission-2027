import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Clip, CutoutTitle, Sticker, paperFor, type StickerName } from './Scrap';
import { useYearData, LAYERS } from './YearRings';
import { readMissionActivities } from './activitySources';
import './MonthScrap.css';

export type MonthEntry = { kind: string; content: string; image?: string };
type Ev = { id: string; title: string; date: string };
type XpEntry = { date: string; kind: string; category: string; amount: number };


type Props = {
  index: number;
  name: string;
  colour: string;
  events: Ev[];
  onClose: () => void;
};

const YEAR = 2027;
const xpRate: Record<string, number> = { 'Language practice': 8, Study: 10, Reading: 5, 'Skill practice': 8, Movement: 5, 'Creative time': 6, Rest: 2, 'Screen time': 0, Other: 2 };
const catColor: Record<string, string> = { 'Language practice': '#5F8FC4', Study: '#7185a8', Reading: '#b18a4e', 'Skill practice': '#a66a4e', Movement: '#668b83', 'Creative time': '#96769c', Rest: '#b08d98', Other: '#8c7b6e' };
const prompts = ['What made this month feel like yours?', 'What do you want to remember about these weeks?', 'What did you let go of?', 'What are you proud of, however small?', 'What would you tell yourself at the start of this month?', 'What surprised you?'];

const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const hours = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);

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
    const prod = read<{ date: string; section: string; category: string; amount: number }[]>('mission-xp-expenses-v2', []).filter(e => e.section === 'productivity' && e.category !== 'Screen time').map(e => ({ date: e.date, kind: 'time', category: e.category, amount: e.amount }));
    const hub = readMissionActivities().filter(e => e.minutes && (e.kind !== 'fitness' || e.status === 'Completed')).map(e => ({ date: e.date, kind: 'time', category: e.kind === 'fitness' ? 'Movement' : e.kind === 'skills' ? 'Skill practice' : e.kind === 'languages' ? 'Language practice' : 'Reading', amount: e.minutes || 0 }));
    const study = (read<{ sessions?: { date: string; minutes: number }[] }>('mission-nerd-alert-v1', {}).sessions || []).map(s => ({ date: s.date, kind: 'time', category: 'Study', amount: s.minutes }));
    const xe: XpEntry[] = [...prod, ...hub, ...study].filter(e => e.date && e.date.startsWith(prefix));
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
  const yd = useYearData(prefix);
  const monthTotals = (id: string) => Object.entries((yd.per as any)[id].totals as Record<string, number>).filter(([d, v]) => d.startsWith(prefix) && v > 0);
  const did = LAYERS.filter(l => !['all', 'showed', 'mood', 'energy', 'stress', 'sleep', 'hydration', 'scrolling'].includes(l.id)).map(l => ({ id: l.id, label: l.label, color: l.color, days: monthTotals(l.id).length }));
  const moodColour: Record<string, string> = { Great: '#E3B04B', Good: '#9DB38A', Okay: '#A5BCD6', Low: '#D9694F', Difficult: '#8C4A5E' };
  const feel = useMemo(() => {
    const recs = read<{ date: string; mood?: string; sleep?: string; water?: number }[]>('mission-digital-wellbeing-2027', []).filter(r => r.date.startsWith(prefix));
    const tally: Record<string, number> = {};
    recs.forEach(r => { if (r.mood) tally[r.mood] = (tally[r.mood] || 0) + 1; });
    const moods = Object.keys(moodColour).filter(m => tally[m]).map(m => [m, tally[m]] as [string, number]);
    return { count: recs.length, moods, maxMood: Math.max(1, ...moods.map(m => m[1])), rested: recs.filter(r => r.sleep === 'Rested').length, water: recs.reduce((a, r) => a + (r.water || 0), 0) };
  }, [prefix]);
  const nums = useMemo(() => {
    const days = read<Record<string, { text?: string; pieces?: unknown[]; strokes?: unknown[]; reflect?: { a?: string } }>>('mission-journal-days-v1', {});
    const mine = Object.entries(days).filter(([d]) => d.startsWith(prefix));
    const journal = mine.filter(([, v]) => v.text?.trim() || v.pieces?.length || v.strokes?.length).length;
    const reflect = mine.filter(([, v]) => v.reflect?.a?.trim()).length;
    const study = monthTotals('study').reduce((a, [, v]) => a + v, 0);
    const counts: Record<string, number> = {};
    LAYERS.filter(l => l.id !== 'all').forEach(l => monthTotals(l.id).forEach(([d]) => { counts[d] = (counts[d] || 0) + 1; }));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    return { journal, reflect, study: study ? hours(study) : '0m', busiest: top ? new Date(top[0] + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—' };
  }, [prefix, yd]);
  const firstDay = new Date(YEAR, p.index, 1).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const lastDay = new Date(YEAR, p.index, nDays).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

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
        <div><b>{nums.journal}</b><span>journal pages</span></div>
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
    /* 3: how it felt (right) */
    <div className="mb-pg sb-page" key="p3">
      <span className="sb-label" style={{ background: 'repeating-linear-gradient(45deg,#9DB38A 0 7px,#b3c6a3 7px 14px)' }}>HOW IT FELT</span>
      {feel.count ? <>
        <ul className="sb-washi-bars">{feel.moods.map(([m, n]) => <li key={m}><span>{m}</span><i><em style={{ width: `${(n / feel.maxMood) * 100}%`, background: `repeating-linear-gradient(45deg,${moodColour[m] || '#8c7b6e'} 0 6px,rgba(255,255,255,.28) 6px 12px)` }} /></i><b>{n} {n === 1 ? 'day' : 'days'}</b></li>)}</ul>
        <ul className="sb-facts">
          <li><b>{feel.count}</b><span>check-ins</span></li>
          <li><b>{feel.rested}</b><span>rested mornings</span></li>
          <li><b>{feel.water}</b><span>glasses of water</span></li>
        </ul>
      </> : <p className="mb-hand mb-faint">Check in on Digital Wellbeing and the month's moods will appear here.</p>}
    </div>,
    /* 4: what you did (left) */
    <div className="mb-pg sb-page" key="p4">
      <span className="sb-label" style={{ background: 'repeating-linear-gradient(45deg,#D9694F 0 7px,#e48a72 7px 14px)' }}>DAYS IT HAPPENED</span>
      <ul className="sb-washi-bars">{did.map(r => <li key={r.id}><span>{r.label}</span><i><em style={{ width: `${(r.days / nDays) * 100}%`, background: `repeating-linear-gradient(45deg,${r.color} 0 6px,rgba(255,255,255,.28) 6px 12px)` }} /></i><b>{r.days} {r.days === 1 ? 'day' : 'days'}</b></li>)}</ul>
      {!did.some(r => r.days) && <p className="mb-hand mb-faint">As you log on the other pages, this fills in by itself.</p>}
    </div>,
    /* 5: the month in numbers (right) */
    <div className="mb-pg sb-page sb-notepg" key="p5">
      <i className="sb-tape n" />
      <small>THE MONTH IN NUMBERS</small>
      <ul className="sb-facts big">
        <li><b>{nums.journal}</b><span>journal pages</span></li>
        <li><b>{nums.reflect}</b><span>reflections answered</span></li>
        <li><b>{nums.study}</b><span>studied</span></li>
        <li><b>{nums.busiest}</b><span>busiest day</span></li>
      </ul>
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
