import {useEffect,useState} from 'react';
import {XP_PER_LEVEL,levelFor,readTotalXp} from './levels';
import {safeSet} from './store';
import {Clock3,Wallet,Plus,Trash2,BookOpen,Brain,Monitor,Coins,CalendarDays} from 'lucide-react';

type Entry={id:string;date:string;kind:'time'|'money';category:string;amount:number;note:string};
const KEY='mission-xp-expenses-v1';
const timeCategories=['Study','Reading','Skill practice','Movement','Screen time','Creative time','Rest','Other'];
const moneyCategories=['Food','Transport','Study materials','Shopping','Entertainment','Savings','Other'];
const xpRate:Record<string,number>={Study:10,Reading:5,'Skill practice':8,Movement:5,'Creative time':6,Rest:2,'Screen time':0,Other:2};
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const prettyDate=(value:string)=>new Date(value+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const mins=(n:number)=>Math.floor(n/60)+'h '+(n%60)+'m';
const readEntries=():Entry[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}};
export default function XPTracker(){
 const [entries,setEntries]=useState<Entry[]>(readEntries);
 const [xp,setXp]=useState(readTotalXp);
 useEffect(()=>{const f=(e:Event)=>setXp(Number((e as CustomEvent<number>).detail)||readTotalXp());window.addEventListener('mission-xp-update',f);return()=>window.removeEventListener('mission-xp-update',f)},[]);
 const award=(n:number)=>{if(n<=0)return;const next=readTotalXp()+n;safeSet('mission-total-xp',String(next));setXp(next);window.dispatchEvent(new CustomEvent('mission-xp-update',{detail:next}))};
 const [kind,setKind]=useState<'time'|'money'>('time');
 const [category,setCategory]=useState('Study');
 const [amount,setAmount]=useState('30');
 const [note,setNote]=useState('');
 const [date,setDate]=useState(todayKey());
 const [period,setPeriod]=useState<'today'|'week'|'month'>('today');
 const [studyGoal,setStudyGoal]=useState(()=>Number(localStorage.getItem('mission-study-goal')||360));
 const [screenLimit,setScreenLimit]=useState(()=>Number(localStorage.getItem('mission-screen-limit')||120));
 const [editingGoals,setEditingGoals]=useState(false);
 const save=(next:Entry[])=>{setEntries(next);safeSet(KEY,JSON.stringify(next))};
 const changeKind=(next:'time'|'money')=>{setKind(next);setCategory(next==='time'?'Study':'Food');setAmount(next==='time'?'30':'100')};
 const add=()=>{const value=Number(amount);if(!value||value<1)return;if(kind==='time')award(Math.floor(value/30)*(xpRate[category]||2));save([...entries,{id:crypto.randomUUID(),date,kind,category,amount:value,note:note.trim()}]);setNote('')};
 const remove=(id:string)=>save(entries.filter(e=>e.id!==id));
 const start=new Date();start.setHours(0,0,0,0);
 const rangeStart=new Date(start);if(period==='week')rangeStart.setDate(start.getDate()-6);if(period==='month')rangeStart.setDate(1);
 const inRange=(e:Entry)=>{const d=new Date(e.date+'T00:00:00');return d>=rangeStart&&d<=start};
 const visible=entries.filter(inRange);
 const today=entries.filter(e=>e.date===todayKey());
 const timeToday=today.filter(e=>e.kind==='time');
 const studyToday=timeToday.filter(e=>e.category==='Study').reduce((a,e)=>a+e.amount,0);
 const screenToday=timeToday.filter(e=>e.category==='Screen time').reduce((a,e)=>a+e.amount,0);
 const totalMinutes=timeToday.reduce((a,e)=>a+e.amount,0);
 const spent=visible.filter(e=>e.kind==='money'&&e.category!=='Savings').reduce((a,e)=>a+e.amount,0);
 const saved=visible.filter(e=>e.kind==='money'&&e.category==='Savings').reduce((a,e)=>a+e.amount,0);
 const {level,inLevel:levelXP,name:levelName}=levelFor(xp);
 const logs=visible.slice().sort((a,b)=>b.date.localeCompare(a.date));
 const dayCount=period==='today'?1:period==='week'?7:start.getDate();
 const days=Array.from({length:dayCount},(_,i)=>{const d=new Date(start);d.setDate(period==='today'?start.getDate():period==='week'?start.getDate()-6+i:i+1);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return {key,label:period==='month'?String(d.getDate()):d.toLocaleDateString('en-IN',{weekday:'short'}),value:entries.filter(e=>e.date===key&&e.kind==='time'&&e.category==='Study').reduce((a,e)=>a+e.amount,0)}});
 const maxStudy=Math.max(studyGoal,...days.map(d=>d.value),60);
 const goalPercent=Math.min(100,Math.round(studyToday/Math.max(1,studyGoal)*100));
 const screenPercent=Math.min(100,Math.round(screenToday/Math.max(1,screenLimit)*100));
 const currency=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
 return <main className="xp-page">
  <header className="xp-heading"><div><span>YOUR YEAR, IN MOTION</span><h1>XP & Expenses</h1><p>Track the time you spend, the things you do, and where your money goes.</p></div><div className="xp-level-stamp"><span>LVL</span><b>{level}</b><small>{xp.toLocaleString('en-IN')} XP</small></div></header>
  <section className="xp-level-card"><div className="xp-level-top"><div><span className="xp-kicker">CURRENT LEVEL · {level}</span><h2>{levelName}</h2></div><strong>{levelXP}<small> / {XP_PER_LEVEL} XP</small></strong></div><div className="xp-progress"><i style={{width:(levelXP/XP_PER_LEVEL*100)+'%'}}/></div><p>Earn XP by logging focused study, reading, skills, movement and creative time. Rest counts too; screen time simply doesn't generate XP.</p></section>
  <div className="xp-period"><div><span className="xp-kicker">YOUR DASHBOARD</span><h2>A closer look</h2></div><div className="xp-period-tabs">{(['today','week','month'] as const).map(p=><button key={p} className={period===p?'active':''} onClick={()=>setPeriod(p)}>{p==='today'?'Today':p==='week'?'7 days':'This month'}</button>)}</div></div>
  <section className="xp-stat-grid">
   <article className="xp-stat"><span><Clock3 size={16}/> TIME LOGGED</span><b>{mins(period==='today'?totalMinutes:visible.filter(e=>e.kind==='time').reduce((a,e)=>a+e.amount,0))}</b><small>Across your activities</small></article>
   <article className="xp-stat"><span><BookOpen size={16}/> STUDY TIME</span><b>{mins(period==='today'?studyToday:visible.filter(e=>e.kind==='time'&&e.category==='Study').reduce((a,e)=>a+e.amount,0))}</b><small>Focused learning</small></article>
   <article className="xp-stat"><span><Wallet size={16}/> SPENDING</span><b>{currency(spent)}</b><small>{period==='today'?'Today':'Selected period'}</small></article>
   <article className="xp-stat"><span><Coins size={16}/> SAVED</span><b>{currency(saved)}</b><small>Logged as savings</small></article>
  </section>
  <div className="xp-main-grid">
   <section className="xp-panel xp-log-panel"><div className="xp-panel-heading"><div><span className="xp-kicker">ADD TO YOUR RECORD</span><h2>Log something</h2></div><div className="xp-kind-tabs"><button className={kind==='time'?'active':''} onClick={()=>changeKind('time')}><Clock3 size={14}/> Time</button><button className={kind==='money'?'active':''} onClick={()=>changeKind('money')}><Wallet size={14}/> Money</button></div></div>
    <div className="xp-form-grid"><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{(kind==='time'?timeCategories:moneyCategories).map(c=><option key={c}>{c}</option>)}</select></label><label>{kind==='time'?'Duration (minutes)':'Amount (₹)'}<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="xp-note-field">Note <input value={note} onChange={e=>setNote(e.target.value)} placeholder={kind==='time'?'e.g. Algebra practice':'e.g. Notebook and pens'}/></label></div>
    <button className="xp-add-button" onClick={add}><Plus size={16}/> Add {kind==='time'?'time entry':'money entry'}</button>
   </section>
   <section className="xp-panel xp-goals-panel"><div className="xp-panel-heading"><div><span className="xp-kicker">TODAY'S PACE</span><h2>Targets, not pressure</h2></div><button className="xp-edit-goals" onClick={()=>setEditingGoals(v=>!v)}>{editingGoals?'Done':'Edit targets'}</button></div>
    {editingGoals&&<div className="xp-goal-edit"><label>Study target (minutes)<input type="number" min="30" max="900" step="30" value={studyGoal} onChange={e=>{const n=Math.max(30,Number(e.target.value));setStudyGoal(n);localStorage.setItem('mission-study-goal',String(n))}}/></label><label>Screen-time guide (minutes)<input type="number" min="15" max="600" step="15" value={screenLimit} onChange={e=>{const n=Math.max(15,Number(e.target.value));setScreenLimit(n);localStorage.setItem('mission-screen-limit',String(n))}}/></label></div>}
    <div className="xp-goal"><div><span><Brain size={15}/> Study focus</span><b>{mins(studyToday)} <small>/ {mins(studyGoal)}</small></b></div><div className="xp-goal-track"><i style={{width:goalPercent+'%'}}/></div><small>{goalPercent>=100?'Target reached. You can call it a day.':goalPercent+'% of your study target'}</small></div>
    <div className="xp-goal"><div><span><Monitor size={15}/> Screen time</span><b>{mins(screenToday)} <small>/ {mins(screenLimit)}</small></b></div><div className="xp-goal-track screen"><i style={{width:screenPercent+'%'}}/></div><small>{screenPercent>100?'Over your guide today — notice it, no guilt.':(100-screenPercent)+'% of your guide remains'}</small></div>
   </section>
  </div>
  <section className="xp-panel xp-chart-panel"><div className="xp-panel-heading"><div><span className="xp-kicker">STUDY RHYTHM</span><h2>{period==='today'?'Today':period==='week'?'The last seven days':'This month'}</h2></div><span className="xp-chart-note">Minutes of study logged</span></div><div className="xp-bars">{days.map(d=><div className="xp-bar-column" key={d.key}><div className="xp-bar-track"><i style={{height:Math.max(d.value?4:0,d.value/maxStudy*100)+'%'}}/></div><small>{d.label}</small></div>)}</div></section>
  <section className="xp-panel xp-activity-panel"><div className="xp-panel-heading"><div><span className="xp-kicker">YOUR ACTIVITY</span><h2>Recent entries</h2></div><span className="xp-chart-note">{logs.length} entries in this view</span></div>{logs.length?<div className="xp-entry-list">{logs.map(e=><article className="xp-entry" key={e.id}><div className={'xp-entry-icon '+e.kind}>{e.kind==='time'?<Clock3 size={16}/>:<Wallet size={16}/>}</div><div className="xp-entry-copy"><b>{e.category}</b><span>{e.note||prettyDate(e.date)} · {e.kind==='time'?prettyDate(e.date):'Money log'}</span></div><strong>{e.kind==='time'?mins(e.amount):currency(e.amount)}</strong><button aria-label="Delete entry" onClick={()=>remove(e.id)}><Trash2 size={15}/></button></article>)}</div>:<div className="xp-empty"><CalendarDays size={22}/><p>No entries in this period yet.</p><small>Start with one small log. You can add or remove entries anytime.</small></div>}</section>
  <footer className="xp-footnote"><span>YOUR DATA STAYS IN THIS BROWSER FOR NOW</span><span>SMALL STEPS COUNT · REST IS PART OF THE PLAN</span></footer>
 </main>
}