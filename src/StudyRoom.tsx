import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Play, Square, X } from 'lucide-react';
import { localDateKey } from './date';
import { awardXp } from './xp';
import { safeSet } from './store';

type Subject={id:string;name:string;color:string;target:number;track?:string;done?:number;total?:number;goal?:number};
type Task={id:string;title:string;subject:string;due:string;done:boolean;priority?:'High'|'Medium'|'Low'};
type Exam={id:string;title:string;subject:string;date:string;notes:string};
type Slot={id:string;day:string;time:string;subject:string;topic:string};
type Session={id:string;subject:string;date:string;minutes:number;note:string};
type Mark={id:string;subject:string;exam:string;date:string;score:number;outOf:number};
type Track={id:string;name:string};
type Data={tracks:Track[];subjects:Subject[];tasks:Task[];exams:Exam[];slots:Slot[];sessions:Session[];marks:Mark[]};
const KEY='mission-nerd-alert-v1',TIMER='mission-study-timer-v1';
const colors=['#D9694F','#5F8FC4','#9DB38A','#E3B04B','#8C4A5E','#F0B58A','#6E9A5B','#E58F7A'];
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now()+Math.random());
const today=()=>localDateKey();
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const initialSubjects:Subject[]=[{id:'physics',name:'Physics',color:colors[1],target:6},{id:'chemistry',name:'Chemistry',color:colors[2],target:6},{id:'math',name:'Mathematics',color:colors[0],target:8},{id:'english',name:'English Core',color:colors[3],target:3},{id:'pe',name:'Physical Education',color:colors[4],target:3}];
const boardExams:Exam[]=[{id:'cbse-2027-physics',title:'CBSE Board Examination',subject:'physics',date:'2027-02-16',notes:''},{id:'cbse-2027-pe',title:'CBSE Board Examination',subject:'pe',date:'2027-02-18',notes:''},{id:'cbse-2027-chemistry',title:'CBSE Board Examination',subject:'chemistry',date:'2027-02-27',notes:''},{id:'cbse-2027-english',title:'CBSE Board Examination',subject:'english',date:'2027-03-05',notes:''},{id:'cbse-2027-mathematics',title:'CBSE Board Examination',subject:'math',date:'2027-03-09',notes:''}];
const defTracks:Track[]=[{id:'board',name:'Class 12'},{id:'jee',name:'JEE'}];
const empty:Data={tracks:defTracks,subjects:initialSubjects,tasks:[],exams:boardExams,slots:[],sessions:[],marks:[]};
const arr=<T,>(v:unknown):T[]=>Array.isArray(v)?v as T[]:[];
const load=():Data=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');const subjects=arr<Subject>(v.subjects).filter(s=>s&&s.id&&s.name);const exams=arr<Exam>(v.exams).filter(e=>e&&e.date);const tracks=arr<Track>(v.tracks).filter(t=>t&&t.id&&t.name);return{tracks:tracks.length?tracks:defTracks,subjects:subjects.length?subjects:initialSubjects,tasks:arr<Task>(v.tasks).filter(t=>t&&t.title),exams:exams.length?exams:boardExams,slots:arr<Slot>(v.slots),sessions:arr<Session>(v.sessions).filter(s=>s&&typeof s.date==='string'),marks:arr<Mark>(v.marks).filter(m=>m&&typeof m.date==='string')}}catch{return empty}};
const fmt=(m:number)=>m>=60?`${Math.floor(m/60)}h${m%60?` ${m%60}m`:''}`:`${m}m`;
const pdate=(s:string)=>s?new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';
const daysTo=(d:string)=>Math.round((new Date(d+'T00:00:00').getTime()-new Date(today()+'T00:00:00').getTime())/86400000);
const monday=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d};
const keyOf=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');

