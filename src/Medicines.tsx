import { useState } from 'react';
import { Pill, Check, X, Plus } from 'lucide-react';
import { safeSet } from './store';
import { localDateKey, parseLocalDate, YEAR_END } from './date';

type Repeat = 'daily' | 'days' | 'until' | 'once';
// Medicines saved before repeats existed have no 'repeat' and stay daily.
type Med = { id: string; name: string; when: string; repeat?: Repeat; days?: number[]; from?: string; until?: string };
type Data = { meds: Med[]; taken: Record<string, string[]> };
const KEY = 'mission-medicines-2027';
const TIMES = ['Morning', 'Afternoon', 'Evening', 'Night'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const short = (key: string) => parseLocalDate(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const dueOn = (m: Med, date: string) =>
  m.repeat === 'once' ? m.from === date
  : m.repeat === 'until' ? date >= m.from! && date <= m.until!
  : m.repeat === 'days' ? m.days!.includes(parseLocalDate(date).getDay())
  : true;
const how = (m: Med) =>
  m.repeat === 'once' ? `Only ${short(m.from!)}`
  : m.repeat === 'until' ? `${short(m.from!)} to ${short(m.until!)}`
  : m.repeat === 'days' ? m.days!.map(d => DAYS[d]).join(', ')
  : 'Every day';
const read = (): Data => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { meds: d.meds || [], taken: d.taken || {} }; } catch { return { meds: [], taken: {} }; } };

// Shows the medicines due on the chosen date, with a fresh set of ticks for each date.
export default function Medicines({ date }: { date: string }) {
  const [data, setData] = useState<Data>(read), [name, setName] = useState(''), [when, setWhen] = useState('Morning');
  const [repeat, setRepeat] = useState<Repeat>('daily'), [days, setDays] = useState<number[]>([]), [until, setUntil] = useState(''), [showRest, setShowRest] = useState(false);
  const save = (next: Data) => { setData(next); safeSet(KEY, JSON.stringify(next)); };
  const taken = data.taken[date] || [];
  const future = date > localDateKey();
  const sorted = [...data.meds].sort((a, b) => TIMES.indexOf(a.when) - TIMES.indexOf(b.when));
  const list = sorted.filter(m => dueOn(m, date)), rest = sorted.filter(m => !dueOn(m, date));
  const ready = !!name.trim() && (repeat !== 'days' || days.length > 0) && (repeat !== 'until' || until >= date);
  const toggle = (id: string) => save({ ...data, taken: { ...data.taken, [date]: taken.includes(id) ? taken.filter(x => x !== id) : [...taken, id] } });
  const add = () => {
    if (!ready) return;
    const med: Med = { id: crypto.randomUUID(), name: name.trim(), when, repeat };
    if (repeat === 'days') med.days = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
    if (repeat === 'once' || repeat === 'until') med.from = date;
    if (repeat === 'until') med.until = until;
    save({ ...data, meds: [...data.meds, med] }); setName(''); setRepeat('daily'); setDays([]); setUntil('');
  };
  const remove = (m: Med) => { if (window.confirm(`Remove ${m.name} from your medicine list?`)) save({ ...data, meds: data.meds.filter(x => x.id !== m.id) }); };
  const done = list.filter(m => taken.includes(m.id)).length;
  return <div className="med">
    <div className="med-head"><Pill size={18} /><span>Medicines · {date === localDateKey() ? 'today' : date}</span>{list.length > 0 && <small>{done} of {list.length} taken</small>}</div>
    {list.map(m => { const on = taken.includes(m.id); return <div className={'med-row' + (on ? ' on' : '')} key={m.id}>
      <button type="button" className="med-tick" aria-pressed={on} disabled={future} onClick={() => toggle(m.id)}><i>{on && <Check size={16} />}</i><b>{m.name}<u>{how(m)}</u></b><em>{m.when}</em></button>
      <button type="button" className="med-x" aria-label={`Remove ${m.name}`} onClick={() => remove(m)}><X size={14} /></button>
    </div>; })}
    {data.meds.length > 0 && !list.length && <p className="med-none">Nothing to take on this date.</p>}
    {rest.length > 0 && <div className="med-rest">
      <button type="button" aria-expanded={showRest} onClick={() => setShowRest(v => !v)}>{showRest ? 'Hide' : 'Show'} others not due ({rest.length})</button>
      {showRest && rest.map(m => <div className="med-row" key={m.id}><span><b>{m.name}</b> · {how(m)}</span><button type="button" className="med-x" aria-label={`Remove ${m.name}`} onClick={() => remove(m)}><X size={14} /></button></div>)}
    </div>}
    <form className="med-add" onSubmit={e => { e.preventDefault(); add(); }}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Medicine name" aria-label="Medicine name" />
      <select value={when} onChange={e => setWhen(e.target.value)} aria-label="Time of day">{TIMES.map(t => <option key={t}>{t}</option>)}</select>
      <select value={repeat} onChange={e => setRepeat(e.target.value as Repeat)} aria-label="How often">
        <option value="daily">Every day</option><option value="days">Only on some weekdays</option><option value="until">For a few days</option><option value="once">Just once</option>
      </select>
      {repeat === 'days' && <div className="med-days">{[1, 2, 3, 4, 5, 6, 0].map(d => <button type="button" key={d} aria-pressed={days.includes(d)} onClick={() => setDays(v => v.includes(d) ? v.filter(x => x !== d) : [...v, d])}>{DAYS[d]}</button>)}</div>}
      {repeat === 'until' && <label className="med-until">Last day <input type="date" min={date} max={YEAR_END} value={until} onChange={e => setUntil(e.target.value)} /></label>}
      {repeat === 'once' && <p className="med-none">Shows only on {short(date)}.</p>}
      <button type="submit" disabled={!ready}><Plus size={15} /> Add</button>
    </form>
  </div>;
}
