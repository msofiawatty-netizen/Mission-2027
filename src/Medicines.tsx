import { useState } from 'react';
import { Pill, Check, Plus, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import { safeSet } from './store';
import { localDateKey, parseLocalDate } from './date';

// 'week' repeats on the chosen weekdays (all seven = daily); 'dates' is only the dates tapped on the calendar.
type Med = { id: string; name: string; time: string; mode: 'week' | 'dates'; days: number[]; dates: string[] };
type Data = { meds: Med[]; taken: Record<string, string[]> };
const KEY = 'mission-medicines-2027';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const ALL = [...ORDER];
const OLD_TIMES: Record<string, string> = { Morning: '08:00', Afternoon: '13:00', Evening: '18:00', Night: '21:00' };
const short = (key: string) => parseLocalDate(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

// Medicines saved in the earlier layout are converted as they are read.
const upgrade = (m: any): Med => {
  if (m.mode) return m;
  const base = { id: m.id, name: m.name, time: OLD_TIMES[m.when] || '08:00' };
  if (m.repeat === 'once') return { ...base, mode: 'dates', days: ALL, dates: [m.from] };
  if (m.repeat === 'until') {
    const dates: string[] = [];
    for (const d = parseLocalDate(m.from); localDateKey(d) <= m.until; d.setDate(d.getDate() + 1)) dates.push(localDateKey(d));
    return { ...base, mode: 'dates', days: ALL, dates };
  }
  return { ...base, mode: 'week', days: m.days || ALL, dates: [] };
};
const read = (): Data => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { meds: (d.meds || []).map(upgrade), taken: d.taken || {} }; } catch { return { meds: [], taken: {} }; } };
const dueOn = (m: Med, date: string) => m.mode === 'dates' ? m.dates.includes(date) : m.days.includes(parseLocalDate(date).getDay());
const how = (m: Med) => {
  if (m.mode === 'dates') return m.dates.length === 1 ? `Once, ${short(m.dates[0])}` : m.dates.length <= 4 ? m.dates.map(short).join(', ') : `${m.dates.length} chosen dates`;
  if (m.days.length === 7) return 'Daily';
  return ORDER.filter(d => m.days.includes(d)).map(d => DAYS[d]).join(' ');
};