export default function StudyRoom(){
 const [data,setData]=useState<Data>(load);
 useEffect(()=>{safeSet(KEY,JSON.stringify(data))},[data]);
 useEffect(()=>{setData(d=>{const exams=[...d.exams];for(const e of boardExams)if(!exams.some(x=>x.id===e.id))exams.push(e);return exams.length===d.exams.length?d:{...d,exams}})},[]);
 const [timer,setTimer]=useState<{subject:string;start:number}|null>(()=>{try{return JSON.parse(localStorage.getItem(TIMER)||'null')}catch{return null}});
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{safeSet(TIMER,JSON.stringify(timer))},[timer]);
 useEffect(()=>{if(!timer)return;const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[timer]);
 const [logFor,setLogFor]=useState<string|null>(null),[lm,setLm]=useState('45'),[ln,setLn]=useState('');
 const [taskP,setTaskP]=useState<'High'|'Medium'|'Low'>('Medium'),[taskT,setTaskT]=useState(''),[taskS,setTaskS]=useState(''),[taskD,setTaskD]=useState('');
 const [exT,setExT]=useState(''),[exS,setExS]=useState(''),[exD,setExD]=useState('');
 const [mS,setMS]=useState(''),[mE,setME]=useState(''),[mSc,setMSc]=useState(''),[mOut,setMOut]=useState('100'),[mD,setMD]=useState(today());
 const [slD,setSlD]=useState('Monday'),[slT,setSlT]=useState('16:00'),[slS,setSlS]=useState(''),[slP,setSlP]=useState('');
 const [subName,setSubName]=useState(''),[subTarget,setSubTarget]=useState('5'),[manage,setManage]=useState(false);
 const [view,setViewS]=useState<string>(()=>{try{return localStorage.getItem('mission-study-view-v1')||'all'}catch{return'all'}});
 const setView=(v:string)=>{setViewS(v);try{localStorage.setItem('mission-study-view-v1',v)}catch{/* ignore */}};
 const curView=view==='all'||data.tracks.some(t=>t.id===view)?view:'all';
 const trackOf=(x:Subject)=>x.track&&data.tracks.some(t=>t.id===x.track)?x.track:data.tracks[0].id;
 const subs=curView==='all'?data.subjects:data.subjects.filter(x=>trackOf(x)===curView);
 const inV=(id:string)=>curView==='all'||subs.some(x=>x.id===id);
 const vSessions=data.sessions.filter(x=>inV(x.subject)),vTasks=data.tasks.filter(x=>inV(x.subject)),vExams=data.exams.filter(x=>inV(x.subject)),vMarks=data.marks.filter(x=>inV(x.subject)),vSlots=data.slots.filter(x=>inV(x.subject));
 const addTrack=()=>{const n=window.prompt('Name this view (e.g. JEE, College, Olympiad)');if(!n||!n.trim())return;const id=uid();setData(d=>({...d,tracks:[...d.tracks,{id,name:n.trim()}]}));setView(id)};
 const renameTrack=()=>{const t=data.tracks.find(x=>x.id===curView);if(!t)return;const n=window.prompt('Rename view',t.name);if(!n||!n.trim())return;setData(d=>({...d,tracks:d.tracks.map(x=>x.id===t.id?{...x,name:n.trim()}:x)}))};
 const delTrack=()=>{const t=data.tracks.find(x=>x.id===curView);if(!t||data.tracks.length<2)return;if(subs.length){window.alert('Move or remove this view\'s subjects first.');return}if(!window.confirm('Remove the view "'+t.name+'"?'))return;setData(d=>({...d,tracks:d.tracks.filter(x=>x.id!==t.id)}));setView('all')};
 const sub=(id:string)=>subs.find(s=>s.id===id);
 const subName_=(id:string)=>sub(id)?.name||'General';
 const dflt=subs[0]?.id||'';
 const ws=monday(),weekKeys=Array.from({length:7},(_,i)=>{const d=new Date(ws);d.setDate(ws.getDate()+i);return keyOf(d)});
 const weekSessions=vSessions.filter(s=>weekKeys.includes(s.date));
 const weekMin=weekSessions.reduce((n,s)=>n+s.minutes,0),todayMin=vSessions.filter(s=>s.date===today()).reduce((n,s)=>n+s.minutes,0);
 const targetMin=subs.reduce((n,s)=>n+s.target*60,0);
 const upcoming=[...vExams].filter(e=>e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date));
 const next=upcoming[0];
 const pending=vTasks.filter(t=>!t.done).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
 const patchSub=(id:string,p:Partial<Subject>)=>setData(d=>({...d,subjects:d.subjects.map(x=>x.id===id?{...x,...p}:x)}));
 const chap=(s:Subject,n:number)=>patchSub(s.id,{done:Math.max(0,Math.min(s.total||0,(s.done||0)+n))});
 const pct=(m:Mark)=>Math.round(m.score/m.outOf*100);
 const marksBy=(id:string)=>vMarks.filter(m=>m.subject===id).sort((a,b)=>a.date.localeCompare(b.date));
 const avg=vMarks.length?Math.round(vMarks.reduce((n,m)=>n+pct(m),0)/vMarks.length):null;
 const lastStudied=(id:string)=>[...vSessions].filter(s=>s.subject===id).sort((a,b)=>b.date.localeCompare(a.date))[0]?.date;
 const logSession=(subject:string,minutes:number,note:string,date=today())=>{if(!subject||!(minutes>0))return;const id=uid();setData(d=>({...d,sessions:[...d.sessions,{id,subject,date,minutes,note}]}));awardXp(Math.floor(minutes/30)*10,`study-session:${id}`,'Study session',date)};
 const startTimer=(id:string)=>setTimer({subject:id,start:Date.now()});
 const stopTimer=()=>{if(!timer)return;logSession(timer.subject,Math.max(1,Math.round((Date.now()-timer.start)/60000)),'Timer session',keyOf(new Date(timer.start)));setTimer(null)};
 const saveLog=()=>{if(!logFor)return;logSession(logFor,Math.max(1,Number(lm)||0),ln.trim());setLogFor(null);setLn('')};
 const rm=(f:keyof Data,id:string)=>setData(d=>({...d,[f]:(d[f] as {id:string}[]).filter(x=>x.id!==id)}));
 const addTask=()=>{if(!taskT.trim())return;setData(d=>({...d,tasks:[...d.tasks,{id:uid(),title:taskT.trim(),subject:taskS||dflt,due:taskD,done:false,priority:taskP}]}));setTaskT('');setTaskD('')};
 const addExam=()=>{if(!exT.trim()||!exD)return;setData(d=>({...d,exams:[...d.exams,{id:uid(),title:exT.trim(),subject:exS||dflt,date:exD,notes:''}]}));setExT('');setExD('')};
 const addMark=()=>{const sc=Number(mSc),out=Number(mOut);if(!mE.trim()||!Number.isFinite(sc)||!(out>0)||sc<0||sc>out)return;setData(d=>({...d,marks:[...d.marks,{id:uid(),subject:mS||dflt,exam:mE.trim(),date:mD,score:sc,outOf:out}]}));setME('');setMSc('')};
 const addSlot=()=>{if(!slP.trim())return;setData(d=>({...d,slots:[...d.slots,{id:uid(),day:slD,time:slT,subject:slS||dflt,topic:slP.trim()}]}));setSlP('')};
 const addSub=()=>{const n=subName.trim();if(!n)return;setData(d=>({...d,subjects:[...d.subjects,{id:uid(),name:n,track:curView==='all'?d.tracks[0].id:curView,color:colors[d.subjects.length%colors.length],target:Math.max(1,Number(subTarget)||1)}]}));setSubName('')};
 const delSub=(id:string)=>{if(!window.confirm('Remove this subject? Its past sessions stay in the log.'))return;setData(d=>({...d,subjects:d.subjects.filter(s=>s.id!==id)}))};
 const perDay=weekKeys.map(k=>vSessions.filter(s=>s.date===k).reduce((n,s)=>n+s.minutes,0));
 const maxDay=Math.max(60,...perDay);
 const spark=(ms:Mark[])=>{if(ms.length<2)return null;const pts=ms.slice(-8).map(pct);const lo=Math.min(...pts),hi=Math.max(...pts),r=Math.max(5,hi-lo);const p=pts.map((v,i)=>`${i?'L':'M'}${(i/(pts.length-1))*60+2},${22-((v-lo)/r)*18}`).join(' ');return <svg viewBox="0 0 64 26" className="sd-spark" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>};
 const running=timer?sub(timer.subject):null;
 const el=timer?Math.floor((now-timer.start)/1000):0;
 const recent=[...vSessions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
 const sortedSlots=[...vSlots].sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.time.localeCompare(b.time));
 const todayName=DAYS[(new Date().getDay()+6)%7];
 return <div className="sd">
  <header className="sd-head"><div><span>MISSION 2027 · ACADEMICS</span><h1>Study dashboard</h1></div>
   {running&&<div className="sd-timer" role="status"><i style={{background:running.color}}/><b>{running.name}</b><time>{String(Math.floor(el/3600)).padStart(2,'0')}:{String(Math.floor(el/60)%60).padStart(2,'0')}:{String(el%60).padStart(2,'0')}</time><button onClick={stopTimer}><Square size={13}/> STOP AND LOG</button><button className="ghost" onClick={()=>setTimer(null)} aria-label="Discard timer"><X size={14}/></button></div>}</header>
  <nav className="sd-views" aria-label="Study views"><button className={curView==='all'?'on':''} onClick={()=>setView('all')}>All</button>{data.tracks.map(t=><button key={t.id} className={curView===t.id?'on':''} onClick={()=>setView(t.id)}>{t.name}</button>)}<button className="add" onClick={addTrack} aria-label="Add a view">+ VIEW</button>{curView!=='all'&&<span className="sd-vact"><button onClick={renameTrack}>RENAME</button><button onClick={delTrack}>REMOVE</button></span>}</nav>
  <section className="sd-stats">
   <div><small>DAYS TO FIRST PAPER</small><b>{next?daysTo(next.date):'—'}</b><em>{next?`${subName_(next.subject)} · ${pdate(next.date)}`:'No exams added'}</em></div>
   <div><small>STUDIED TODAY</small><b>{fmt(todayMin)}</b></div>
   <div><small>THIS WEEK</small><b>{fmt(weekMin)}</b><em>of {fmt(targetMin)} target</em></div>
   <div><small>OPEN ASSIGNMENTS</small><b>{pending.length}</b><em>{pending.filter(t=>t.due&&t.due<today()).length} overdue</em></div>
   <div><small>AVERAGE MARKS</small><b>{avg===null?'—':avg+'%'}</b><em>{vMarks.length===1?'1 result':vMarks.length+' results'}</em></div>
  </section>
  <div className="sd-grid">
   <section className="sd-p sd-w8"><div className="sd-h"><h2>Subjects</h2><button className="sd-link" onClick={()=>setManage(v=>!v)}>{manage?'DONE':'EDIT'}</button></div>
    <div className="sd-table"><div className="sd-tr sd-th"><span>SUBJECT</span><span>THIS WEEK</span><span>LAST STUDIED</span><span>LATEST MARK</span><span>SYLLABUS</span><span/></div>
     {!subs.length&&<p className="none" style={{padding:'12px 0'}}>No subjects in this view yet. Tap EDIT to add some.</p>}
     {subs.map(s=>{const mins=weekSessions.filter(x=>x.subject===s.id).reduce((n,x)=>n+x.minutes,0),p=Math.min(100,mins/(s.target*60)*100),ms=marksBy(s.id),last=lastStudied(s.id),nx=upcoming.find(e=>e.subject===s.id);
      return <div key={s.id}><div className="sd-tr"><span className="sd-sub"><i style={{background:s.color}}/>{s.name}</span><span><div className="sd-bar"><em style={{width:p+'%',background:s.color}}/></div><small>{fmt(mins)} / {s.target}h</small></span><span>{last?pdate(last):'—'}</span><span className="sd-mk">{ms.length?pct(ms[ms.length-1])+'%':'—'}{spark(ms)}{s.goal?<small>goal {s.goal}%</small>:null}</span><span>{manage?<span className="sd-edit"><input type="number" min="0" aria-label={s.name+' chapters done'} value={s.done??0} onChange={e=>patchSub(s.id,{done:Math.max(0,Number(e.target.value)||0)})}/>/<input type="number" min="0" aria-label={s.name+' total chapters'} value={s.total??0} onChange={e=>patchSub(s.id,{total:Math.max(0,Number(e.target.value)||0)})}/><input type="number" min="0" max="100" aria-label={s.name+' goal percent'} placeholder="goal %" value={s.goal??''} onChange={e=>patchSub(s.id,{goal:e.target.value===''?undefined:Math.min(100,Number(e.target.value))})}/></span>:s.total?<span className="sd-chap"><div className="sd-bar"><em style={{width:Math.min(100,(s.done||0)/s.total*100)+'%',background:s.color}}/></div><small><button onClick={()=>chap(s,-1)} aria-label={'One chapter less in '+s.name}>−</button> {s.done||0}/{s.total} ch <button onClick={()=>chap(s,1)} aria-label={'One chapter more in '+s.name}>+</button></small></span>:<small>set in EDIT</small>}</span><span className="sd-act">{manage?<button onClick={()=>delSub(s.id)} aria-label={'Remove '+s.name}><Trash2 size={13}/></button>:<><button onClick={()=>{setLogFor(logFor===s.id?null:s.id);setLn('')}}>LOG</button><button className="ghost" onClick={()=>startTimer(s.id)} disabled={!!timer} aria-label={'Start timer for '+s.name}><Play size={12}/></button></>}</span></div>
       {logFor===s.id&&<div className="sd-inline"><label>MINUTES<input type="number" min="1" value={lm} onChange={e=>setLm(e.target.value)}/></label><input className="grow" value={ln} onChange={e=>setLn(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveLog()} placeholder="What did you work on? (optional)" aria-label="What did you work on"/><button onClick={saveLog}>SAVE</button></div>}</div>})}
    </div>
    {manage&&<div className="sd-inline"><input className="grow" value={subName} onChange={e=>setSubName(e.target.value)} placeholder="New subject" aria-label="New subject"/><label>HRS / WEEK<input type="number" min="1" value={subTarget} onChange={e=>setSubTarget(e.target.value)}/></label><button onClick={addSub}>ADD</button></div>}
   </section>
   <section className="sd-p sd-w4"><div className="sd-h"><h2>Papers</h2></div>
    <ul className="sd-list">{upcoming.slice(0,8).map(e=>{const s=sub(e.subject);const d=daysTo(e.date);return <li key={e.id}><i style={{background:s?.color||'#999'}}/><div><b>{s?s.name:e.title}</b><small>{e.title===('CBSE Board Examination')?'Board exam':e.title} · {pdate(e.date)}</small></div><em className={d<=14?'soon':''}>{d===0?'Today':d+'d'}</em>{!e.id.startsWith('cbse-')&&<button onClick={()=>rm('exams',e.id)} aria-label="Remove exam"><Trash2 size={13}/></button>}</li>})}{!upcoming.length&&<li className="none">No upcoming papers.</li>}</ul>
    <div className="sd-inline col"><input value={exT} onChange={e=>setExT(e.target.value)} placeholder="School test or exam" aria-label="Exam name"/><div className="row"><select value={exS||dflt} onChange={e=>setExS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input type="date" value={exD} onChange={e=>setExD(e.target.value)} aria-label="Date"/><button onClick={addExam}>ADD</button></div></div>
   </section>
   <section className="sd-p sd-w6"><div className="sd-h"><h2>Assignments</h2><small>{pending.length} open</small></div>
    <ul className="sd-list">{pending.map(t=>{const od=t.due&&t.due<today();return <li key={t.id}><button className="sd-chk" onClick={()=>setData(d=>({...d,tasks:d.tasks.map(x=>x.id===t.id?{...x,done:true}:x)}))} aria-label={'Mark '+t.title+' done'}/><div><b>{t.title}</b><small>{subName_(t.subject)}{t.priority==='High'?' · high priority':t.priority==='Low'?' · low':''}</small></div><em className={od?'soon':''}>{t.due?pdate(t.due):'No date'}</em><button onClick={()=>rm('tasks',t.id)} aria-label="Delete"><Trash2 size={13}/></button></li>})}{!pending.length&&<li className="none">Nothing open.</li>}</ul>
    <div className="sd-inline col"><input value={taskT} onChange={e=>setTaskT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTask()} placeholder="Add an assignment or revision task" aria-label="Task"/><div className="row"><select value={taskS||dflt} onChange={e=>setTaskS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><select value={taskP} onChange={e=>setTaskP(e.target.value as 'High'|'Medium'|'Low')} aria-label="Priority"><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select><input type="date" value={taskD} onChange={e=>setTaskD(e.target.value)} aria-label="Due date"/><button onClick={addTask}>ADD</button></div></div>
   </section>
   <section className="sd-p sd-w6"><div className="sd-h"><h2>Marks</h2><small>{vMarks.length} {vMarks.length===1?'result':'results'}</small></div>
    <ul className="sd-list">{[...vMarks].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(m=><li key={m.id}><i style={{background:sub(m.subject)?.color||'#999'}}/><div><b>{m.exam}</b><small>{subName_(m.subject)} · {pdate(m.date)}</small></div><em>{m.score}/{m.outOf} · {pct(m)}%</em><button onClick={()=>rm('marks',m.id)} aria-label="Delete"><Trash2 size={13}/></button></li>)}{!vMarks.length&&<li className="none">No results yet.</li>}</ul>
    <div className="sd-inline col"><div className="row"><select value={mS||dflt} onChange={e=>setMS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input className="grow" value={mE} onChange={e=>setME(e.target.value)} placeholder="Test, e.g. Unit Test 1" aria-label="Test"/></div><div className="row"><input type="number" min="0" value={mSc} onChange={e=>setMSc(e.target.value)} placeholder="Score" aria-label="Score"/><input type="number" min="1" value={mOut} onChange={e=>setMOut(e.target.value)} placeholder="Out of" aria-label="Out of"/><input type="date" value={mD} onChange={e=>setMD(e.target.value)} aria-label="Date"/><button onClick={addMark}>ADD</button></div></div>
   </section>
   <section className="sd-p sd-w6"><div className="sd-h"><h2>This week</h2><small>{fmt(weekMin)}</small></div>
    <div className="sd-days">{weekKeys.map((k,i)=><div key={k} className={k===today()?'now':''}><div className="col" title={fmt(perDay[i])}><em style={{height:Math.max(2,perDay[i]/maxDay*100)+'%'}}/></div><small>{['M','T','W','T','F','S','S'][i]}</small><b>{perDay[i]?fmt(perDay[i]):''}</b></div>)}</div>
    <div className="sd-h sub"><h2>Recent sessions</h2></div>
    <ul className="sd-list">{recent.map(s=><li key={s.id}><i style={{background:sub(s.subject)?.color||'#999'}}/><div><b>{subName_(s.subject)}</b><small>{pdate(s.date)}{s.note?' · '+s.note:''}</small></div><em>{fmt(s.minutes)}</em><button onClick={()=>rm('sessions',s.id)} aria-label="Delete session"><Trash2 size={13}/></button></li>)}{!recent.length&&<li className="none">Nothing logged yet. Use LOG or the play button on a subject.</li>}</ul>
   </section>
   <section className="sd-p sd-w6"><div className="sd-h"><h2>Weekly timetable</h2></div>
    {DAYS.filter(d=>sortedSlots.some(s=>s.day===d)).map(d=><div key={d} className={'sd-day'+(d===todayName?' now':'')}><b>{d.slice(0,3).toUpperCase()}</b><div>{sortedSlots.filter(s=>s.day===d).map(s=><span key={s.id} style={{borderColor:sub(s.subject)?.color}}>{s.time} · {subName_(s.subject)}{s.topic?` — ${s.topic}`:''}<button onClick={()=>rm('slots',s.id)} aria-label="Remove block"><X size={11}/></button></span>)}</div></div>)}
    {!vSlots.length&&<p className="none">No study blocks yet.</p>}
    <div className="sd-inline col"><div className="row"><select value={slD} onChange={e=>setSlD(e.target.value)} aria-label="Day">{DAYS.map(d=><option key={d}>{d}</option>)}</select><input type="time" value={slT} onChange={e=>setSlT(e.target.value)} aria-label="Time"/><select value={slS||dflt} onChange={e=>setSlS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div><div className="row"><input className="grow" value={slP} onChange={e=>setSlP(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addSlot()} placeholder="Topic" aria-label="Topic"/><button onClick={addSlot}>ADD</button></div></div>
   </section>
  </div>
 </div>;
}
