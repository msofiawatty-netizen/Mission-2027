import { hideOutsideYear, inYear } from './date';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import WaxSeal from './WaxSeal';
import { safeSet } from './store';
import { readMissionActivities } from './activitySources';
import { readXpEvents } from './xp';

type Step = { id: string; text: string; done: boolean };
type Boss = { week: string; name: string; steps: Step[]; rewarded: boolean };
type Target = { id: string; label: string; goal: number; done: number };
type Ev = { id: string; title: string; date: string };
type Entry = { id:string;date:string;kind:string;category:string;amount:number };

type Props = {
  weekStart: Date;
  weekDays: Date[];
  weekNumber: number;
  importantEvents: Ev[];
  eventCountdown: (date: string) => string;
  onSaveEvent: (e: Ev) => void;
  onDeleteEvent: (id: string) => void;
  targets: Target[];
  saveTargets: (t: Target[]) => void;
  review: string;
  setReview: (v: string) => void;
  onAward: (n: number, id: string) => void;
  onSendToJournal: (text: string) => void;
  goToday: () => void;
};

const BOSS_XP = 25;

const catColor: Record<string, string> = { Study: '#A5BCD6', Reading: '#E3B04B', 'Skill practice': '#D9694F', Movement: '#9DB38A', 'Creative time': '#F5EFC6', Rest: '#c9a7b0', Other: '#b9aaa0' };
const prompts = [
  'What did this week teach you that last week didn’t?',
  'What did you handle better than you expected?',
  'What drained you, and what filled you back up?',
  'What would you tell Monday-you?',
  'What small thing are you quietly proud of?',
  'What did you keep avoiding, and what is it asking of you?',
  'What deserves more of your time next week?',
  'What surprised you this week?',
  'What would make next week feel lighter?',
  'What did you almost miss that you are glad you noticed?',
  'What did you do just for fun?',
  'Who or what made this week easier?',
];

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };

