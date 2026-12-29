import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';

type Act={id:string;name:string;color:string};
type Log={id:string;act:string;date:string;minutes:number;effort:'Easy'|'Okay'|'Hard';steps?:number;note?:string;rest?:boolean};
type Data={acts:Act[];logs:Log[];notes?:Record<string,string>};
const KEY='mission-training-v1';
const COLORS=['#D9694F','#E3B04B','#9DB38A','#5F8FC4','#6E9A5B','#E58F7A','#B5452F','#8C4A5E','#F0B58A','#C6D36B','#A5BCD6','#F5EFC6'];
const EFFORT=['Easy','Okay','Hard'] as const;
const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>key(new Date());
const pretty=(s:string)=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const clean=(v:any):Data=>{const acts:Act[]=(Array.isArray(v?.acts)?v.acts:[]).filter((a:any)=>a&&a.id&&a.name).map((a:any)=>({id:String(a.id),name:String(a.name),color:a.color||COLORS[0]}));const logs:Log[]=(Array.isArray(v?.logs)?v.logs:[]).filter((l:any)=>l&&typeof l.date==='string'&&/^\d{4}-\d{2}-\d{2}/.test(l.date)).map((l:any)=>({id:String(l.id||crypto.randomUUID()),act:String(l.act||''),date:l.date.slice(0,10),minutes:Number(l.minutes)||0,effort:EFFORT.includes(l.effort)?l.effort:'Okay',steps:Number(l.steps)||undefined,note:l.note||undefined,rest:!!l.rest}));return{acts,logs,notes:v?.notes&&typeof v.notes==='object'?v.notes:{}}};
const load=():Data=>{const r=load0();return clean(r)};
const load0=():Data=>{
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
const MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const THEME:[string,string][]=[['#F5EFC6','#5F8FC4'],['#4D0E12','#E58F7A'],['#6E9A5B','#F5EFC6'],['#B5452F','#231815'],['#E3B04B','#2E4A78'],['#D9694F','#F5EFC6'],['#F5EFC6','#4A2E27'],['#8C4A5E','#231815'],['#2E4A78','#F5EFC6'],['#4A2E27','#D9694F'],['#5F8FC4','#F5EFC6'],['#231815','#D9694F']];
const stripes=(cs:string[])=>cs.length<2?cs[0]:'linear-gradient(135deg,'+cs.map((c,i)=>`${c} ${(i/cs.length*100).toFixed(1)}% ${((i+1)/cs.length*100).toFixed(1)}%`).join(',')+')';
export default function Training(){
 const [d,setD]=useState<Data>(load);
 const now=new Date();
 const [yr,setYr]=useState(now.getFullYear()),[mo,setMo]=useState<number|null>(now.getMonth());
 const [brush,setBrush]=useState<string|null>(null),[openDay,setOpenDay]=useState<string|null>(null);
 const [adding,setAdding]=useState(false),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]),[manage,setManage]=useState(false);
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{safeSet(KEY,JSON.stringify(d))},[d]);
 const tags=[...d.acts,REST];
 const tag=(id:string)=>tags.find(t=>t.id===id);
 const tagOf=(l:Log)=>l.rest?REST:d.acts.find(a=>a.id===l.act);
 const byDay=useMemo(()=>{const o:Record<string,Log[]>={};d.logs.forEach(l=>{(o[l.date]=o[l.date]||[]).push(l)});return o},[d.logs]);
 const has=(day:string,id:string)=>(byDay[day]||[]).filter(l=>id==='rest'?l.rest:l.act===id&&!l.rest);
 const addTag=()=>{const n=name.trim();if(!n)return;const id=crypto.randomUUID();setD(v=>({...v,acts:[...v.acts,{id,name:n,color}]}));setName('');setAdding(false);setBrush(id)};
 const delTag=(a:Act)=>{if(!window.confirm('Remove '+a.name+' and all its marks?'))return;setD(v=>({...v,acts:v.acts.filter(x=>x.id!==a.id),logs:v.logs.filter(l=>l.act!==a.id)}));if(brush===a.id)setBrush(null)};
 const mark=(day:string,id:string)=>{const l:Log=id==='rest'?{id:crypto.randomUUID(),act:'',date:day,minutes:0,effort:'Okay',rest:true}:{id:crypto.randomUUID(),act:id,date:day,minutes:0,effort:'Okay'};setD(v=>({...v,logs:[l,...v.logs]}));if(id!=='rest')awardXp(15,`hub:fitness:${l.id}`,`${tag(id)?.name||'Movement'}`,day)};
 const unmark=(day:string,id:string)=>{const ids=new Set(has(day,id).map(l=>l.id));setD(v=>({...v,logs:v.logs.filter(l=>!ids.has(l.id))}))};
 const upd=(id:string,pt:Partial<Log>)=>setD(v=>({...v,logs:v.logs.map(l=>l.id===id?{...l,...pt}:l)}));
 const setNote=(k:string,t:string)=>setD(v=>({...v,notes:{...(v.notes||{}),[k]:t}}));
 const detailed=(l:Log)=>l.minutes>0||!!l.steps||!!l.note;
 const openMonth=(m:number,day?:string)=>{setMo(m);setOpenDay(day||null)};
 const click=(day:string,m:number)=>{if(day>today())return;if(brush){const ex=has(day,brush);if(!ex.length)mark(day,brush);else if(!ex.some(detailed))unmark(day,brush);else openMonth(m,day)}else openMonth(m,day)};
 useEffect(()=>{if(openDay)setTimeout(()=>panel.current?.scrollIntoView({block:'nearest',behavior:'smooth'}),50)},[openDay]);
 const cellsOf=(y:number,m:number)=>{const f=new Date(y,m,1),lead=f.getDay(),n=new Date(y,m+1,0).getDate();const a:(string|null)[]=Array(lead).fill(null);for(let i=1;i<=n;i++)a.push(key(new Date(y,m,i)));while(a.length%7)a.push(null);return a};
 const step=(dv:number)=>{setOpenDay(null);if(mo===null){setYr(y=>y+dv);return}const n=mo+dv;if(n<0){setMo(11);setYr(y=>y-1)}else if(n>11){setMo(0);setYr(y=>y+1)}else setMo(n)};
 useEffect(()=>{const k=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)});
 const sx=useRef(0);
 const ys=String(yr);
 const yl=d.logs.filter(l=>!l.rest&&l.date.startsWith(String(now.getFullYear())));
 const daysMoved=new Set(yl.map(l=>l.date)).size,minsYear=yl.reduce((n,l)=>n+l.minutes,0);
 const Card=({m,big}:{m:number;big?:boolean})=>{
  const [bg,fg]=THEME[m],mk=ys+'-'+String(m+1).padStart(2,'0');
  const moved=new Set(d.logs.filter(l=>!l.rest&&l.date.startsWith(mk)).map(l=>l.date)).size;
  return <article className={'tc'+(big?' big':'')} style={{'--bg':bg,'--fg':fg} as React.CSSProperties}>
   <header onClick={big?undefined:()=>openMonth(m)} role={big?undefined:'button'} tabIndex={big?undefined:0} aria-label={big?undefined:'Open '+MONTHS[m]} onKeyDown={big?undefined:e=>(e.key==='Enter'||e.key===' ')&&openMonth(m)}><h3>{MONTHS[m]}</h3><span className="tc-y">{yr}</span>{big&&moved>0&&<em className="tc-n">{moved} {moved===1?'day':'days'}</em>}</header>
   <div className="tc-wd">{['S','M','T','W','T','F','S'].map((x,i)=><span key={i}>{x}</span>)}</div>
   <div className="tc-g">{cellsOf(yr,m).map((day,i)=>{if(!day)return <i key={'x'+i} className="tc-b"/>;const ls=byDay[day]||[];const cols=[...new Set(ls.map(l=>tagOf(l)?.color).filter(Boolean) as string[])];const mini=!big&&cols.length>0;return <div key={day} role="button" tabIndex={day>today()?-1:0} aria-label={pretty(day)} className={'tc-d'+(day===today()?' now':'')+(day>today()?' future':'')+(openDay===day?' sel':'')+(mini?' mk':'')} style={mini?{background:stripes(cols)}:undefined} onClick={()=>click(day,m)} onKeyDown={e=>(e.key==='Enter'||e.key===' ')&&(e.preventDefault(),click(day,m))}><b>{day.slice(8)}</b>{big&&<div className="tr-chips">{ls.map(l=>{const t=tagOf(l);return t?<span key={l.id} className="tr-chip" style={{'--c':t.color} as React.CSSProperties} onClick={e=>{e.stopPropagation();if(day<=today())setOpenDay(day)}}><em>{t.name}</em></span>:null})}</div>}</div>})}</div>
   <div className="tc-notes"><span>NOTES</span>{big?<textarea value={d.notes?.[mk]||''} onChange={e=>setNote(mk,e.target.value)} placeholder="Month notes" aria-label="Month notes" rows={2}/>:<p onClick={()=>openMonth(m)}>{d.notes?.[mk]||''}</p>}</div>
  </article>};
 const dayLogs=openDay?(byDay[openDay]||[]):[];
 return <main className="sb lg">
  <header className="sb-head"><div><p>MISSION 2027 / THE TRAINING GROUNDS</p><h1>Get Stronger</h1></div><div className="sb-count"><span><b>{daysMoved}</b>days moved</span><span><b>{minsYear}</b>minutes</span></div></header>
  <section className="lg-main tr-cal">
   <div className="tr-tags"><span className="tr-tags-l">TAGS</span>{tags.map(t=><span key={t.id} className="tr-tagwrap"><button className={'tr-tag'+(brush===t.id?' on':'')} style={{'--c':t.color} as React.CSSProperties} aria-pressed={brush===t.id} onClick={()=>setBrush(b=>b===t.id?null:t.id)}><i/>{t.name}</button>{manage&&t.id!=='rest'&&<button className="tr-tag-x" onClick={()=>delTag(t)} aria-label={'Remove '+t.name}><X size={11}/></button>}</span>)}<button className="tr-tag add" onClick={()=>setAdding(v=>!v)}><Plus size={13}/> TAG</button><button className={'tr-tag add'+(manage?' on':'')} onClick={()=>setManage(v=>!v)}>{manage?'DONE':'EDIT'}</button></div>
   <p className="tr-hint">{brush?<>Painting <b>{tag(brush)?.name}</b>: tap dates to mark them, tap again to clear. Tap the tag to stop.</>:'Pick a tag, then tap dates to mark them. Or tap a month or date to open it and add details.'}</p>
   {adding&&<div className="sb-new tr-newtag"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTag()} placeholder="Tag name" aria-label="Tag name" maxLength={28}/><div className="sb-swatches">{COLORS.map(c=><button key={c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)} aria-label={'Colour '+c}/>)}</div><button className="sb-go" onClick={addTag}>ADD TAG</button></div>}
   <div className="tr-monthnav"><div><span className="sbk-kick">{mo===null?'THE WHOLE YEAR':'ONE MONTH'}</span><h2>{mo===null?yr:MONTHS[mo]+' '+yr}</h2></div><div className="tr-wk"><button onClick={()=>{setMo(m=>m===null?now.getMonth():null);setOpenDay(null)}}>{mo===null?'ONE MONTH':'YEAR'}</button><button aria-label="Previous" onClick={()=>step(-1)}>‹</button><button onClick={()=>{setYr(now.getFullYear());setMo(now.getMonth());setOpenDay(null)}} disabled={mo===now.getMonth()&&yr===now.getFullYear()}>TODAY</button><button aria-label="Next" onClick={()=>step(1)}>›</button></div></div>
   {mo===null?<div className="tc-year">{MONTHS.map((_,m)=><Card key={m} m={m}/>)}</div>:<div className="tc-split"><div className="tc-one" onTouchStart={e=>{sx.current=e.touches[0].clientX}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-sx.current;if(Math.abs(dx)>80)step(dx<0?1:-1)}}><Card m={mo} big/></div>
      {openDay?<div className="tr-panel" ref={panel}><div className="tr-panel-h"><b>{new Date(openDay+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</b><button onClick={()=>setOpenDay(null)} aria-label="Close"><X size={15}/></button></div>
    <div className="tr-panel-tags">{tags.map(t=>{const on=has(openDay,t.id).length>0;return <button key={t.id} style={{'--c':t.color} as React.CSSProperties} className={'tr-tag'+(on?' on':'')} aria-pressed={on} onClick={()=>on?(has(openDay,t.id).some(detailed)&&!window.confirm('Remove '+t.name+' and its details?')?null:unmark(openDay,t.id)):mark(openDay,t.id)}><i/>{t.name}</button>})}</div>
    {dayLogs.map(l=>{const t=tagOf(l);if(!t)return null;return <div className="tr-detail" key={l.id} style={{'--c':t.color} as React.CSSProperties}><b>{t.name}</b>{l.rest?<input value={l.note||''} onChange={e=>upd(l.id,{note:e.target.value||undefined})} placeholder="Note (optional)" aria-label="Note"/>:<div className="tr-fields"><label>MIN<input type="number" min="0" max="900" value={l.minutes||''} placeholder="—" onChange={e=>upd(l.id,{minutes:Math.max(0,Number(e.target.value)||0)})}/></label><label>STEPS<input type="number" min="0" value={l.steps||''} placeholder="—" onChange={e=>upd(l.id,{steps:Number(e.target.value)||undefined})}/></label><div className="lg-levels tr-eff" role="group" aria-label="Effort">{EFFORT.map(x=><button key={x} className={l.effort===x?'on':''} aria-pressed={l.effort===x} onClick={()=>upd(l.id,{effort:x})}>{x}</button>)}</div><input className="tr-note" value={l.note||''} onChange={e=>upd(l.id,{note:e.target.value||undefined})} placeholder="Details (optional)" aria-label="Details"/></div>}</div>})}
    {!dayLogs.length&&<p className="lg-none">Tap a tag to mark this day.</p>}</div>:<div className="tr-panel tr-empty"><b>Pick a date</b><p>Tap any date to add minutes, steps and notes.</p></div>}</div>}
  </section>
 </main>;
}
