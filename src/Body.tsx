import { useEffect, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';

type Entry={id:string;date:string;weight?:number;height?:number};
type Quest={id:string;title:string;done?:string};
type Data={entries:Entry[];quests:Quest[]};
const KEY='mission-body-v1';
const pad=(n:number)=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const pretty=(s:string)=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const SEED=['My first pushup','My first pull-up','Hold a plank for 1 minute','Run 5 km without stopping','Touch my toes'];
const load=():Data=>{
 try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&Array.isArray(v.entries)&&Array.isArray(v.quests))return{entries:v.entries.filter((e:any)=>e&&typeof e.date==='string'),quests:v.quests.filter((q:any)=>q&&q.title)}}catch{}
 return{entries:[],quests:SEED.map(title=>({id:crypto.randomUUID(),title}))};
};

export default function Body(){
 const [d,setD]=useState<Data>(load);
 const [date,setDate]=useState(today()),[w,setW]=useState(''),[h,setH]=useState(''),[qt,setQt]=useState('');
 const [openF,setOpenF]=useState('');
 useEffect(()=>{safeSet(KEY,JSON.stringify(d))},[d]);
 useEffect(()=>{setOpenF('')},[d.entries.length,d.quests.length]);
 const sorted=[...d.entries].sort((a,b)=>a.date.localeCompare(b.date));
 const ws=sorted.filter(e=>e.weight);
 const lastW=ws[ws.length-1],firstW=ws[0];
 const lastH=[...sorted].reverse().find(e=>e.height);
 const add=()=>{const wn=Number(w),hn=Number(h);if(!(wn>0)&&!(hn>0))return;setD(v=>({...v,entries:[...v.entries,{id:crypto.randomUUID(),date,weight:wn>0?wn:undefined,height:hn>0?hn:undefined}]}));setW('');setH('')};
 const delE=(id:string)=>setD(v=>({...v,entries:v.entries.filter(e=>e.id!==id)}));
 const addQ=()=>{const t=qt.trim();if(!t)return;setD(v=>({...v,quests:[...v.quests,{id:crypto.randomUUID(),title:t}]}));setQt('')};
 const done=(q:Quest)=>{const dt=today();setD(v=>({...v,quests:v.quests.map(x=>x.id===q.id?{...x,done:dt}:x)}));awardXp(25,`bodyquest:${q.id}`,q.title,dt)};
 const undo=(id:string)=>setD(v=>({...v,quests:v.quests.map(x=>x.id===id?{...x,done:undefined}:x)}));
 const delQ=(id:string)=>setD(v=>({...v,quests:v.quests.filter(x=>x.id!==id)}));
 const pts=ws.slice(-20);
 const min=Math.min(...pts.map(p=>p.weight!)),max=Math.max(...pts.map(p=>p.weight!)),rng=Math.max(1,max-min);
 const path=pts.length>1?pts.map((p,i)=>`${i?'L':'M'}${(i/(pts.length-1))*280+10},${70-((p.weight!-min)/rng)*56}`).join(' '):'';
 const dw=lastW&&firstW&&lastW!==firstW?Math.round((lastW.weight!-firstW.weight!)*10)/10:null;
 const doneN=d.quests.filter(q=>q.done).length;
 return <div className="bd">
  <section className="bd-p">
   <div className="bd-h"><div><span className="sbk-kick">BODY</span><h2>Weight and height</h2></div><button className={"sd-plus"+(openF==="wh"?" on":"")} onClick={()=>setOpenF(openF==="wh"?"":"wh")} aria-expanded={openF==="wh"} aria-label="Add weight or height" title="Add"><Plus size={16}/></button></div>
   <div className="bd-now"><div><small>WEIGHT</small><b>{lastW?lastW.weight+' kg':'—'}</b>{dw!==null&&<em>{dw>0?'+':''}{dw} kg since {pretty(firstW!.date)}</em>}</div><div><small>HEIGHT</small><b>{lastH?lastH.height+' cm':'—'}</b></div></div>
   {path&&<svg className="bd-line" viewBox="0 0 300 80" role="img" aria-label="Weight over time"><path d={path} fill="none" stroke="#E3B04B" strokeWidth="2"/>{pts.map((p,i)=><circle key={p.id} cx={(i/(pts.length-1))*280+10} cy={70-((p.weight!-min)/rng)*56} r="3" fill="#E3B04B"/>)}</svg>}
   {openF==="wh"&&<div className="bd-add"><input autoFocus type="date" value={date} max={today()} onChange={e=>setDate(e.target.value)} aria-label="Date"/><input type="number" step="0.1" min="0" placeholder="kg" value={w} onChange={e=>setW(e.target.value)} aria-label="Weight in kg"/><input type="number" step="0.1" min="0" placeholder="cm" value={h} onChange={e=>setH(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} aria-label="Height in cm"/><button onClick={add} disabled={!(Number(w)>0)&&!(Number(h)>0)}><Plus size={14}/> ADD</button></div>}
   {sorted.length>0&&<ul className="bd-list">{[...sorted].reverse().slice(0,6).map(e=><li key={e.id}><span>{pretty(e.date)}</span><b>{e.weight?e.weight+' kg':''}</b><b>{e.height?e.height+' cm':''}</b><button onClick={()=>delE(e.id)} aria-label="Delete entry"><Trash2 size={13}/></button></li>)}</ul>}
  </section>
  <section className="bd-p">
   <div className="bd-h"><div><span className="sbk-kick">{doneN} OF {d.quests.length} DONE</span><h2>Physical quests</h2></div><button className={"sd-plus"+(openF==="pq"?" on":"")} onClick={()=>setOpenF(openF==="pq"?"":"pq")} aria-expanded={openF==="pq"} aria-label="Add a physical quest" title="Add"><Plus size={16}/></button></div>
   <ul className="bd-q">{d.quests.map(q=><li key={q.id} className={q.done?'on':''}>{q.done?<button className="bd-stamp" onClick={()=>undo(q.id)} aria-label={'Undo '+q.title} title="Tap to undo"><Check size={14}/></button>:<button className="bd-do" onClick={()=>done(q)}>DONE</button>}<span>{q.title}{q.done&&<small>{pretty(q.done)}</small>}</span><button className="bd-del" onClick={()=>delQ(q.id)} aria-label={'Delete '+q.title}><Trash2 size={13}/></button></li>)}</ul>
   {openF==="pq"&&<div className="bd-add bd-addq"><input autoFocus value={qt} onChange={e=>setQt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addQ()} placeholder="Add a quest, e.g. 10 pushups in a row" aria-label="New physical quest" maxLength={80}/><button onClick={addQ} disabled={!qt.trim()}><Plus size={14}/> ADD</button></div>}
  </section>
 </div>;
}