function BossArt({ defeated }: { defeated: boolean }) {
  return (
    <svg className={`wk-boss-art ${defeated ? 'is-down' : ''}`} viewBox="0 0 160 160" aria-hidden="true">
      <g>
        <path d="M38 66 26 20l34 24z" fill="#231815" />
        <path d="M122 66 134 20 100 44z" fill="#231815" />
        <path d="M30 104C30 64 52 44 80 44s50 20 50 60v36l-17-11-16 12-17-12-16 12-17-12z" fill="#F5EFC6" />
        <circle cx="48" cy="108" r="7" fill="#D9694F" opacity=".55" />
        <circle cx="112" cy="108" r="7" fill="#D9694F" opacity=".55" />
        {defeated ? (
          <g stroke="#4D0E12" strokeWidth="5" strokeLinecap="round"><path d="M54 80l16 16M70 80 54 96M90 80l16 16M106 80 90 96" /><path d="M64 120q16 -10 32 0" fill="none" /></g>
        ) : (
          <g>
            <circle cx="62" cy="90" r="9" fill="#4D0E12" /><circle cx="98" cy="90" r="9" fill="#4D0E12" />
            <circle cx="65" cy="87" r="3" fill="#F5EFC6" /><circle cx="101" cy="87" r="3" fill="#F5EFC6" />
            <path d="M48 72l24 8M112 72l-24 8" stroke="#4D0E12" strokeWidth="5" strokeLinecap="round" />
            <path d="M60 118l7-9 7 9 7-9 7 9 7-9 7 9" fill="none" stroke="#4D0E12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    </svg>
  );
}

export default function WeekView(p: Props) {
  const weekKey = key(p.weekStart);
  const todayKey = key(new Date());
  const [selected, setSelected] = useState(todayKey >= weekKey && todayKey <= key(p.weekDays[6]) ? todayKey : weekKey);
  const [boss, setBoss] = useState<Boss>(() => {
    const b = read<Boss | null>('mission-week-boss', null);
    return b && b.week === weekKey ? b : { week: weekKey, name: '', steps: [], rewarded: false };
  });
  const [bossDraft, setBossDraft] = useState('');
  const [stepDraft, setStepDraft] = useState('');
  const [openF, setOpenF] = useState('');
  const [sent, setSent] = useState(false);
  const [editing, setEditing] = useState<Ev | null>(null);
  const datesRef = useRef<HTMLElement | null>(null);
  const openEditor = (ev?: Ev, date?: string) => { setEditing(ev ? { ...ev } : { id: crypto.randomUUID(), title: '', date: date || '' }); setTimeout(() => datesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); };
  useEffect(() => { setOpenF(''); }, [boss.steps.length]);
  useEffect(() => { safeSet('mission-week-boss', JSON.stringify(boss)); }, [boss]);

  const update = (next: Boss) => {
    const all = next.steps.length > 0 && next.steps.every(s => s.done);
    if (all && !next.rewarded) { next = { ...next, rewarded: true }; p.onAward(BOSS_XP, `weekly-boss:${weekKey}`); }
    setBoss(next);
  };

  const claimLog = read<Record<string, boolean>>('mission-claim-log', {});
  const xpEvents = readXpEvents();
  const financeLogs=read<{id:string;date:string;section:string;category:string;amount:number}[]>('mission-xp-expenses-v2',[]).filter(e=>e.section==='productivity');
  const hubLogs=readMissionActivities().filter(e=>e.kind==='fitness'?e.status==='Completed'||e.status==='Recovery':e.kind==='skills'?e.status==='Completed':e.kind==='discoveries'?true:true).map(e=>({id:e.id,date:e.date,kind:'time',category:e.kind==='fitness'?'Movement':e.kind==='skills'?'Skill practice':e.kind==='languages'?'Language practice':'Reading',amount:e.minutes||0}));
  const studyLogs=read<{sessions?:{id:string;date:string;minutes:number;note:string}[]}>('mission-nerd-alert-v1',{}).sessions||[];
  const wellbeingLogs=read<{date:string;mood?:string;sleep?:string;water?:number}[]>('mission-digital-wellbeing-2027',[]);
  const entries:Entry[]=[...financeLogs.map(e=>({...e,kind:'time'})),...hubLogs,...studyLogs.map(e=>({id:e.id,date:e.date,kind:'time',category:'Study',amount:e.minutes})),...wellbeingLogs.flatMap(e=>[{id:e.date+'-mood',date:e.date,kind:'time',category:e.mood?'Mood: '+e.mood:'Wellbeing',amount:0},{id:e.date+'-sleep',date:e.date,kind:'time',category:e.sleep?'Sleep: '+e.sleep:'Wellbeing',amount:0}].filter(x=>x.category!=='Wellbeing'))];
  const perDay = useMemo(() => p.weekDays.map(d => {
    const k = key(d);
    const es = entries.filter(e => e.date === k);
    const cats = Array.from(new Set(es.map(e => e.category))).filter(c => c !== 'Screen time');
    const xp = xpEvents.filter(event => event.date === k).reduce((sum, event) => sum + event.amount, 0);
    return { k, d, claimed: !!claimLog[k], cats, xp, showed: !!claimLog[k] || es.length > 0 };
  }), [p.weekDays, claimLog, entries, xpEvents]);
  const weekXp = perDay.reduce((n, x) => n + x.xp, 0);
  const showed = perDay.filter(x => x.showed).length;
  const minsByCat: Record<string, number> = {};
  entries.filter(e => e.date >= weekKey && e.date <= key(p.weekDays[6]) && e.category !== 'Screen time').forEach(e => { minsByCat[e.category] = (minsByCat[e.category] || 0) + e.amount; });
  const topCat = Object.entries(minsByCat).sort((a, b) => b[1] - a[1])[0]?.[0];

  const total = boss.steps.length;
  const left = boss.steps.filter(s => !s.done).length;
  const defeated = total > 0 && left === 0;
  const range = `${new Date(Math.max(p.weekStart.getTime(), new Date(2027, 0, 1).getTime())).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — ${new Date(Math.min(p.weekDays[6].getTime(), new Date(2027, 11, 31).getTime())).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const prompt = prompts[p.weekNumber % prompts.length];
  const isSunday = new Date().getDay() === 0;
  const sel = perDay.find(x => x.k === selected) || perDay[0];
  const selEvents = p.importantEvents.filter(e => e.date === sel.k);
  const later = p.importantEvents.filter(e => e.date > key(p.weekDays[6])).sort((a, b) => a.date.localeCompare(b.date));
  const weekEvents = p.importantEvents.filter(e => e.date >= weekKey && e.date <= key(p.weekDays[6])).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className="wk">
      {/* Masthead */}
      <header className="wk-mast">
        <div className="wk-mast-copy">
          <span className="wk-eyebrow">FIELD NOTES · WEEKLY EDITION</span>
          <h1><span>Week</span> <em>{p.weekNumber}</em></h1>
          <p>{range}</p>
        </div>
        {showed > 0 && showed >= perDay.filter(x => inYear(x.k)).length && showed >= 7 ? <div className="wk-burst wk-burst-seal"><WaxSeal kind="seven" gold size={104} tilt={-8} label="All seven days showed up" /></div> : <div className="wk-burst" aria-hidden="true"><svg viewBox="0 0 120 120"><path d="M60 4l9 14 15-8 4 17 17 2-5 16 15 9-12 12 8 15-17 4 0 17-16-5-9 14-9-14-16 5 0-17-17-4 8-15L8 58l15-9-5-16 17-2 4-17 15 8z" /></svg><b>No.</b><strong>{p.weekNumber}</strong></div>}
        <dl className="wk-stats">
          <div><dt>XP this week</dt><dd>{weekXp}</dd></div>
          <div><dt>Days showed up</dt><dd>{showed}<small>/{perDay.filter(x => inYear(x.k)).length}</small></dd></div>
          <div><dt>Boss HP</dt><dd>{total ? `${left}/${total}` : '—'}</dd></div>
        </dl>
      </header>

      {/* Boss */}
      <section className={`wk-boss ${defeated ? 'is-defeated' : ''}`}>
        <div className="wk-boss-main">
          <div className="wk-boss-head"><span className="wk-eyebrow">BOSS OF THE WEEK</span>{boss.name && <button type="button" className={"sd-plus" + (openF === 'atk' ? ' on' : '')} onClick={() => setOpenF(openF === 'atk' ? '' : 'atk')} aria-expanded={openF === 'atk'} aria-label="Add an attack" title="Add"><Plus size={16} /></button>}</div>
          {!boss.name ? (
            <form className="wk-summon" onSubmit={e => { e.preventDefault(); if (bossDraft.trim()) { setBoss({ ...boss, name: bossDraft.trim() }); setBossDraft(''); } }}>
              <h2>Who is the boss this week?</h2>
              <p>One goal that would make this week a win. Name it, then break it into attacks.</p>
              <div><input value={bossDraft} onChange={e => setBossDraft(e.target.value)} placeholder="e.g. Finish one big task" maxLength={60} /><button type="submit">SUMMON</button></div>
            </form>
          ) : (
            <>
              <div className="wk-boss-namebar"><input className="wk-boss-name" aria-label="Boss name (click to edit)" value={boss.name} maxLength={60} onChange={e => setBoss({ ...boss, name: e.target.value })} onBlur={() => { if (!boss.name.trim()) setBoss({ ...boss, name: 'Unnamed boss' }); }} /><Pencil size={15} aria-hidden="true" /></div>
              <div className="wk-hp" role="img" aria-label={`${left} of ${total} attacks left`}>
                <span>HP</span>
                <div>{(total ? boss.steps : [{ id: 'x', text: '', done: false }]).map(s => <i key={s.id} className={s.done ? 'gone' : ''} />)}</div>
              </div>
              <ul className="wk-attacks">
                {boss.steps.map(s => (
                  <li key={s.id} className={s.done ? 'done' : ''}>
                    <input type="checkbox" aria-label={`Done: ${s.text}`} checked={s.done} onChange={() => update({ ...boss, steps: boss.steps.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} />
                    <input className="wk-attack-text" aria-label="Attack (click to edit)" value={s.text} maxLength={70} onChange={e => setBoss({ ...boss, steps: boss.steps.map(x => x.id === s.id ? { ...x, text: e.target.value } : x) })} onBlur={() => { if (!s.text.trim()) setBoss({ ...boss, steps: boss.steps.filter(x => x.id !== s.id) }); }} />
                    <button aria-label={`Remove ${s.text}`} onClick={() => setBoss({ ...boss, steps: boss.steps.filter(x => x.id !== s.id) })}><X size={13} /></button>
                  </li>
                ))}
              </ul>
              {openF === 'atk' && <form className="wk-add-attack" onSubmit={e => { e.preventDefault(); if (stepDraft.trim()) { setBoss({ ...boss, steps: [...boss.steps, { id: crypto.randomUUID(), text: stepDraft.trim(), done: false }] }); setStepDraft(''); } }}>
                <Plus size={15} /><input autoFocus value={stepDraft} onChange={e => setStepDraft(e.target.value)} placeholder="Add an attack (a small step)" maxLength={70} />
              </form>}
              <div className="wk-boss-tools"><span>Tap the name or any attack to edit it.</span><button className="wk-rename" onClick={() => setBoss({ ...boss, name: '', steps: [] })}>retire this boss</button></div>
            </>
          )}
        </div>
        <div className="wk-boss-side">
          <BossArt defeated={defeated} />
          {defeated && <div className="wk-defeated"><WaxSeal kind="crown" gold size={96} tilt={-8} label="Boss defeated" /><span>DEFEATED · +{BOSS_XP} XP</span></div>}
        </div>
      </section>

      {/* Days */}
      <section className="wk-days-wrap" aria-label="This week day by day">
        <div className="wk-section-head"><span className="wk-eyebrow">SEVEN LITTLE CHAPTERS</span><span className="wk-hint">Stamp = you showed up. Blank is fine.</span></div>
        <div className="wk-days">
          {perDay.map((x, i) => (
            <button key={x.k} className={`wk-day ${x.k === todayKey ? 'is-today' : ''} ${x.k === selected ? 'is-sel' : ''} ${x.k > todayKey ? 'is-future' : ''}`} onClick={() => setSelected(x.k)} style={{ ...hideOutsideYear(x.k), '--tilt': `${[-1.6, 1.2, -.8, 1.8, -1.2, .9, -1.8][i]}deg` } as React.CSSProperties}>
              <span className="wk-day-name">{x.d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
              <b>{x.d.getDate()}</b>
              <span className="wk-day-dots">{x.cats.slice(0, 4).map(c => <i key={c} style={{ background: catColor[c] || '#b9aaa0' }} title={c} />)}</span>
              {x.showed && <span className="wk-seal"><WaxSeal kind="leaf" size={62} tilt={[-9, 7, -5, 11, -8, 6, -12][i]} delay={i * 90} label="Showed up" /></span>}
              {x.k === todayKey && <em className="wk-today-tag">TODAY</em>}
            </button>
          ))}
        </div>
        <div className="wk-day-detail">
          <div><span className="wk-eyebrow">{sel.d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span><h3>{selEvents.length ? 'On the calendar' : sel.showed ? 'You showed up.' : 'A little breathing room.'}</h3></div>
          <div className="wk-day-items">
            {selEvents.map(e => <button key={e.id} onClick={() => openEditor(e)}><b>{e.title}</b><span>{p.eventCountdown(e.date)}</span></button>)}
            {sel.cats.map(c => <span key={c} className="wk-chip"><i style={{ background: catColor[c] || '#b9aaa0' }} />{c}</span>)}
            {!selEvents.length && !sel.cats.length && <p>{sel.showed ? `${sel.xp} XP collected.` : 'Nothing saved for this day.'}</p>}
            <button className="wk-add-date" onClick={() => openEditor(undefined, sel.k)}>+ Add a date</button>
          </div>
        </div>
        <p className="wk-recap">
          {showed === 0 ? 'A blank page is a fine start.' : `${showed} ${showed === 1 ? 'day' : 'days'} showed up`} · {weekXp} XP{topCat ? ` · most time on ${topCat}` : ''}
        </p>
      </section>

      {/* Side quests + dates */}
      <div className="weekly-lower-grid wk-lower">
        <section className="weekly-target-panel">
          <div className="weekly-panel-heading"><div><span className="weekly-eyebrow">THE SIDE QUESTS</span><h2>Weekly tally</h2><p className="wk-explain">Count how many times you did something this week. Tap + LOG PROGRESS each time; the bar fills toward your goal.</p></div><button className="weekly-add" onClick={() => { const label = window.prompt('Name this weekly target'); if (label?.trim()) p.saveTargets([...p.targets, { id: crypto.randomUUID(), label: label.trim(), goal: 3, done: 0 }]); }}>+ ADD</button></div>
          {p.targets.map(t => (
            <div className="weekly-target" key={t.id}>
              <div className="weekly-target-top"><b>{t.label}</b><span>{t.done} / {t.goal}</span></div>
              <div className="weekly-progress"><i style={{ width: `${Math.min(100, t.goal ? t.done / t.goal * 100 : 0)}%` }} /></div>
              <div className="weekly-target-actions">
                <button onClick={() => p.saveTargets(p.targets.map(x => x.id === t.id ? { ...x, done: Math.max(0, x.done - 1) } : x))}>−</button>
                <button onClick={() => p.saveTargets(p.targets.map(x => x.id === t.id ? { ...x, done: Math.min(x.goal, x.done + 1) } : x))}>+ LOG PROGRESS</button>
                <button aria-label={`Remove ${t.label}`} onClick={() => p.saveTargets(p.targets.filter(x => x.id !== t.id))}>×</button>
              </div>
            </div>
          ))}
          {!p.targets.length && <p className="weekly-empty">Add a small target to give the week a direction.</p>}
        </section>
        <section className="wk-dates" ref={datesRef}>
          <div className="wk-dates-head"><div><span className="wk-dates-eyebrow">COMING INTO VIEW</span><h2>Dates this week</h2></div><button className="wk-plus" aria-label="Add a date" onClick={() => openEditor(undefined, sel.k)}><Plus size={16} /></button></div>
          <p className="wk-dates-sync">Shared with Important Dates on Today, so add one here or there.</p>
          {editing && (
            <form className="wk-date-form" onSubmit={e => { e.preventDefault(); if (editing.title.trim() && editing.date) { p.onSaveEvent({ ...editing, title: editing.title.trim() }); setEditing(null); } }}>
              <label>EVENT NAME<input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} placeholder="e.g. Board exam" autoFocus /></label>
              <label>DATE<input type="date" min="2027-01-01" max="2027-12-31" value={editing.date} onChange={e => setEditing({ ...editing, date: e.target.value })} /></label>
              <div><button type="submit">SAVE</button><button type="button" onClick={() => setEditing(null)}>CANCEL</button>{p.importantEvents.some(x => x.id === editing.id) && <button type="button" className="danger" onClick={() => { p.onDeleteEvent(editing.id); setEditing(null); }}>DELETE</button>}</div>
            </form>
          )}
          {weekEvents.length ? <ul className="wk-date-list">{weekEvents.map(e => { const d = new Date(e.date + 'T00:00:00'); return <li key={e.id}><button className="wk-date-row" onClick={() => openEditor(e)} aria-label={`Edit ${e.title}`}><span className="wk-date-tile"><small>{d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</small><b>{d.getDate()}</b></span><span className="wk-date-body"><b>{e.title}</b><em>{d.toLocaleDateString('en-IN', { weekday: 'long' })}</em></span><i>{p.eventCountdown(e.date).replace(/^1 days/i, '1 day')}</i></button></li>; })}</ul> : !editing && <p className="wk-dates-empty">Nothing on the calendar this week. A clear week is a gift.</p>}
          {later.length > 0 && <div className="wk-later"><span>ON THE HORIZON</span>{later.slice(0, 3).map(e => <button key={e.id} onClick={() => openEditor(e)}><i>{new Date(e.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</i><b>{e.title}</b><em>{p.eventCountdown(e.date).replace(/^1 days/i, '1 day')}</em></button>)}{later.length > 3 && <small>+{later.length - 3} more on your calendar</small>}</div>}
        </section>
      </div>

      {/* Reflection */}
      <section className="wk-reflect">
        <div className="wk-reflect-q">
          <span className="wk-eyebrow">{isSunday ? 'SUNDAY EDITION · WRITE IT TONIGHT' : 'A NOTE TO FUTURE ME'}</span>
          <h2>{prompt}</h2>
        </div>
        <div className="wk-reflect-a">
          <textarea value={p.review} onChange={e => { p.setReview(e.target.value); setSent(false); }} placeholder="A win, a lesson, something you want to do differently…" />
          <div className="wk-reflect-foot">
            <span>Saved on this device as you write.</span>
            <button disabled={!p.review.trim() || sent} onClick={() => { p.onSendToJournal(`WEEK ${p.weekNumber} · ${range}\n${prompt}\n\n${p.review.trim()}`); setSent(true); }}>{sent ? 'SENT TO DEAR ME ✓' : 'SEND TO DEAR ME'}</button>
          </div>
        </div>
      </section>

      <div className="weekly-xp-strip wk-strip"><span>SIDE QUESTS DONE</span><b>{p.targets.filter(t => t.goal > 0 && t.done >= t.goal).length} / {p.targets.length}</b><button onClick={p.goToday}>BACK TO TODAY →</button></div>
    </section>
  );
}