export default function Medicines({ date }: { date: string }) {
  const [data, setData] = useState<Data>(read), [edit, setEdit] = useState<Med | null>(null), [month, setMonth] = useState(0), [showRest, setShowRest] = useState(false);
  const save = (next: Data) => { setData(next); safeSet(KEY, JSON.stringify(next)); };
  const taken = data.taken[date] || [];
  const future = date > localDateKey();
  const sorted = [...data.meds].sort((a, b) => a.time.localeCompare(b.time));
  const list = sorted.filter(m => dueOn(m, date)), rest = sorted.filter(m => !dueOn(m, date));
  const done = list.filter(m => taken.includes(m.id)).length;
  const toggle = (id: string) => save({ ...data, taken: { ...data.taken, [date]: taken.includes(id) ? taken.filter(x => x !== id) : [...taken, id] } });
  const open = (m?: Med) => { setMonth(Number((m?.dates[0] || date).slice(5, 7)) - 1); setEdit(m ? { ...m } : { id: crypto.randomUUID(), name: '', time: '08:00', mode: 'week', days: ALL, dates: [] }); };
  const ready = !!edit && !!edit.name.trim() && !!edit.time && (edit.mode === 'week' ? edit.days.length > 0 : edit.dates.length > 0);
  const commit = () => {
    if (!edit || !ready) return;
    const med = { ...edit, name: edit.name.trim(), dates: [...edit.dates].sort() };
    save({ ...data, meds: data.meds.some(m => m.id === med.id) ? data.meds.map(m => m.id === med.id ? med : m) : [...data.meds, med] });
    setEdit(null);
  };
  const remove = () => { if (edit && window.confirm(`Remove ${edit.name} from your medicine list?`)) { save({ ...data, meds: data.meds.filter(m => m.id !== edit.id) }); setEdit(null); } };

  const card = (m: Med, due: boolean) => { const on = due && taken.includes(m.id); return <div className={'med-card' + (on ? ' on' : '') + (due ? '' : ' off')} key={m.id}>
    <button type="button" className="med-body" onClick={() => open(m)} aria-label={`Edit ${m.name}`}>
      <strong>{clock(m.time)}</strong><b>{m.name}</b><small>{how(m)}</small><Pencil size={13} />
    </button>
    {due && <button type="button" className="med-tick" aria-pressed={on} aria-label={`${m.name} taken`} disabled={future} onClick={() => toggle(m.id)}><i>{on && <Check size={18} />}</i><small>{on ? 'Taken' : 'Take'}</small></button>}
  </div>; };

  const first = new Date(2027, month, 1), blanks = (first.getDay() + 6) % 7, count = new Date(2027, month + 1, 0).getDate();
  return <div className="med">
    <div className="med-head"><Pill size={18} /><span>Medicines · {date === localDateKey() ? 'today' : short(date)}</span>{list.length > 0 && <small>{done} of {list.length} taken</small>}</div>
    {list.map(m => card(m, true))}
    {data.meds.length > 0 && !list.length && <p className="med-none">Nothing to take on this date.</p>}
    {rest.length > 0 && <button type="button" className="med-link" aria-expanded={showRest} onClick={() => setShowRest(v => !v)}>{showRest ? 'Hide' : 'Show'} others not due ({rest.length})</button>}
    {showRest && rest.map(m => card(m, false))}
    {!edit && <button type="button" className="med-new" onClick={() => open()}><Plus size={16} /> Add medicine</button>}
    {edit && <form className="med-sheet" onSubmit={e => { e.preventDefault(); commit(); }}>
      <input type="time" className="med-time" aria-label="Time" value={edit.time} onChange={e => setEdit({ ...edit, time: e.target.value })} />
      <input className="med-name" placeholder="Medicine name" aria-label="Medicine name" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} />
      <div className="med-modes">
        <button type="button" aria-pressed={edit.mode === 'week'} onClick={() => setEdit({ ...edit, mode: 'week' })}>Repeat weekly</button>
        <button type="button" aria-pressed={edit.mode === 'dates'} onClick={() => setEdit({ ...edit, mode: 'dates' })}>Pick dates</button>
      </div>
      {edit.mode === 'week' ? <>
        <div className="med-days">{ORDER.map(d => <button type="button" key={d} aria-label={DAYS[d]} aria-pressed={edit.days.includes(d)} onClick={() => setEdit({ ...edit, days: edit.days.includes(d) ? edit.days.filter(x => x !== d) : [...edit.days, d] })}>{DAYS[d][0]}</button>)}</div>
        <p className="med-none">{edit.days.length === 7 ? 'Every day. Tap a day to leave it out.' : edit.days.length ? how(edit) : 'Tap at least one day.'}</p>
      </> : <>
        <div className="med-cal-head">
          <button type="button" aria-label="Previous month" disabled={month === 0} onClick={() => setMonth(month - 1)}><ChevronLeft size={16} /></button>
          <b>{first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b>
          <button type="button" aria-label="Next month" disabled={month === 11} onClick={() => setMonth(month + 1)}><ChevronRight size={16} /></button>
        </div>
        <div className="med-cal">
          {ORDER.map(d => <span key={d}>{DAYS[d][0]}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={'b' + i} />)}
          {Array.from({ length: count }, (_, i) => { const key = localDateKey(new Date(2027, month, i + 1)), on = edit.dates.includes(key); return <button type="button" key={key} aria-label={short(key)} aria-pressed={on} onClick={() => setEdit({ ...edit, dates: on ? edit.dates.filter(x => x !== key) : [...edit.dates, key] })}>{i + 1}</button>; })}
        </div>
        <p className="med-none">{edit.dates.length ? `${edit.dates.length} date${edit.dates.length > 1 ? 's' : ''} chosen. One date means once.` : 'Tap the dates you will take it.'}</p>
      </>}
      <div className="med-actions">
        {data.meds.some(m => m.id === edit.id) && <button type="button" className="med-link" onClick={remove}>Remove</button>}
        <button type="button" onClick={() => setEdit(null)}>Cancel</button>
        <button type="submit" className="med-save" disabled={!ready}>Save</button>
      </div>
    </form>}
  </div>;
}
