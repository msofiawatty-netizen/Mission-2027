import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';
import Body from './Body';

type Kind='steps'|'distance'|'sets'|'time';
type Act={id:string;name:string;color:string;kind?:Kind};
type Ex={id:string;name:string;sets?:number;reps?:number;mins?:number;steps?:number;dist?:number;unit?:'km'|'m'};
// What to ask for: guessed from the activity name until the person picks another.
const KINDS:[Kind,string][]=[['steps','Steps'],['distance','Distance'],['sets','Sets & reps'],['time','Time']];
const kindOf=(a:Act):Kind=>a.kind||(/walk|hik|trek|step/i.test(a.name)?'steps':/run|jog|sprint|cycl|bik|swim|row/i.test(a.name)?'distance':/yoga|danc|pilates|stretch|medita|zumba/i.test(a.name)?'time':'sets');
const amount=(x:Ex)=>[x.sets&&x.reps?x.sets+'×'+x.reps:x.sets?x.sets+' sets':x.reps?x.reps+' reps':'',x.steps?x.steps.toLocaleString('en-IN')+' steps':'',x.dist?x.dist+' '+(x.unit||'km'):'',x.mins?x.mins+' min':''].filter(Boolean).join(' · ');
const line=(x:Ex)=>[x.name,amount(x)].filter(Boolean).join(' ');
type Log={id:string;act:string;date:string;minutes:number;effort:'Easy'|'Okay'|'Hard';steps?:number;note?:string;rest?:boolean;ex?:Ex[]};
type Data={acts:Act[];logs:Log[];notes?:Record<string,string>};
const KEY='mission-training-v1';
const COLORS=['#D9694F','#E3B04B','#9DB38A','#5F8FC4','#6E9A5B','#E58F7A','#B5452F','#8C4A5E','#F0B58A','#C6D36B','#A5BCD6','#F5EFC6'];
const EFFORT=['Easy','Okay','Hard'] as const;
const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>key(new Date());
const pretty=(s:string)=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const clean=(v:any):Data=>{const acts:Act[]=(Array.isArray(v?.acts)?v.acts:[]).filter((a:any)=>a&&a.id&&a.name).map((a:any)=>({id:String(a.id),name:String(a.name),color:a.color||COLORS[0],kind:KINDS.some(([k])=>k===a.kind)?a.kind:undefined}));const logs:Log[]=(Array.isArray(v?.logs)?v.logs:[]).filter((l:any)=>l&&typeof l.date==='string'&&/^\d{4}-\d{2}-\d{2}/.test(l.date)).map((l:any)=>({id:String(l.id||crypto.randomUUID()),act:String(l.act||''),date:l.date.slice(0,10),minutes:Number(l.minutes)||0,effort:EFFORT.includes(l.effort)?l.effort:'Okay',steps:Number(l.steps)||undefined,note:l.note||undefined,rest:!!l.rest,ex:Array.isArray(l.ex)?l.ex.filter((x:any)=>x&&typeof x.name==='string'):undefined}));return{acts,logs,notes:v?.notes&&typeof v.notes==='object'?v.notes:{}}};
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

const MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const THEME:[string,string][]=[['#F5EFC6','#3F63A8'],['#3B0D14','#CF86AC'],['#7E8442','#F5EFC6'],['#B3A2D2','#2B0A0E'],['#EBC96B','#243B6B'],['#2F6F6A','#F5EFC6'],['#F5EFC6','#4A2E27'],['#84405F','#F3DDB8'],['#26356B','#F5EFC6'],['#2D4B3B','#EBD9A0'],['#7F95C9','#F5EFC6'],['#2B0A0E','#E58F7A']];
const REST:Act={id:'rest',name:'Rest',color:'#F5EFC6'};
export default function Training(){
 const [d,setD]=useState<Data>(load);
 const now=new Date();
 const [y,setY]=useState(now.getFullYear()),[m,setM]=useState(now.getMonth());
 const [pick,setTagId]=useState<string>('');
 const tagId=pick&&(pick==='rest'||d.acts.some(a=>a.id===pick))?pick:(d.acts[0]?.id||'rest');
 const [adding,setAdding]=useState(false),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]),[manage,setManage]=useState(false);
 const [edit,setEdit]=useState<string|null>(null);
 useEffect(()=>{safeSet(KEY,JSON.stringify(d))},[d]);
 const [work,setWork]=useState(''),[wd,setWd]=useState(today()),[xn,setXn]=useState(''),[xs,setXs]=useState(''),[xr,setXr]=useState(''),[xm,setXm]=useState(''),[xt,setXt]=useState(''),[xd,setXd]=useState(''),[xu,setXu]=useState<'km'|'m'>('km');
 const tags=[...d.acts,REST];
 const tagOf=(l:Log)=>l.rest?REST:d.acts.find(a=>a.id===l.act);
 const byDay=useMemo(()=>{const o:Record<string,Log[]>={};d.logs.forEach(l=>{(o[l.date]=o[l.date]||[]).push(l)});return o},[d.logs]);
 const has=(day:string,id:string)=>(byDay[day]||[]).filter(l=>id==='rest'?l.rest:l.act===id&&!l.rest);
 const addTag=()=>{const n=name.trim();if(!n)return;const id=crypto.randomUUID();setD(v=>({...v,acts:[...v.acts,{id,name:n,color}]}));setName('');setAdding(false);setTagId(id)};
 const delTag=(a:Act)=>{if(!window.confirm('Remove '+a.name+' and all its marks?'))return;setD(v=>({...v,acts:v.acts.filter(x=>x.id!==a.id),logs:v.logs.filter(l=>l.act!==a.id)}));if(tagId===a.id)setTagId('rest')};
 const toggle=(day:string)=>{if(day>today())return;if(tagId!=='rest'){openWork(tagId,day);return}const ex=has(day,tagId);if(ex.length){const ids=new Set(ex.map(l=>l.id));setD(v=>({...v,logs:v.logs.filter(l=>!ids.has(l.id))}));return}
  const rest=tagId==='rest';const l:Log={id:crypto.randomUUID(),act:rest?'':tagId,date:day,minutes:0,effort:'Okay',rest:rest||undefined};setD(v=>({...v,logs:[l,...v.logs]}));if(!rest)awardXp(15,`hub:fitness:${l.id}`,tags.find(t=>t.id===tagId)?.name||'Movement',day)};
 const openWork=(id:string,day:string=today())=>{setTagId(id);if(id!=='rest'){setWork(id);setWd(day);setXn('');setXs('');setXr('');setXm('');setXt('');setXd('')}};
 const num=(v:string)=>Number(v)>0?Number(v):undefined;
 const W=work?d.acts.find(a=>a.id===work)||null:null,kind:Kind=W?kindOf(W):'sets';
 const fields:[string,string,(v:string)=>void][]=kind==='steps'?[['STEPS',xt,setXt],['DISTANCE',xd,setXd],['MINUTES',xm,setXm]]:kind==='distance'?[['DISTANCE',xd,setXd],['MINUTES',xm,setXm]]:kind==='time'?[['MINUTES',xm,setXm]]:[['SETS',xs,setXs],['REPS',xr,setXr],['MINUTES',xm,setXm]];
 const ready=kind==='sets'?!!xn.trim():!!xn.trim()||fields.some(([,v])=>Number(v)>0);
 // Only the fields on screen are saved, so switching what is tracked never carries hidden numbers over.
 const shown=(label:string,v:string)=>fields.some(f=>f[0]===label)?num(v):undefined;
 const WL=W?has(wd,W.id)[0]:undefined;
 const markDay=()=>{if(!work||WL||wd<'2027-01-01'||wd>today())return;const l:Log={id:crypto.randomUUID(),act:work,date:wd,minutes:0,effort:'Okay'};setD(v=>({...v,logs:[l,...v.logs]}));awardXp(15,`hub:fitness:${l.id}`,W?.name||'Movement',wd);setWork('')};
 const unmarkDay=()=>{if(!work)return;const ids=new Set(has(wd,work).map(l=>l.id));setD(v=>({...v,logs:v.logs.filter(l=>!ids.has(l.id))}));setWork('')};
 const addWork=()=>{const name=xn.trim();if(!ready||!work||wd<'2027-01-01'||wd>today())return;const dist=shown('DISTANCE',xd);const x:Ex={id:crypto.randomUUID(),name,sets:shown('SETS',xs),reps:shown('REPS',xr),mins:shown('MINUTES',xm),steps:shown('STEPS',xt),dist,unit:dist?xu:undefined};const ex=has(wd,work)[0];
  if(ex)setD(v=>({...v,logs:v.logs.map(l=>l.id===ex.id?{...l,ex:[...(l.ex||[]),x]}:l)}));
  else{const l:Log={id:crypto.randomUUID(),act:work,date:wd,minutes:0,effort:'Okay',ex:[x]};setD(v=>({...v,logs:[l,...v.logs]}));awardXp(15,`hub:fitness:${l.id}`,d.acts.find(a=>a.id===work)?.name||'Movement',wd)}
  setXn('');setXs('');setXr('');setXm('');setXt('');setXd('')};
 const delEx=(logId:string,exId:string)=>setD(v=>({...v,logs:v.logs.map(l=>l.id===logId?{...l,ex:(l.ex||[]).filter(x=>x.id!==exId)}:l)}));
 // Workouts logged before under this activity, each with its latest numbers.
 const past=W?[...new Map([...d.logs].filter(l=>l.act===W.id).sort((a,b)=>a.date.localeCompare(b.date)).flatMap(l=>l.ex||[]).filter(x=>x.name).map(x=>[x.name.toLowerCase(),x])).values()]:[];
 const upd=(id:string,pt:Partial<Log>)=>setD(v=>({...v,logs:v.logs.map(l=>l.id===id?{...l,...pt}:l)}));
 const del=(id:string)=>{setD(v=>({...v,logs:v.logs.filter(l=>l.id!==id)}));setEdit(null)};
 const step=(dv:number)=>{const n=m+dv;if(n<0){setM(11);setY(v=>v-1)}else if(n>11){setM(0);setY(v=>v+1)}else setM(n)};
 const cells=useMemo(()=>{const f=new Date(y,m,1),lead=f.getDay(),n=new Date(y,m+1,0).getDate();const a:(string|null)[]=Array(lead).fill(null);for(let i=1;i<=n;i++)a.push(key(new Date(y,m,i)));while(a.length%7)a.push(null);return a},[y,m]);
 const yl=d.logs.filter(l=>!l.rest&&l.date.startsWith(String(now.getFullYear())));
 const daysMoved=new Set(yl.map(l=>l.date)).size,minsYear=yl.reduce((n,l)=>n+l.minutes+(l.ex||[]).reduce((m,x)=>m+(x.mins||0),0),0);
 const mk=y+'-'+String(m+1).padStart(2,'0'),[bg,fg]=THEME[m];
 const setNote=(t:string)=>setD(v=>({...v,notes:{...(v.notes||{}),[mk]:t}}));
 const feel=(()=>{if(!edit)return '';const e=d.logs.find(l=>l.id===edit);if(!e)return '';try{const r=(JSON.parse(localStorage.getItem('mission-digital-wellbeing-2027')||'[]') as {date:string;mood?:string;energy?:string;sleep?:string;water?:number}[]).find(x=>x.date===e.date);if(!r)return '';return [r.mood&&'Mood '+r.mood.toLowerCase(),r.energy&&'energy '+r.energy.toLowerCase(),r.sleep&&'sleep '+r.sleep.toLowerCase(),r.water?r.water*200+' ml water':''].filter(Boolean).join(' · ')}catch{return ''}})();
 const E=edit?d.logs.find(l=>l.id===edit)||null:null,ET=E?tagOf(E):null;
 return <main className="sb lg">
  <header className="sb-head"><div><p>MISSION 2027 / THE TRAINING GROUNDS</p><h1>Get Stronger</h1></div><div className="sb-count"><span><b>{daysMoved}</b>days moved</span><span><b>{minsYear}</b>minutes</span></div></header>
  <section className="tg">
   <div className="tg-tags">{tags.map(t=><span key={t.id} className="tg-tw"><button className={'tg-tag'+(tagId===t.id?' on':'')} style={{'--c':t.color} as React.CSSProperties} aria-pressed={tagId===t.id} onClick={()=>openWork(t.id)}><i/>{t.name}</button>{manage&&t.id!=='rest'&&<button className="tg-x" onClick={()=>delTag(t)} aria-label={'Remove '+t.name}>×</button>}</span>)}<button className="tg-more" onClick={()=>setAdding(v=>!v)}>+ TAG</button><button className="tg-more" onClick={()=>setManage(v=>!v)}>{manage?'DONE':'EDIT'}</button></div>
   {adding&&<div className="tg-new"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTag()} placeholder="Tag name" aria-label="Tag name" maxLength={24}/><div className="tg-sw">{COLORS.map(c=><button key={c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)} aria-label={'Colour '+c}/>)}</div><button className="tg-add" onClick={addTag}>ADD</button></div>}
   <div className="tg-nav"><button onClick={()=>step(-1)} aria-label="Previous month">‹</button><button onClick={()=>step(1)} aria-label="Next month">›</button>{!(y===now.getFullYear()&&m===now.getMonth())&&<button className="tg-today" onClick={()=>{setY(now.getFullYear());setM(now.getMonth())}}>TODAY</button>}</div>
   <article className="pc" style={{'--bg':bg,'--fg':fg} as React.CSSProperties}>
    <header><h3>{MONTHS[m]}</h3><span>{y}</span></header>
    <div className="pc-wd">{['S','M','T','W','T','F','S'].map((x,i)=><span key={i}>{x}</span>)}</div>
    <div className="pc-g">{cells.map((day,i)=>day?<div key={day} role="button" tabIndex={day>today()?-1:0} aria-label={pretty(day)} className={'pc-d'+(day===today()?' now':'')+(day>today()?' future':'')} onClick={()=>toggle(day)} onKeyDown={e=>(e.key==='Enter'||e.key===' ')&&(e.preventDefault(),toggle(day))}><b>{String(Number(day.slice(8))).padStart(2,'0')}</b><div className="tg-c">{(byDay[day]||[]).map(l=>{const t=tagOf(l);return t?<button key={l.id} className="tg-chip" style={{'--c':t.color} as React.CSSProperties} onClick={e=>{e.stopPropagation();if(l.rest)setEdit(l.id);else openWork(l.act,day)}} onKeyDown={e=>e.stopPropagation()}><em>{t.name}</em>{l.ex?.map(x=><small key={x.id}>{line(x)}</small>)}{(l.minutes||l.steps||l.note)?<u/>:null}</button>:null})}</div></div>:<div key={'x'+i} className="pc-d blank"/>)}</div>
    <div className="pc-notes"><span>NOTES</span><textarea value={d.notes?.[mk]||''} onChange={e=>setNote(e.target.value)} placeholder="Notes for the month" aria-label="Month notes" rows={2}/></div>
   </article>
   <Body/>
   <p className="tg-hint">Pick a tag, then tap any date to log it. Tap a coloured tag to add more or change it.</p>
  </section>
  {W&&<div className="sb-back" onClick={()=>setWork('')}><article className="sb-modal tg-modal" style={{'--c':W.color} as React.CSSProperties} onClick={e=>e.stopPropagation()}><button className="sb-x" onClick={()=>setWork('')} aria-label="Close"><X size={16}/></button><span className="sbk-kick">LOG A WORKOUT</span><h3>{W.name}</h3>
   <div className="tg-kind" role="group" aria-label="What to track">{KINDS.map(([k,label])=><button key={k} className={k===kind?'on':''} aria-pressed={k===kind} onClick={()=>setD(v=>({...v,acts:v.acts.map(a=>a.id===W.id?{...a,kind:k}:a)}))}>{label}</button>)}</div>
   <div className="tg-f"><label>DATE<input type="date" min="2027-01-01" max={today()} value={wd} onChange={e=>setWd(e.target.value)}/></label></div>
   {!!WL?.ex?.length&&<ul className="tg-exl">{WL.ex.map(x=><li key={x.id}><span>{x.name}</span><b>{amount(x)}</b><button onClick={()=>delEx(WL.id,x.id)} aria-label={'Delete '+x.name}><Trash2 size={13}/></button></li>)}</ul>}
   {!!past.length&&<div className="tg-past">{past.map(x=><button key={x.id} className={xn.trim().toLowerCase()===x.name.toLowerCase()?'on':''} onClick={()=>{setXn(x.name);setXs('');setXr('');setXm('')}}><b>{x.name}</b>{amount(x)&&<small>last: {amount(x)}</small>}</button>)}</div>}
   <input autoFocus value={xn} onChange={e=>setXn(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addWork()} placeholder={kind==='sets'?'Workout, e.g. Squats':kind==='time'?'What you did (optional), e.g. Sun salutation':'Route or note (optional)'} aria-label="Workout name" maxLength={40}/>
   <div className="tg-f tg-f3">{fields.map(([label,value,set])=><label key={label}>{label==='DISTANCE'?'DISTANCE ('+xu+')':label}<input type="number" min="0" step="any" inputMode="decimal" placeholder="—" value={value} onChange={e=>set(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addWork()}/></label>)}</div>
   {fields.some(f=>f[0]==='DISTANCE')&&<div className="tg-kind" role="group" aria-label="Distance unit">{(['km','m'] as const).map(u=><button key={u} className={u===xu?'on':''} aria-pressed={u===xu} onClick={()=>setXu(u)}>{u}</button>)}</div>}
   {WL&&<button className="tg-more" onClick={()=>{setWork('');setEdit(WL.id)}}>EFFORT &amp; NOTES</button>}
   <div className="tg-actions"><button className="tg-add" onClick={addWork} disabled={!ready}>ADD</button><button className="tg-more" onClick={()=>setWork('')}>DONE</button>{WL?<button className="tg-more" onClick={unmarkDay}>REMOVE DAY</button>:<button className="tg-more" onClick={markDay}>JUST MARK THE DAY</button>}</div></article></div>}
  {E&&ET&&<div className="sb-back" onClick={()=>setEdit(null)}><article className="sb-modal tg-modal" style={{'--c':ET.color} as React.CSSProperties} onClick={e=>e.stopPropagation()}><button className="sb-x" onClick={()=>setEdit(null)} aria-label="Close"><X size={16}/></button><span className="sbk-kick">{pretty(E.date).toUpperCase()}</span><h3>{ET.name}</h3>{feel&&<p className="tg-feel">{feel}</p>}
   {!!E.ex?.length&&<ul className="tg-exl">{E.ex.map(x=><li key={x.id}><span>{x.name}</span><b>{amount(x)}</b><button onClick={()=>delEx(E.id,x.id)} aria-label={'Delete '+x.name}><Trash2 size={13}/></button></li>)}</ul>}
   {E.rest?<input value={E.note||''} onChange={e=>upd(E.id,{note:e.target.value||undefined})} placeholder="Note" aria-label="Note"/>:<><div className="tg-f"><label>MINUTES<input type="number" min="0" value={E.minutes||''} placeholder="—" onChange={e=>upd(E.id,{minutes:Math.max(0,Number(e.target.value)||0)})}/></label><label>STEPS<input type="number" min="0" value={E.steps||''} placeholder="—" onChange={e=>upd(E.id,{steps:Number(e.target.value)||undefined})}/></label></div><div className="tg-eff">{EFFORT.map(x=><button key={x} className={E.effort===x?'on':''} onClick={()=>upd(E.id,{effort:x})}>{x}</button>)}</div><input value={E.note||''} onChange={e=>upd(E.id,{note:e.target.value||undefined})} placeholder="Note" aria-label="Note"/></>}
   {!E.rest&&<button className="tg-add" onClick={()=>{setEdit(null);openWork(E.act,E.date)}}>+ WORKOUT DETAILS</button>}
   <button className="sb-danger" onClick={()=>del(E.id)}><Trash2 size={14}/> REMOVE</button></article></div>}
 </main>;
}
