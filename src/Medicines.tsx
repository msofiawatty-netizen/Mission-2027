import { useState } from 'react';
import { Pill, Check, X, Plus } from 'lucide-react';
import { safeSet } from './store';
import { localDateKey } from './date';

type Med = { id: string; name: string; when: string };
type Data = { meds: Med[]; taken: Record<string, string[]> };
const KEY = 'mission-medicines-2027';
const TIMES = ['Morning', 'Afternoon', 'Evening', 'Night'];
const read = (): Data => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { meds: d.meds || [], taken: d.taken || {} }; } catch { return { meds: [], taken: {} }; } };

// The same medicine list every day, with a fresh set of ticks for each date.
export default function Medicines({ date }: { date: string }) {
  const [data, setData] = useState<Data>(read), [name, setName] = useState(''), [when, setWhen] = useState('Morning');
  const save = (next: Data) => { setData(next); safeSet(KEY, JSON.stringify(next)); };
  const taken = data.taken[date] || [];
  const future = date > localDateKey();
  const list = [...data.meds].sort((a, b) => TIMES.indexOf(a.when) - TIMES.indexOf(b.when));
  const toggle = (id: string) => save({ ...data, taken: { ...data.taken, [date]: taken.includes(id) ? taken.filter(x => x !== id) : [...taken, id] } });
  const add = () => { if (!name.trim()) return; save({ ...data, meds: [...data.meds, { id: crypto.randomUUID(), name: name.trim(), when }] }); setName(''); };
  const remove = (m: Med) => { if (window.confirm(`Remove ${m.name} from your daily list?`)) save({ ...data, meds: data.meds.filter(x => x.id !== m.id) }); };
  const done = list.filter(m => taken.includes(m.id)).length;
  return <div className="med">
    <div className="med-head"><Pill size={18} /><span>Medicines · {date === localDateKey() ? 'today' : date}</span>{list.length > 0 && <small>{done} of {list.length} taken</small>}</div>
    {list.map(m => { const on = taken.includes(m.id); return <div className={'med-row' + (on ? ' on' : '')} key={m.id}>
      <button type="button" className="med-tick" aria-pressed={on} disabled={future} onClick={() => toggle(m.id)}><i>{on && <Check size={16} />}</i><b>{m.name}</b><em>{m.when}</em></button>
      <button type="button" className="med-x" aria-label={`Remove ${m.name}`} onClick={() => remove(m)}><X size={14} /></button>
    </div>; })}
    <form className="med-add" onSubmit={e => { e.preventDefault(); add(); }}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Medicine name" aria-label="Medicine name" />
      <select value={when} onChange={e => setWhen(e.target.value)} aria-label="Time of day">{TIMES.map(t => <option key={t}>{t}</option>)}</select>
      <button type="submit" disabled={!name.trim()}><Plus size={15} /> Add</button>
    </form>
  </div>;
}
