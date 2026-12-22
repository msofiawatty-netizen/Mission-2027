import { useEffect, useState } from 'react';
import MonthBook, { type MonthEntry } from './MonthBook';
import './MonthLibrary.css';

type Ev = { id: string; title: string; date: string };
type Props = {
  months: string[];
  entries: Record<string, MonthEntry[]>;
  events: Ev[];
  saveEntries: (next: Record<string, MonthEntry[]>) => void;
};

const monthColours = ['#7c252d', '#344e58', '#a27a42', '#526b50', '#6b4a65', '#8b5b3f', '#34485f', '#7a3d31', '#6d7551', '#4b526b', '#874d35', '#6c3542'];
const filler = ['#3c4c4b', '#76513e', '#9a7950', '#43596a', '#6b4b68', '#536b4f', '#85533e', '#3c5365', '#6e5844', '#5c3b3a'];
/* tiny deterministic "random" so the shelves never reshuffle */
const rnd = (n: number) => { const x = Math.sin(n * 91.7 + 3.3) * 10000; return x - Math.floor(x); };

type Item = { t: 'month'; m: number } | { t: 'filler'; c: string; w: number; h: number } | { t: 'obj'; k: 'plant' | 'clock' | 'frame' };
const fill = (seed: number): Item => ({ t: 'filler', c: filler[Math.floor(rnd(seed) * filler.length)], w: 16 + Math.floor(rnd(seed + 1) * 14), h: 120 + Math.floor(rnd(seed + 2) * 62) });
const shelves: Item[][] = [0, 1, 2].map(r => {
  const base = r * 40;
  const m = (i: number): Item => ({ t: 'month', m: r * 4 + i });
  const objs: ('plant' | 'clock' | 'frame')[] = ['plant', 'clock', 'frame'];
  return [fill(base + 1), fill(base + 2), m(0), fill(base + 3), m(1), fill(base + 4), fill(base + 5), { t: 'obj', k: objs[r] }, m(2), fill(base + 6), m(3), fill(base + 7), fill(base + 8)];
});

function Obj({ k }: { k: 'plant' | 'clock' | 'frame' }) {
  if (k === 'plant') return <svg className="mb-obj" viewBox="0 0 60 90" aria-hidden="true"><path d="M30 60C28 40 20 30 8 24c4 14 10 26 22 36zM30 60c2-22 12-34 24-38-2 16-10 30-24 38z" fill="#526b50" stroke="#2f3f2e" strokeWidth="1.5" /><path d="M12 62h36l-5 26H17z" fill="#a66a4e" stroke="#5a3626" strokeWidth="1.5" /></svg>;
  if (k === 'clock') return <svg className="mb-obj" viewBox="0 0 60 90" aria-hidden="true"><rect x="6" y="40" width="48" height="48" rx="4" fill="#7a5638" stroke="#3a2518" strokeWidth="1.5" /><circle cx="30" cy="64" r="17" fill="#F5EFC6" stroke="#c9a65e" strokeWidth="3" /><path d="M30 64V53M30 64l8 4" stroke="#4D0E12" strokeWidth="2.4" strokeLinecap="round" /><circle cx="30" cy="64" r="2" fill="#4D0E12" /></svg>;
  return <svg className="mb-obj" viewBox="0 0 60 90" aria-hidden="true"><path d="M14 88l8-60M46 88 38 28" stroke="#5a3a26" strokeWidth="3" strokeLinecap="round" /><rect x="8" y="12" width="44" height="40" rx="2" fill="#c9a65e" stroke="#7a5a2c" strokeWidth="2" /><rect x="13" y="17" width="34" height="30" fill="#A5BCD6" /><path d="M13 47l10-12 8 8 6-6 10 10z" fill="#526b50" /><circle cx="38" cy="26" r="4" fill="#F5EFC6" /></svg>;
}

export default function MonthBookshelf({ months, entries, events, saveEntries }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const [u, setU] = useState(1.25);
  useEffect(() => {
    const f = () => setU(window.innerWidth <= 700 ? 0.62 : Math.max(0.8, Math.min(1.25, (window.innerHeight - 330) / 738)));
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f);
  }, []);
  const name = open !== null ? months[open] : '';
  return (
    <>
      <div className="board-header"><div><h1>Month by Month</h1><p>Your year, one book at a time. Pick a month to open it.</p></div></div>
      <section className="mb-stage">
        <div className="mb-case" style={{ '--u': u } as React.CSSProperties}>
          <div className="mb-case-top"><span>✦</span><b>THE YEAR LIBRARY</b><span>✦</span></div>
          <div className="mb-case-inner">
            {shelves.map((row, r) => (
              <div className="mb-shelf" key={r}>
                <div className="mb-books">
                  {row.map((it, i) => it.t === 'month'
                    ? <button key={i} className="mb-month" style={{ '--c': monthColours[it.m] } as React.CSSProperties} onClick={() => setOpen(it.m)} aria-label={`Open ${months[it.m]}`}>
                        <span className="band" /><b>{months[it.m].toUpperCase()}</b><em>{String(it.m + 1).padStart(2, '0')}</em><span className="band" />
                        {(entries[months[it.m]] || []).length > 0 && <i className="mb-mark" aria-hidden="true" />}
                      </button>
                    : it.t === 'filler'
                      ? <span key={i} className="mb-filler" style={{ '--c': it.c, width: `calc(var(--u) * ${it.w}px)`, height: `calc(var(--u) * ${it.h}px)` } as React.CSSProperties} aria-hidden="true"><span className="band" /><span className="band" /></span>
                      : <Obj key={i} k={it.k} />)}
                </div>
                <div className="mb-plank" />
              </div>
            ))}
          </div>
        </div>
        <p className="mb-caption">A gold ribbon on a book means it already has moments inside.</p>
      </section>
      {open !== null && (
        <MonthBook key={open} index={open} name={name} colour={monthColours[open]} entries={entries[name] || []} events={events}
          onAdd={e => saveEntries({ ...entries, [name]: [...(entries[name] || []), e] })}
          onRemove={i => saveEntries({ ...entries, [name]: (entries[name] || []).filter((_, j) => j !== i) })}
          onClose={() => setOpen(null)} />
      )}
    </>
  );
}
