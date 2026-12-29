import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';

type Act={id:string;name:string;color:string};
type Log={id:string;act:string;date:string;minutes:number;effort:'Easy'|'Okay'|'Hard';steps?:number;note?:string;rest?:boolean};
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

const REST:Act={id:'rest',name:'Rest',color:'#F5EFC6'};
export default function Training(){
 const [d,setD]=useState<Data>(load);
 const [m,setM]=useState(0),[brush,setBrush]=useState<string|null>(null),[openDay,setOpenDay]=useState<string|null>(null);
 const [adding,setAdding]=useState(false),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]),[manage,setManage]=useState(false);
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{safeSet(KEY,JSON.stringify(d))},[d]);
 const tags=[...d.acts,REST];
 const tag=(id:string)=>tags.find(t=>t.id===id);
 const tagOf=(l:Log)=>l.rest?REST:d.acts.find(a=>a.id===l.act);
 const byDay=useMemo(()=>{const o:Record<string,Log[]>={};d.logs.forEach(l=>{(o[l.date]=o[l.date]||[]).push(l)});return o},[d.logs]);
 const has=(day:string,id:string)=>(byDay[day]||[]).filter(l=>id==='rest'?l.rest:l.act===id&&!l.rest);
 const addTag=()=>{const n=name.trim();if(!n)return;const id=crypto.randomUUID();setD(v=>({...v,acts:[...v.acts,{id,name:n,color}]}));setName('');setAdding(false);setBrush(id)};
 const delTag=(a:Act)=>{if(!window.confirm('Remove '+a.name+' and all its marks?'))return;setD(v=>({acts:v.acts.filter(x=>x.id!==a.id),logs:v.logs.filter(l=>l.act!==a.id)}));if(brush===a.id)setBrush(null)};
 const mark=(day:string,id:string)=>{const l:Log=id==='rest'?{id:crypto.randomUUID(),act:'',date:day,minutes:0,effort:'Okay',rest:true}:{id:crypto.randomUUID(),act:id,date:day,minutes:0,effort:'Okay'};setD(v=>({...v,logs:[l,...v.logs]}));if(id!=='rest')awardXp(15,`hub:fitness:${l.id}`,`${tag(id)?.name||'Movement'}`,day)};
 const unmark=(day:string,id:string)=>{const ids=new Set(has(day,id).map(l=>l.id));setD(v=>({...v,logs:v.logs.filter(l=>!ids.has(l.id))}))};
 const upd=(id:string,pt:Partial<Log>)=>setD(v=>({...v,logs:v.logs.map(l=>l.id===id?{...l,...pt}:l)}));
 const detailed=(l:Log)=>l.minutes>0||!!l.steps||!!l.note;
 const click=(day:string)=>{if(day>today())return;if(brush){const ex=has(day,brush);if(!ex.length)mark(day,brush);else if(!ex.some(detailed))unmark(day,brush);else setOpenDay(day)}else setOpenDay(day)};
 useEffect(()=>{if(openDay)setTimeout(()=>panel.current?.scrollIntoView({block:'nearest',behavior:'smooth'}),50)},[openDay]);
 const first=useMemo(()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth()+m,1)},[m]);
 const cells=useMemo(()=>{const lead=(first.getDay()+6)%7,n=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();const a:(string|null)[]=Array(lead).fill(null);for(let i=1;i<=n;i++)a.push(key(new Date(first.getFullYear(),first.getMonth(),i)));while(a.length%7)a.push(null);return a},[first]);
 const monthKey=key(first).slice(0,7);
 const monthLogs=d.logs.filter(l=>!l.rest&&l.date.startsWith(monthKey));
 const monthDays=new Set(monthLogs.map(l=>l.date)).size;
 const year=String(new Date().getFullYear());
 const yl=d.logs.filter(l=>!l.rest&&l.date.startsWith(year));
 const daysMoved=new Set(yl.map(l=>l.date)).size,minsYear=yl.reduce((n,l)=>n+l.minutes,0);
 const dayLogs=openDay?(byDay[openDay]||[]):[];
 return <main className="sb lg">
  <header className="sb-head"><div><p>MISSION 2027 / THE TRAINING GROUNDS</p><h1>Get Stronger</h1></div><div className="sb-count"><span><b>{daysMoved}</b>days moved</span><span><b>{minsYear}</b>minutes</span></div></header>
  <section className="lg-main tr-cal">
   <div className="tr-tags"><span className="tr-tags-l">TAGS</span>{tags.map(t=><span key={t.id} className="tr-tagwrap"><button className={'tr-tag'+(brush===t.id?' on':'')} style={{'--c':t.color} as React.CSSProperties} aria-pressed={brush===t.id} onClick={()=>setBrush(b=>b===t.id?null:t.id)}><i/>{t.name}</button>{manage&&t.id!=='rest'&&<button className="tr-tag-x" onClick={()=>delTag(t)} aria-label={'Remove '+t.name}><X size={11}/></button>}</span>)}<button className="tr-tag add" onClick={()=>setAdding(v=>!v)}><Plus size={13}/> TAG</button><button className={'tr-tag add'+(manage?' on':'')} onClick={()=>setManage(v=>!v)}>{manage?'DONE':'EDIT'}</button></div>
   <p className="tr-hint">{brush?<>Painting <b>{tag(brush)?.name}</b>: tap a date to mark it, tap again to clear. Tap the tag again to stop.</>:'Pick a tag, then tap dates to mark them. Or tap a date to open it and add details.'}</p>
   {adding&&<div className="sb-new tr-newtag"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTag()} placeholder="Tag name" aria-label="Tag name" maxLength={28}/><div className="sb-swatches">{COLORS.map(c=><button key={c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)} aria-label={'Colour '+c}/>)}</div><button className="sb-go" onClick={addTag}>ADD TAG</button></div>}
   <div className="tr-monthnav"><div><span className="sbk-kick">{monthDays} {monthDays===1?'DAY':'DAYS'} MOVED</span><h2>{first.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</h2></div><div className="tr-wk"><button onClick={()=>{setM(x=>x-1);setOpenDay(null)}} aria-label="Previous month">‹</button><button onClick={()=>{setM(0);setOpenDay(null)}} disabled={m===0}>TODAY</button><button onClick={()=>{setM(x=>Math.min(0,x+1));setOpenDay(null)}} disabled={m>=0} aria-label="Next month">›</button></div></div>
   <div className="tr-month"><div className="tr-month-h">{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(x=><span key={x}>{x}</span>)}</div><div className="tr-month-g">{cells.map((day,i)=>day?<div key={day} role="button" tabIndex={day>today()?-1:0} aria-label={pretty(day)} className={'tr-day'+(day===today()?' now':'')+(day>today()?' future':'')+(openDay===day?' sel':'')} onClick={()=>click(day)} onKeyDown={e=>(e.key==='Enter'||e.key===' ')&&(e.preventDefault(),click(day))}><b>{Number(day.slice(8))}</b><div className="tr-chips">{(byDay[day]||[]).map(l=>{const t=tagOf(l);if(!t)return null;return <span key={l.id} className="tr-chip" style={{'--c':t.color} as React.CSSProperties} onClick={e=>{e.stopPropagation();if(day<=today())setOpenDay(day)}}><em>{t.name}</em></span>})}</div></div>:<div key={'x'+i} className="tr-day blank"/>)}</div></div>
   {openDay&&<div className="tr-panel" ref={panel}><div className="tr-panel-h"><b>{new Date(openDay+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</b><button onClick={()=>setOpenDay(null)} aria-label="Close"><X size={15}/></button></div>
    <div className="tr-panel-tags">{tags.map(t=>{const on=has(openDay,t.id).length>0;return <button key={t.id} style={{'--c':t.color} as React.CSSProperties} className={'tr-tag'+(on?' on':'')} aria-pressed={on} onClick={()=>on?(has(openDay,t.id).some(detailed)&&!window.confirm('Remove '+t.name+' and its details?')?null:unmark(openDay,t.id)):mark(openDay,t.id)}><i/>{t.name}</button>})}</div>
    {dayLogs.map(l=>{const t=tagOf(l);if(!t)return null;return <div className="tr-detail" key={l.id} style={{'--c':t.color} as React.CSSProperties}><b>{t.name}</b>{l.rest?<input value={l.note||''} onChange={e=>upd(l.id,{note:e.target.value||undefined})} placeholder="Note (optional)" aria-label="Note"/>:<div className="tr-fields"><label>MIN<input type="number" min="0" max="900" value={l.minutes||''} placeholder="—" onChange={e=>upd(l.id,{minutes:Math.max(0,Number(e.target.value)||0)})}/></label><label>STEPS<input type="number" min="0" value={l.steps||''} placeholder="—" onChange={e=>upd(l.id,{steps:Number(e.target.value)||undefined})}/></label><div className="lg-levels tr-eff" role="group" aria-label="Effort">{EFFORT.map(x=><button key={x} className={l.effort===x?'on':''} aria-pressed={l.effort===x} onClick={()=>upd(l.id,{effort:x})}>{x}</button>)}</div><input className="tr-note" value={l.note||''} onChange={e=>upd(l.id,{note:e.target.value||undefined})} placeholder="Details (optional)" aria-label="Details"/></div>}</div>})}
    {!dayLogs.length&&<p className="lg-none">Tap a tag to mark this day.</p>}</div>}
  </section>
 </main>;
}
