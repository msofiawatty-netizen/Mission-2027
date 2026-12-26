import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { LEVEL_XP } from './levels';
import { safeSet } from './store';
import YearTracker from './YearRings';

type Ev = { id: string; title: string; date: string };
type Entry = { date: string; kind?: string; category?: string; amount?: number; minutes?: number; status?: string };
type Goal = { id: string; text: string; done: boolean };
type Props = {
  xp: number; level: number; levels: string[]; photoCount: number; importantEvents: Ev[];
  eventCountdown: (date: string) => string; onSaveEvent: (e: Ev) => void;
  onDeleteEvent: (id: string) => void; goToday: () => void;
};
const YEAR = 2027;
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const read = <T,>(k:string,fallback:T):T => { try { return JSON.parse(localStorage.getItem(k)||'null') ?? fallback; } catch { return fallback; } };
export default function YearView(p:Props) {
 const now=new Date(), todayKey=key(now), start=new Date(YEAR,0,1), end=new Date(YEAR+1,0,1);
 const totalDays=Math.round((end.getTime()-start.getTime())/86400000);
 const rawDay=Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime()-start.getTime())/86400000)+1;
 const before=rawDay<1, after=rawDay>totalDays, dayNo=Math.min(totalDays,Math.max(0,rawDay));
 const pct=after?100:before?0:Math.round(dayNo/totalDays*100);
 const daysToStart=Math.ceil((start.getTime()-new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime())/86400000);
 const [selected,setSelected]=useState(before?`${YEAR}-01-01`:after?`${YEAR}-12-31`:todayKey);
 const [editing,setEditing]=useState<Ev|null>(null);
 const [feelingDraft,setFeelingDraft]=useState('');
 const [feelings,setFeelings]=useState<string[]>(()=>read('mission-year-feels-2027',[]));
 const [goals,setGoals]=useState<Goal[]>(()=>read('mission-year-goals-2027',[]));
 const [goalDraft,setGoalDraft]=useState('');
 useEffect(()=>{safeSet('mission-year-goals-2027',JSON.stringify(goals));},[goals]);
 const goalsDone=goals.filter(g=>g.done).length;
 const datesRef=useRef<HTMLElement|null>(null);
 useEffect(()=>{safeSet('mission-year-feels-2027',JSON.stringify(feelings));},[feelings]);
 const showedUp=Object.keys(read<Record<string,boolean>>('mission-claim-log',{})).filter(d=>d.startsWith(String(YEAR))).length;
 const upcoming=p.importantEvents.filter(e=>e.date>=todayKey).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
 const openEditor=(ev?:Ev)=>{setEditing(ev?{...ev}:{id:crypto.randomUUID(),title:'',date:''});setTimeout(()=>datesRef.current?.scrollIntoView({behavior:'smooth',block:'center'}),30);};
 const addFeeling=()=>{const value=feelingDraft.trim();if(!value)return;setFeelings(v=>[...v,value]);setFeelingDraft('');};
 return <section className="yr">
  <header className="yr-mast">
   <div className="yr-mast-copy"><span className="wk-eyebrow">MISSION CONTROL · {YEAR}</span><h1>{YEAR}</h1><p>A year in the making.</p></div>
   <div className="yr-ring" role="img" aria-label={before?`${daysToStart} days until ${YEAR} begins`:`${pct} percent of ${YEAR} passed`}>
    <svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="52" className="yr-ring-bg"/><circle cx="65" cy="65" r="52" className="yr-ring-fg" strokeDasharray={2*Math.PI*52} strokeDashoffset={2*Math.PI*52*(1-pct/100)} transform="rotate(-90 65 65)"/></svg>
    <div><b>{before?daysToStart:pct+'%'}</b><span>{before?'DAYS TO GO':'LIVED'}</span></div>
   </div>
   <p className="yr-ring-cap">{before?<>Day one is 1 Jan {YEAR}.<br/>Plenty of time to get ready.</>:after?<>All {totalDays} days<br/>are in the books.</>:<>Day {dayNo} of {totalDays}.<br/>{totalDays-dayNo} days left.</>}</p>
   <dl className="wk-stats yr-stats"><div><dt>Total XP</dt><dd>{p.xp.toLocaleString('en-IN')}</dd></div><div><dt>Level {p.level}</dt><dd className="yr-lvl">{p.levels[p.level-1]}</dd></div><div><dt>Days showed up</dt><dd>{showedUp}<small>/{totalDays}</small></dd></div><div><dt>Vision photos</dt><dd>{p.photoCount}</dd></div></dl>
  </header>

  <section className="yr-feels">
   <div className="yr-feels-copy"><span className="wk-eyebrow">A FEW WORDS FOR THE YEAR</span><h2>How 2027 Feels</h2><p>Little words for a whole year.</p></div>
   <form className="yr-feels-form" onSubmit={e=>{e.preventDefault();addFeeling();}}>
    <input aria-label="Add a word or feeling" value={feelingDraft} onChange={e=>setFeelingDraft(e.target.value)} placeholder=""/>
    <button type="submit" disabled={!feelingDraft.trim()}>ADD</button>
   </form>
   <div className="yr-feels-words">{feelings.map((word,i)=><span key={i}>{word}<button type="button" aria-label={`Remove ${word}`} onClick={()=>setFeelings(v=>v.filter((_,j)=>j!==i))}><Trash2 size={12}/></button></span>)}</div>
  </section>

  <YearTracker selected={selected} setSelected={setSelected} events={p.importantEvents} tick={`${selected}|${feelings.length}|${p.xp}`}/>

  <section className="yr-goals">
   <div className="yr-goals-head"><div><span className="wk-eyebrow">WHAT I'M AIMING FOR</span><h2>Goals for {YEAR}</h2></div>{goals.length>0&&<span className="yr-goals-count">{goalsDone}<small>/{goals.length} done</small></span>}</div>
   {goals.length>0&&<div className="yr-goals-bar" aria-hidden="true"><i style={{width:`${goalsDone/goals.length*100}%`}}/></div>}
   <ul>{goals.map(g=><li key={g.id} className={g.done?'done':''}><button type="button" role="checkbox" aria-checked={g.done} aria-label={g.text} className="yr-goal-box" onClick={()=>setGoals(v=>v.map(x=>x.id===g.id?{...x,done:!x.done}:x))}>{g.done&&<Check size={13}/>}</button><span>{g.text}</span><button type="button" className="yr-goal-del" aria-label={`Remove ${g.text}`} onClick={()=>setGoals(v=>v.filter(x=>x.id!==g.id))}><Trash2 size={13}/></button></li>)}</ul>
   <form onSubmit={e=>{e.preventDefault();const t=goalDraft.trim();if(!t)return;setGoals(v=>[...v,{id:crypto.randomUUID(),text:t,done:false}]);setGoalDraft('');}}>
    <input aria-label="Add a goal" value={goalDraft} onChange={e=>setGoalDraft(e.target.value)} placeholder="Add a goal for the year"/><button type="submit" disabled={!goalDraft.trim()}>ADD</button>
   </form>
  </section>

  <div className="yr-lower">
   <section className="wk-dates yr-dates" ref={datesRef}>
    <div className="wk-dates-head"><div><span className="wk-dates-eyebrow">ON THE HORIZON</span><h2>Dates worth remembering</h2></div><button className="wk-plus" aria-label="Add a date" onClick={()=>openEditor()}><Plus size={16}/></button></div>
    <p className="wk-dates-sync">Shared with Important Dates on Today and the Week view.</p>
    {editing&&<form className="wk-date-form" onSubmit={e=>{e.preventDefault();if(editing.title.trim()&&editing.date){p.onSaveEvent({...editing,title:editing.title.trim()});setEditing(null);}}}>
     <label>EVENT NAME<input value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})} placeholder="Add an important date" autoFocus/></label>
     <label>DATE<input type="date" value={editing.date} onChange={e=>setEditing({...editing,date:e.target.value})}/></label>
     <div><button type="submit">SAVE</button><button type="button" onClick={()=>setEditing(null)}>CANCEL</button>{p.importantEvents.some(x=>x.id===editing.id)&&<button type="button" className="danger" onClick={()=>{p.onDeleteEvent(editing.id);setEditing(null);}}>DELETE</button>}</div>
    </form>}
    {upcoming.length?<ul className="wk-date-list">{upcoming.map(e=>{const d=new Date(e.date+'T00:00:00');return <li key={e.id}><button className="wk-date-row" onClick={()=>openEditor(e)} aria-label={`Edit ${e.title}`}><span className="wk-date-tile"><small>{d.toLocaleDateString('en-IN',{month:'short'}).toUpperCase()}</small><b>{d.getDate()}</b></span><span className="wk-date-body"><b>{e.title}</b><em>{d.toLocaleDateString('en-IN',{weekday:'long',year:'numeric'})}</em></span><i>{p.eventCountdown(e.date).replace(/^1 days/i,'1 day')}</i></button></li>;})}</ul>:!editing&&<p className="wk-dates-empty">Nothing coming up yet. Add a date when one matters.</p>}
   </section>
   <section className="yr-ladder" aria-label="Level ladder"><div className="wk-section-head"><span className="wk-eyebrow">THE LADDER · EACH LEVEL ASKS A LITTLE MORE</span><span className="wk-hint">You are on level {p.level}.</span></div><ol>{p.levels.map((n,i)=><li key={n} className={i+1<p.level?'done':i+1===p.level?'now':''}><b>{i+1}</b><span>{n}</span><small>{LEVEL_XP[i].toLocaleString('en-IN')} XP</small></li>)}</ol></section>
  </div>
  <div className="yr-note"><span>A SNAPSHOT, NOT A SCORECARD</span><p>Progress looks different in every area. Blank days are just days.</p><button onClick={p.goToday}>BACK TO TODAY →</button></div>
 </section>;
}
