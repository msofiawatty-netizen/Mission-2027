import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Moon } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';

type Act={id:string;name:string;color:string};
type Log={id:string;act:string;date:string;minutes:number;effort:'Easy'|'Okay'|'Hard';note?:string;rest?:boolean};
type Data={acts:Act[];logs:Log[]};
const KEY='mission-training-v1';
const COLORS=['#D9694F','#E3B04B','#9DB38A','#5F8FC4','#6E9A5B','#E58F7A','#B5452F','#8C4A5E','#F0B58A','#C6D36B','#A5BCD6','#F5EFC6'];
const EFFORT=['Easy','Okay','Hard'] as const;
const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>key(new Date());
const pretty=(s:string)=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const load=():Data=>{
 try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&Array.isArray(v.acts))return v}catch{}
 let old:any[]=[];try{old=JSON.parse(localStorage.getItem('mission-hub-fitness')||'[]')}catch{}
 if(old.length){
  const acts:Act[]=[];
  const logs:Log[]=old.map(e=>{const n=e.category||'Movement';let a=acts.find(x=>x.name===n);if(!a){a={id:crypto.randomUUID(),name:n,color:COLORS[acts.length%COLORS.length]};acts.push(a)}return{id:e.id,act:a.id,date:e.date,minutes:Number(e.minutes)||0,effort:'Okay' as const,note:[e.title,e.detail].filter(Boolean).join(' · ')||undefined}});
  return{acts,logs};
 }
 return{acts:['Walk','Yoga','Strength','Dance'].map((name,i)=>({id:crypto.randomUUID(),name,color:COLORS[[0,3,1,2][i]]})),logs:[]};
};

