import { useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { LEVEL_XP } from './levels';

type Ev = { id: string; title: string; date: string };
type Entry = { date: string; kind: string; category: string; amount: number };

type Props = {
  xp: number;
  level: number;
  levels: string[];
  photoCount: number;
  importantEvents: Ev[];
  eventCountdown: (date: string) => string;
  onSaveEvent: (e: Ev) => void;
  onDeleteEvent: (id: string) => void;
  goToday: () => void;
};

const YEAR = 2027;
const xpRate: Record<string, number> = { Study: 10, Reading: 5, 'Skill practice': 8, Movement: 5, 'Creative time': 6, Rest: 2, 'Screen time': 0, Other: 2 };
const areas = [
  { name: 'Study', color: '#A5BCD6' },
  { name: 'Reading', color: '#E3B04B' },
  { name: 'Skill practice', color: '#D9694F' },
  { name: 'Movement', color: '#9DB38A' },
  { name: 'Creative time', color: '#F5EFC6' },
  { name: 'Rest', color: '#c9a7b0' },
];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const hours = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);

export default function YearView(p: Props) {
  const now = new Date();
  const todayKey = key(now);
  const start = new Date(YEAR, 0, 1);
  const end = new Date(YEAR + 1, 0, 1);
  const totalDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  const rawDay = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - start.getTime()) / 86400000) + 1;
  const before = rawDay < 1;
  const after = rawDay > totalDays;
  const dayNo = Math.min(totalDays, Math.max(0, rawDay));
  const pct = after ? 100 : before ? 0 : Math.round((dayNo / totalDays) * 100);
  const daysToStart = Math.ceil((start.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);

  const [selected, setSelected] = useState(before ? `${YEAR}-01-01` : after ? `${YEAR}-12-31` : todayKey);
  const [editing, setEditing] = useState<Ev | null>(null);
  const datesRef = useRef<HTMLElement | null>(null);

  const claimLog = read<Record<string, boolean>>('mission-claim-log', {});
  const entries = read<Entry[]>('mission-xp-expenses-v1', []).filter(e => e.kind === 'time' && e.date.startsWith(String(YEAR)));

  const perDay = useMemo(() => {
    const m: Record<string, { showed: boolean; xp: number; cats: string[] }> = {};
    Object.keys(claimLog).filter(k => k.startsWith(String(YEAR)) && claimLog[k]).forEach(k => { m[k] = { showed: true, xp: 10, cats: [] }; });
    entries.forEach(e => {
      const d = m[e.date] || (m[e.date] = { showed: true, xp: 0, cats: [] });
      d.showed = true; d.xp += Math.floor(e.amount / 30) * (xpRate[e.category] || 2);
      if (e.category !== 'Screen time' && !d.cats.includes(e.category)) d.cats.push(e.category);
    });
    return m;
  }, [claimLog, entries]);
  const showedDays = Object.keys(perDay).length;

  const mins: Record<string, number> = {};
  entries.forEach(e => { if (e.category !== 'Screen time') mins[e.category] = (mins[e.category] || 0) + e.amount; });
  const maxMin = Math.max(0, ...areas.map(a => mins[a.name] || 0));

  const upcoming = p.importantEvents.filter(e => e.date >= todayKey).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const evByDay = new Set(p.importantEvents.map(e => e.date));
  const openEditor = (ev?: Ev) => { setEditing(ev ? { ...ev } : { id: crypto.randomUUID(), title: '', date: '' }); setTimeout(() => datesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); };

  const selDate = new Date(selected + 'T00:00:00');
  const sel = perDay[selected];
  const selEvents = p.importantEvents.filter(e => e.date === selected);
  const R = 52, C = 2 * Math.PI * R;

  return (
    <section className="yr">
      <header className="yr-mast">
        <div className="yr-mast-copy">
          <span className="wk-eyebrow">MISSION CONTROL · {YEAR}</span>
          <h1>{YEAR}</h1>
          <p>A year in the making.</p>
        </div>
        <div className="yr-ring" role="img" aria-label={before ? `${daysToStart} days until ${YEAR} begins` : `${pct} percent of ${YEAR} passed`}>
          <svg viewBox="0 0 130 130"><circle cx="65" cy="65" r={R} className="yr-ring-bg" /><circle cx="65" cy="65" r={R} className="yr-ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-90 65 65)" /></svg>
          <div><b>{before ? daysToStart : pct + '%'}</b><span>{before ? (daysToStart === 1 ? 'DAY TO GO' : 'DAYS TO GO') : 'LIVED'}</span></div>
        </div>
        <p className="yr-ring-cap">{before ? <>Day one is 1 Jan {YEAR}.<br />Plenty of time to get ready.</> : after ? <>All {totalDays} days<br />are in the books.</> : <>Day {dayNo} of {totalDays}.<br />{totalDays - dayNo} days left.</>}</p>
        <dl className="wk-stats yr-stats">
          <div><dt>Total XP</dt><dd>{p.xp.toLocaleString('en-IN')}</dd></div>
          <div><dt>Level {p.level}</dt><dd className="yr-lvl">{p.levels[p.level - 1]}</dd></div>
          <div><dt>Days showed up</dt><dd>{showedDays}<small>/{totalDays}</small></dd></div>
          <div><dt>Vision photos</dt><dd>{p.photoCount}</dd></div>
        </dl>
      </header>

      <section className="yr-cal" aria-label="Every day of the year">
        <div className="wk-section-head"><span className="wk-eyebrow">EVERY DAY OF {YEAR}</span><span className="wk-hint">Tap any day.</span></div>
        <ul className="yr-legend" aria-label="How to read the calendar"><li><i className="yr-dot on" />You showed up</li><li><i className="yr-dot ev" />A date on your calendar</li><li><i className="yr-dot today" />Today</li><li><i className="yr-dot" />Not logged, and that's fine</li></ul>
        <div className="yr-months">
          {months.map((name, m) => {
            const lead = (new Date(YEAR, m, 1).getDay() + 6) % 7;
            const n = new Date(YEAR, m + 1, 0).getDate();
            const count = Array.from({ length: n }, (_, i) => perDay[key(new Date(YEAR, m, i + 1))]).filter(Boolean).length;
            return (
              <div className="yr-month" key={name}>
                <h3>{name}<small>{count || ''}</small></h3>
                <div className="yr-grid">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <b key={'h' + i} className="yr-wd" aria-hidden="true">{d}</b>)}
                  {Array.from({ length: lead }, (_, i) => <i key={'b' + i} className="yr-blank" />)}
                  {Array.from({ length: n }, (_, i) => {
                    const k = key(new Date(YEAR, m, i + 1));
                    return <button key={k} aria-label={new Date(YEAR, m, i + 1).toDateString()} onClick={() => setSelected(k)} className={`yr-dot ${perDay[k] ? 'on' : ''} ${k === todayKey ? 'today' : ''} ${evByDay.has(k) ? 'ev' : ''} ${k === selected ? 'sel' : ''}`} />;
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="wk-day-detail yr-detail">
          <div><span className="wk-eyebrow">{selDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h3>{sel ? 'You showed up.' : selected > todayKey ? 'Still to come.' : 'A quiet day.'}</h3></div>
          <div className="wk-day-items">
            {selEvents.map(e => <button key={e.id} onClick={() => openEditor(e)}><b>{e.title}</b><span>{p.eventCountdown(e.date)}</span></button>)}
            {sel?.cats.map(c => <span key={c} className="wk-chip"><i style={{ background: areas.find(a => a.name === c)?.color || '#b9aaa0' }} />{c}</span>)}
            {sel && <span className="wk-chip">{sel.xp} XP</span>}
          </div>
        </div>
      </section>

      <div className="yr-lower">
        <section className="yr-flower">
          <span className="weekly-eyebrow">THE WHOLE PICTURE</span>
          <h2>Where your time goes.</h2>
          <p className="wk-explain">Each petal is an area of life. Dotted = full size, colour = time you have logged this year. It fills as you log time on XP &amp; Expenses.</p>
          <div className="yr-flower-body">
            <svg viewBox="0 0 260 260" role="img" aria-label="Time logged by area of life">
              <g transform="translate(130 130)">
                {areas.map((a, i) => <ellipse key={'o' + a.name} cx="0" cy="-52" rx="26" ry="56" transform={`rotate(${i * 60})`} fill="none" stroke="#4D0E12" strokeOpacity=".4" strokeDasharray="3 4" />)}
                {areas.map((a, i) => { const s = maxMin ? Math.max(.16, (mins[a.name] || 0) / maxMin) : 0; return s ? <ellipse key={a.name} cx="0" cy="-52" rx="26" ry="56" transform={`rotate(${i * 60}) scale(${s})`} fill={a.color} fillOpacity=".9" stroke="#4D0E12" strokeOpacity=".55" /> : null; })}
                <circle r="12" fill="#4D0E12" /><circle r="4" fill="#F5EFC6" />
              </g>
            </svg>
            <ul>
              {areas.map(a => <li key={a.name}><i style={{ background: a.color }} /><span>{a.name}</span><b>{mins[a.name] ? hours(mins[a.name]) : '—'}</b></li>)}
            </ul>
          </div>
        </section>

        <section className="wk-dates yr-dates" ref={datesRef}>
          <div className="wk-dates-head"><div><span className="wk-dates-eyebrow">ON THE HORIZON</span><h2>Dates worth remembering</h2></div><button className="wk-plus" aria-label="Add a date" onClick={() => openEditor()}><Plus size={16} /></button></div>
          <p className="wk-dates-sync">Shared with Important Dates on Today and the Week view.</p>
          {editing && (
            <form className="wk-date-form" onSubmit={e => { e.preventDefault(); if (editing.title.trim() && editing.date) { p.onSaveEvent({ ...editing, title: editing.title.trim() }); setEditing(null); } }}>
              <label>EVENT NAME<input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} placeholder="e.g. Board exam" autoFocus /></label>
              <label>DATE<input type="date" value={editing.date} onChange={e => setEditing({ ...editing, date: e.target.value })} /></label>
              <div><button type="submit">SAVE</button><button type="button" onClick={() => setEditing(null)}>CANCEL</button>{p.importantEvents.some(x => x.id === editing.id) && <button type="button" className="danger" onClick={() => { p.onDeleteEvent(editing.id); setEditing(null); }}>DELETE</button>}</div>
            </form>
          )}
          {upcoming.length ? <ul className="wk-date-list">{upcoming.map(e => { const d = new Date(e.date + 'T00:00:00'); return <li key={e.id}><button className="wk-date-row" onClick={() => openEditor(e)} aria-label={`Edit ${e.title}`}><span className="wk-date-tile"><small>{d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</small><b>{d.getDate()}</b></span><span className="wk-date-body"><b>{e.title}</b><em>{d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric' })}</em></span><i>{p.eventCountdown(e.date).replace(/^1 days/i, '1 day')}</i></button></li>; })}</ul> : !editing && <p className="wk-dates-empty">Nothing coming up yet. Tap + to add a date.</p>}
        </section>
      </div>

      <section className="yr-ladder" aria-label="Level ladder">
        <div className="wk-section-head"><span className="wk-eyebrow">THE LADDER · EACH LEVEL ASKS A LITTLE MORE</span><span className="wk-hint">You are on level {p.level}.</span></div>
        <ol>{p.levels.map((n, i) => <li key={n} className={i + 1 < p.level ? 'done' : i + 1 === p.level ? 'now' : ''}><b>{i + 1}</b><span>{n}</span><small>{LEVEL_XP[i].toLocaleString('en-IN')} XP</small></li>)}</ol>
      </section>

      <div className="yr-note"><span>A SNAPSHOT, NOT A SCORECARD</span><p>Progress looks different in every area. Blank days are just days.</p><button onClick={p.goToday}>BACK TO TODAY →</button></div>
    </section>
  );
}