export default function Training(){
 const [d,setD]=useState<Data>(load);
 const [sel,setSel]=useState<string>('overview'),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]);
 const [date,setDate]=useState(today()),[mins,setMins]=useState('30'),[effort,setEffort]=useState<Log['effort']>('Okay'),[note,setNote]=useState('');
 const [restNote,setRestNote]=useState(''),[other,setOther]=useState(false),[toast,setToast]=useState<Log|null>(null),[now,setNow]=useState(Date.now());
 const [timer,setTimer]=useState<{act:string;start:number}|null>(()=>{try{return JSON.parse(localStorage.getItem('mission-training-timer')||'null')}catch{return null}});
 useEffect(()=>{safeSet('mission-training-timer',JSON.stringify(timer))},[timer]);
 useEffect(()=>{if(!timer)return;const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[timer]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(null),6000);return()=>clearTimeout(t)},[toast]);
 useEffect(()=>{safeSet(KEY,JSON.stringify(d))},[d]);
 const A=d.acts.find(a=>a.id===sel)||null;
 const act=(id:string)=>d.acts.find(a=>a.id===id);
 const addAct=()=>{const n=name.trim();if(!n)return;const id=crypto.randomUUID();setD(v=>({...v,acts:[...v.acts,{id,name:n,color}]}));setName('');setSel(id)};
 const delAct=()=>{if(!A||!window.confirm('Remove '+A.name+' and its sessions?'))return;setD(v=>({acts:v.acts.filter(a=>a.id!==A.id),logs:v.logs.filter(l=>l.act!==A.id)}));setSel('overview')};
 const commit=(a:Act,m:number,dt:string,ef:Log['effort'],nt?:string)=>{const l:Log={id:crypto.randomUUID(),act:a.id,date:dt,minutes:m,effort:ef,note:nt||undefined};setD(v=>({...v,logs:[l,...v.logs]}));awardXp(15,`hub:fitness:${l.id}`,`${a.name} · ${m} min`,dt);return l};
 const addLog=()=>{if(!A)return;const m=Number(mins);if(!(m>0))return;commit(A,m,other?date:today(),effort,note.trim());setNote('');setOther(false);setDate(today())};
 const quick=(a:Act)=>{const last=d.logs.find(l=>l.act===a.id&&!l.rest);setToast(commit(a,last?.minutes||30,today(),last?.effort||'Okay'))};
 const stopTimer=()=>{if(!timer)return;const a=act(timer.act);if(a)commit(a,Math.max(1,Math.round((Date.now()-timer.start)/60000)),key(new Date(timer.start)),effort,note.trim());setTimer(null);setNote('')};
 const undo=()=>{if(!toast)return;delLog(toast.id);setToast(null)};
 const delLog=(id:string)=>setD(v=>({...v,logs:v.logs.filter(l=>l.id!==id)}));
 const addRest=()=>{const l:Log={id:crypto.randomUUID(),act:'',date:today(),minutes:0,effort:'Easy',note:restNote.trim()||undefined,rest:true};setD(v=>({...v,logs:[l,...v.logs]}));setRestNote('')};
 
 const year=String(new Date().getFullYear());
 const moved=d.logs.filter(l=>!l.rest);
 const yMoved=moved.filter(l=>l.date.startsWith(year));
 const daysMoved=new Set(yMoved.map(l=>l.date)).size,minsYear=yMoved.reduce((n,l)=>n+l.minutes,0);
 const grid=useMemo(()=>{const end=new Date();const dow=(end.getDay()+6)%7;const start=new Date(end);start.setDate(end.getDate()-dow-77);const cells:string[]=[];for(let i=0;i<84;i++){const x=new Date(start);x.setDate(start.getDate()+i);cells.push(key(x))}return cells},[]);
 const byDay=useMemo(()=>{const m:Record<string,Log[]>={};d.logs.forEach(l=>{(m[l.date]=m[l.date]||[]).push(l)});return m},[d.logs]);
 const cell=(day:string)=>{const ls=byDay[day];if(!ls)return{};const mv=ls.find(l=>!l.rest);if(mv)return{background:act(mv.act)?.color||'#F5EFC6'};return{border:'1px solid rgba(245,239,198,.7)',background:'transparent'}};
 const row=(l:Log)=><li key={l.id} className="tr-row"><i style={{background:l.rest?'transparent':act(l.act)?.color||'#F5EFC6',border:l.rest?'1px solid rgba(245,239,198,.7)':'0'}}/><span className="tr-d">{pretty(l.date)}</span><b>{l.rest?'Rest day':(act(l.act)?.name||'Session')}</b><span className="tr-m">{l.rest?'':l.minutes+' min · '+l.effort}</span><em>{l.note||''}</em><button onClick={()=>delLog(l.id)} aria-label="Delete session"><Trash2 size={13}/></button></li>;
 const mine=A?d.logs.filter(l=>l.act===A.id):[];
 return <main className="sb lg">
  <header className="sb-head"><div><p>MISSION 2027 / THE TRAINING GROUNDS</p><h1>Get Stronger</h1></div><div className="sb-count"><span><b>{daysMoved}</b>days moved</span><span><b>{minsYear}</b>minutes</span></div></header>
  <section className="lg-shell">
   <aside className="lg-rail"><button className={'lg-rail-vault'+(sel==='overview'?' on':'')} onClick={()=>setSel('overview')}>OVERVIEW</button>{d.acts.map(a=><button key={a.id} className={'lg-rail-item'+(sel===a.id?' on':'')} style={{'--c':a.color} as React.CSSProperties} onClick={()=>setSel(a.id)}><i/><span>{a.name}</span><em>{moved.filter(l=>l.act===a.id).length||'·'}</em></button>)}<button className={'lg-rail-new'+(sel==='new'?' on':'')} onClick={()=>setSel('new')}><Plus size={13}/> NEW ACTIVITY</button></aside>
   <div className="lg-main">
   {sel==='overview'?<div>
     <span className="sbk-kick">THE LAST 12 WEEKS</span><h2>Overview</h2>
     <div className="sbk-label"><span>LOG TODAY, ONE TAP</span><i/></div><div className="tr-quick">{d.acts.map(a=><button key={a.id} style={{'--c':a.color} as React.CSSProperties} onClick={()=>quick(a)}><i/>{a.name}<small>+ {d.logs.find(l=>l.act===a.id&&!l.rest)?.minutes||30} min</small></button>)}</div>
     <div className="tr-grid" aria-label="Days you moved, last 12 weeks">{grid.map(day=><i key={day} title={day} style={cell(day)} className={day>today()?'future':''}/>)}</div>
     <div className="tr-legend">{d.acts.map(a=><span key={a.id}><i style={{background:a.color}}/>{a.name}</span>)}<span><i className="rest"/>Rest</span></div>
     <div className="lg-add"><input value={restNote} onChange={e=>setRestNote(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addRest()} placeholder="Rest day note (optional)" aria-label="Rest day note"/><button className="lg-ghost" onClick={addRest}><Moon size={14}/> LOG A REST DAY</button></div>
     <div className="sbk-label"><span>RECENT</span><i/></div>
     {d.logs.length?<ul className="tr-list">{[...d.logs].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10).map(row)}</ul>:<p className="lg-none">Nothing logged yet. Pick an activity on the left.</p>}
    </div>
   :A?<div className="lg-lang" style={{'--c':A.color} as React.CSSProperties}>
     <div className="lg-top"><div className="sbk-info"><span className="sbk-kick">ACTIVITY</span><h2>{A.name}</h2><i className="sbk-bar"/><p>{mine.length} sessions · {mine.reduce((n,l)=>n+l.minutes,0)} minutes · {new Set(mine.map(l=>l.date)).size} days</p></div><button className="sb-danger sbk-remove" onClick={delAct} aria-label="Remove activity"><Trash2 size={14}/></button></div>
     {timer&&timer.act===A.id?<div className="tr-timer on"><b>{String(Math.floor((now-timer.start)/3600000)).padStart(2,'0')}:{String(Math.floor((now-timer.start)/60000)%60).padStart(2,'0')}:{String(Math.floor((now-timer.start)/1000)%60).padStart(2,'0')}</b><button onClick={stopTimer}>STOP AND LOG</button><button className="lg-ghost" onClick={()=>setTimer(null)}>DISCARD</button></div>:<div className="tr-timer"><button onClick={()=>setTimer({act:A.id,start:Date.now()})} disabled={!!timer}>START A SESSION</button><span>{timer?'Another timer is running.':'Starts now and logs the minutes when you stop.'}</span></div>}
     <div className="lg-add tr-log"><input type="number" min="1" max="600" value={mins} onChange={e=>setMins(e.target.value)} aria-label="Minutes"/><span className="tr-unit">min</span><div className="lg-levels tr-eff" role="group" aria-label="Effort">{EFFORT.map(x=><button key={x} className={effort===x?'on':''} aria-pressed={effort===x} onClick={()=>setEffort(x)}>{x}</button>)}</div><input value={note} onChange={e=>setNote(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addLog()} placeholder="Note (optional)" aria-label="Note"/><button onClick={addLog} disabled={!(Number(mins)>0)}><Plus size={14}/> LOG IT</button><button className={'lg-ghost'+(other?' on':'')} onClick={()=>setOther(v=>!v)}>OTHER DAY</button>{other&&<input type="date" value={date} max={today()} onChange={e=>setDate(e.target.value)} aria-label="Date"/>}</div>
     <div className="sbk-label"><span>HISTORY</span><i/></div>
     {mine.length?<ul className="tr-list">{[...mine].sort((a,b)=>b.date.localeCompare(a.date)).map(row)}</ul>:<p className="lg-none">No sessions yet.</p>}
    </div>
   :<div className="lg-newpage"><span className="sbk-kick">SOMETHING NEW TO TRAIN</span><h2>New activity</h2><div className="sb-new"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addAct()} placeholder="Activity name" aria-label="Activity name" maxLength={28}/><div className="sb-swatches">{COLORS.map(c=><button key={c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)} aria-label={'Colour '+c}/>)}</div><button className="sb-go" onClick={addAct}>ADD ACTIVITY</button></div></div>}
   </div>
  </section>
 {toast&&<div className="tr-toast" role="status">Logged {act(toast.act)?.name} · {toast.minutes} min <button onClick={undo}>UNDO</button></div>}
 </main>;
}
