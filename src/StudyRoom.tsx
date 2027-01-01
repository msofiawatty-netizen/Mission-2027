import { hideOutsideYear } from './date';
import { useEffect, useState, type ReactNode } from 'react';
import { Plus, Trash2, Play, Square, X, Home, BookOpen, ListChecks, ClipboardList, CalendarDays, Dumbbell, FileText, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Entrance } from './StudyEntrance';
import { type Subject,type Task,type Exam,type Slot,type Session,type Mark,type Data,KEY,TIMER,boardExams,colors,uid,today,DAYS,load,fmt,pdate,daysTo,monday,keyOf } from './studyShared';
import { awardXp } from './xp';
import { safeSet } from './store';


const Illo=()=><svg className="sd-illo" viewBox="0 0 320 170" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><g stroke="#F5EFC6" strokeWidth="1.6"><path d="M40 150h170"/><rect x="52" y="122" width="150" height="28" rx="2" fill="rgba(245,239,198,.06)"/><path d="M70 122v28M76 122v28"/><rect x="64" y="94" width="130" height="28" rx="2" fill="rgba(165,188,214,.10)" transform="rotate(-2 64 94)"/><path d="M82 96v26M88 96v26" transform="rotate(-2 64 94)"/><rect x="58" y="68" width="124" height="26" rx="2" fill="rgba(227,176,75,.10)" transform="rotate(1.5 58 68)"/></g><g stroke="#A5BCD6" strokeWidth="1.5"><ellipse cx="248" cy="62" rx="44" ry="16" transform="rotate(-24 248 62)"/><ellipse cx="248" cy="62" rx="44" ry="16" transform="rotate(30 248 62)"/><ellipse cx="248" cy="62" rx="44" ry="16" transform="rotate(86 248 62)"/><circle cx="248" cy="62" r="5" fill="#A5BCD6"/><circle cx="206" cy="44" r="3" fill="#A5BCD6"/><circle cx="276" cy="94" r="3" fill="#A5BCD6"/></g><g stroke="#E3B04B" strokeWidth="1.8"><path d="M214 150l60-70 10 9-60 70-14 5z" fill="rgba(227,176,75,.12)"/><path d="M270 82l9 8"/></g><g stroke="#F5EFC6" strokeWidth="1.2" opacity=".6"><path d="M292 140c8-14 16 14 24 0M276 128h14M283 121v14"/></g></svg>;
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
 const [view,setViewS]=useState<string>(()=>{try{return localStorage.getItem('mission-study-view-v1')||''}catch{return''}});
 const setView=(v:string)=>{setViewS(v);try{localStorage.setItem('mission-study-view-v1',v)}catch{/* ignore */}};
 const curView=data.tracks.some(t=>t.id===view)?view:data.tracks[0].id;
 const curTrack=data.tracks.find(t=>t.id===curView)||data.tracks[0];
 const trackOf=(x:Subject)=>x.track&&data.tracks.some(t=>t.id===x.track)?x.track:data.tracks[0].id;
 const subs=data.subjects.filter(x=>trackOf(x)===curView);
 const [openF,setOpenF]=useState('');
 useEffect(()=>{setOpenF('')},[data.tasks.length,data.exams.length,data.marks.length,data.slots.length]);
 const inV=(id:string)=>subs.some(x=>x.id===id);
 const vSessions=data.sessions.filter(x=>inV(x.subject)),vTasks=data.tasks.filter(x=>inV(x.subject)),vExams=data.exams.filter(x=>inV(x.subject)),vMarks=data.marks.filter(x=>inV(x.subject)),vSlots=data.slots.filter(x=>inV(x.subject));
 const [newOpen,setNewOpen]=useState(false),[newName,setNewName]=useState(''),[newKind,setNewKind]=useState<'school'|'entrance'>('school');
 const addTrack=()=>{const n=newName.trim();if(!n)return;const id=uid();setData(d=>({...d,tracks:[...d.tracks,{id,name:n,kind:newKind}]}));setView(id);setNewName('');setNewOpen(false)};
 const renameTrack=()=>{const t=data.tracks.find(x=>x.id===curView);if(!t)return;const n=window.prompt('Rename view',t.name);if(!n||!n.trim())return;setData(d=>({...d,tracks:d.tracks.map(x=>x.id===t.id?{...x,name:n.trim()}:x)}))};
 const delTrack=()=>{const t=data.tracks.find(x=>x.id===curView);if(!t||data.tracks.length<2)return;if(subs.length){window.alert('Remove this view\'s subjects first.');return}if(!window.confirm('Remove the view "'+t.name+'"?'))return;setData(d=>({...d,tracks:d.tracks.filter(x=>x.id!==t.id)}));setView('')};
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
 const addSub=()=>{const n=subName.trim();if(!n)return;setData(d=>({...d,subjects:[...d.subjects,{id:uid(),name:n,track:curView,color:colors[d.subjects.length%colors.length],target:Math.max(1,Number(subTarget)||1)}]}));setSubName('')};
 const delSub=(id:string)=>{if(!window.confirm('Remove this subject? Its past sessions stay in the log.'))return;setData(d=>({...d,subjects:d.subjects.filter(s=>s.id!==id)}))};
 const perDay=weekKeys.map(k=>vSessions.filter(s=>s.date===k).reduce((n,s)=>n+s.minutes,0));
 const maxDay=Math.max(60,...perDay);
 const spark=(ms:Mark[])=>{if(ms.length<2)return null;const pts=ms.slice(-8).map(pct);const lo=Math.min(...pts),hi=Math.max(...pts),r=Math.max(5,hi-lo);const p=pts.map((v,i)=>`${i?'L':'M'}${(i/(pts.length-1))*60+2},${22-((v-lo)/r)*18}`).join(' ');return <svg viewBox="0 0 64 26" className="sd-spark" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>};
 const running=timer?sub(timer.subject):null;
 const el=timer?Math.floor((now-timer.start)/1000):0;
 const recent=[...vSessions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
 const sortedSlots=[...vSlots].sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.time.localeCompare(b.time));
 const todayName=DAYS[(new Date().getDay()+6)%7];
 const [sec0,setSec0]=useState<string>(()=>{try{return localStorage.getItem('mission-study-sec-v1')||'home'}catch{return'home'}});
 const [mini,setMini]=useState<boolean>(()=>{try{return localStorage.getItem('mission-study-mini-v1')==='1'}catch{return false}});
 const NAV:{id:string;label:string;icon:ReactNode}[]=curTrack.kind==='entrance'
  ?[{id:'home',label:'Home',icon:<Home size={17}/>},{id:'learn',label:'Learn',icon:<BookOpen size={17}/>},{id:'practice',label:'Practice',icon:<Dumbbell size={17}/>},{id:'tests',label:'Tests & mocks',icon:<ClipboardList size={17}/>},{id:'plan',label:'Plan & targets',icon:<CalendarDays size={17}/>}]
  :[{id:'home',label:'Home',icon:<Home size={17}/>},{id:'subjects',label:'Subjects',icon:<BookOpen size={17}/>},{id:'exams',label:'Papers & marks',icon:<FileText size={17}/>},{id:'tasks',label:'Assignments',icon:<ListChecks size={17}/>},{id:'plan',label:'Week & timetable',icon:<CalendarDays size={17}/>}];
 const sec=NAV.some(n=>n.id===sec0)?sec0:'home';
 const on=(...a:string[])=>a.includes(sec);
 const goSec=(id:string)=>{setSec0(id);try{localStorage.setItem('mission-study-sec-v1',id)}catch{/* ignore */}};
 const toggleMini=()=>{setMini(v=>{try{localStorage.setItem('mission-study-mini-v1',v?'0':'1')}catch{/* ignore */}return!v})};
 const [tb,setTb]=useState(78);
 useEffect(()=>{const f=()=>setTb(document.querySelector('.topbar')?.getBoundingClientRect().height||78);f();window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f)},[]);
 const hr=new Date().getHours(),greet=hr<5?'Still up':hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const secLabel=NAV.find(n=>n.id===sec)?.label||'Home';
 const viewSwitch=<div className="sd-vs">{data.tracks.map(t=><button key={t.id} className={curView===t.id?'on':''} onClick={()=>setView(t.id)} title={t.name}><i>{t.name.slice(0,2).toUpperCase()}</i><span>{t.name}</span></button>)}<button className="add" onClick={()=>setNewOpen(v=>!v)} aria-label="Add a view"><i>+</i><span>New view</span></button></div>;
 return <div className="sd" style={{height:`calc(100dvh - ${tb}px)`}}>
  <aside className={'sd-side'+(mini?' mini':'')} aria-label="Nerd Alert navigation">
   <div className="sd-brand"><b>Nerd Alert!</b><button onClick={toggleMini} aria-label={mini?'Expand sidebar':'Collapse sidebar'}>{mini?<PanelLeftOpen size={16}/>:<PanelLeftClose size={16}/>}</button></div>
   <p className="sd-sl">VIEWS</p>{viewSwitch}
   {data.tracks.length>1&&<span className="sd-vact"><button onClick={renameTrack}>RENAME</button><button onClick={delTrack}>REMOVE</button></span>}
   <p className="sd-sl">{curTrack.name.toUpperCase()}</p>
   <nav className="sd-nav">{NAV.map(n=><button key={n.id} className={sec===n.id?'on':''} onClick={()=>goSec(n.id)} aria-current={sec===n.id?'page':undefined} title={n.label}>{n.icon}<span>{n.label}</span></button>)}</nav>
  </aside>
  <div className="sd-main">
  <header className="sd-head"><div><span>{sec==='home'?`${greet.toUpperCase()} · ${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}).toUpperCase()}`:curTrack.name.toUpperCase()}</span><h1>{sec==='home'?curTrack.name:secLabel}</h1></div>
   {running&&<div className="sd-timer" role="status"><i style={{background:running.color}}/><b>{running.name}</b><time>{String(Math.floor(el/3600)).padStart(2,'0')}:{String(Math.floor(el/60)%60).padStart(2,'0')}:{String(el%60).padStart(2,'0')}</time><button onClick={stopTimer}><Square size={13}/> STOP AND LOG</button><button className="ghost" onClick={()=>setTimer(null)} aria-label="Discard timer"><X size={14}/></button></div>}{sec==='home'&&<Illo/>}</header>
  <div className="sd-mviews">{viewSwitch}</div>
  {newOpen&&<div className="sd-inline sd-newview"><input className="grow" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTrack()} placeholder="Name, e.g. NEET, College, Olympiad" aria-label="View name"/><select value={newKind} onChange={e=>setNewKind(e.target.value as 'school'|'entrance')} aria-label="Layout"><option value="school">School / boards layout</option><option value="entrance">Entrance exam layout (JEE-style)</option></select><button onClick={addTrack}>CREATE</button></div>}
  {curTrack.kind==='entrance'?<Entrance goTo={goSec} sec={sec} data={data} setData={setData} track={curTrack} subs={subs} sessions={vSessions} weekKeys={weekKeys} logSession={logSession} startTimer={startTimer} timerOn={!!timer} addSubjects={(names:string[])=>setData(d=>({...d,subjects:[...d.subjects,...names.map((n,i)=>({id:uid(),name:n,track:curView,color:colors[(d.subjects.length+i)%colors.length],target:6}))]}))} delSub={delSub} patchSub={patchSub}/>:<>
  {on('home')&&<section className="sd-stats">
   <div><small>DAYS TO FIRST PAPER</small><b>{next?daysTo(next.date):'—'}</b><em>{next?`${subName_(next.subject)} · ${pdate(next.date)}`:'No exams added'}</em></div>
   <div><small>STUDIED TODAY</small><b>{fmt(todayMin)}</b></div>
   <div><small>THIS WEEK</small><b>{fmt(weekMin)}</b><em>of {fmt(targetMin)} target</em></div>
   <div><small>OPEN ASSIGNMENTS</small><b>{pending.length}</b><em>{pending.filter(t=>t.due&&t.due<today()).length} overdue</em></div>
   <div><small>AVERAGE MARKS</small><b>{avg===null?'—':avg+'%'}</b><em>{vMarks.length===1?'1 result':vMarks.length+' results'}</em></div>
  </section>}
  <div className={"sd-grid sec-"+sec}>
   {on('subjects')&&<section className="sd-p sd-w8"><div className="sd-h"><h2>Subjects</h2><button className="sd-link" onClick={()=>setManage(v=>!v)}>{manage?'DONE':'EDIT'}</button></div>
    <div className="sd-table"><div className="sd-tr sd-th"><span>SUBJECT</span><span>THIS WEEK</span><span>LAST STUDIED</span><span>LATEST MARK</span><span>SYLLABUS</span><span/></div>
     {!subs.length&&<p className="none" style={{padding:'12px 0'}}>No subjects in this view yet. Tap EDIT to add some.</p>}
     {subs.map(s=>{const mins=weekSessions.filter(x=>x.subject===s.id).reduce((n,x)=>n+x.minutes,0),p=Math.min(100,mins/(s.target*60)*100),ms=marksBy(s.id),last=lastStudied(s.id),nx=upcoming.find(e=>e.subject===s.id);
      return <div key={s.id}><div className="sd-tr"><span className="sd-sub"><i style={{background:s.color}}/>{s.name}</span><span><div className="sd-bar"><em style={{width:p+'%',background:s.color}}/></div><small>{fmt(mins)} / {s.target}h</small></span><span>{last?pdate(last):'—'}</span><span className="sd-mk">{ms.length?pct(ms[ms.length-1])+'%':'—'}{spark(ms)}{s.goal?<small>goal {s.goal}%</small>:null}</span><span>{manage?<span className="sd-edit"><input type="number" min="0" aria-label={s.name+' chapters done'} value={s.done??0} onChange={e=>patchSub(s.id,{done:Math.max(0,Number(e.target.value)||0)})}/>/<input type="number" min="0" aria-label={s.name+' total chapters'} value={s.total??0} onChange={e=>patchSub(s.id,{total:Math.max(0,Number(e.target.value)||0)})}/><input type="number" min="0" max="100" aria-label={s.name+' goal percent'} placeholder="goal %" value={s.goal??''} onChange={e=>patchSub(s.id,{goal:e.target.value===''?undefined:Math.min(100,Number(e.target.value))})}/></span>:s.total?<span className="sd-chap"><div className="sd-bar"><em style={{width:Math.min(100,(s.done||0)/s.total*100)+'%',background:s.color}}/></div><small><button onClick={()=>chap(s,-1)} aria-label={'One chapter less in '+s.name}>−</button> {s.done||0}/{s.total} ch <button onClick={()=>chap(s,1)} aria-label={'One chapter more in '+s.name}>+</button></small></span>:<small>set in EDIT</small>}</span><span className="sd-act">{manage?<button onClick={()=>delSub(s.id)} aria-label={'Remove '+s.name}><Trash2 size={13}/></button>:<><button onClick={()=>{setLogFor(logFor===s.id?null:s.id);setLn('')}}>LOG</button><button className="ghost" onClick={()=>startTimer(s.id)} disabled={!!timer} aria-label={'Start timer for '+s.name}><Play size={12}/></button></>}</span></div>
       {logFor===s.id&&<div className="sd-inline"><label>MINUTES<input type="number" min="1" value={lm} onChange={e=>setLm(e.target.value)}/></label><input className="grow" value={ln} onChange={e=>setLn(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveLog()} placeholder="What did you work on? (optional)" aria-label="What did you work on"/><button onClick={saveLog}>SAVE</button></div>}</div>})}
    </div>
    {manage&&<div className="sd-inline"><input className="grow" value={subName} onChange={e=>setSubName(e.target.value)} placeholder="New subject" aria-label="New subject"/><label>HRS / WEEK<input type="number" min="1" value={subTarget} onChange={e=>setSubTarget(e.target.value)}/></label><button onClick={addSub}>ADD</button></div>}
   </section>}
   {on('home','exams')&&<section className="sd-p sd-w4"><div className="sd-h"><h2>Papers</h2><button className={"sd-plus"+(openF==="exam"?" on":"")} onClick={()=>setOpenF(openF==="exam"?"":"exam")} aria-expanded={openF==="exam"} aria-label="Add to papers" title="Add"><Plus size={16}/></button></div>
    <ul className="sd-list">{upcoming.slice(0,8).map(e=>{const s=sub(e.subject);const d=daysTo(e.date);return <li key={e.id}><i style={{background:s?.color||'#999'}}/><div><b>{s?s.name:e.title}</b><small>{e.title===('CBSE Board Examination')?'Board exam':e.title} · {pdate(e.date)}</small></div><em className={d<=14?'soon':''}>{d===0?'Today':d+'d'}</em>{!e.id.startsWith('cbse-')&&<button onClick={()=>rm('exams',e.id)} aria-label="Remove exam"><Trash2 size={13}/></button>}</li>})}{!upcoming.length&&<li className="none">No upcoming papers.</li>}</ul>
    {openF==="exam"&&<div className="sd-inline col"><input autoFocus value={exT} onChange={e=>setExT(e.target.value)} placeholder="School test or exam" aria-label="Exam name"/><div className="row"><select value={exS||dflt} onChange={e=>setExS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input type="date" min="2027-01-01" max="2027-12-31" value={exD} onChange={e=>setExD(e.target.value)} aria-label="Date"/><button onClick={addExam}>ADD</button></div></div>}
   </section>}
   {on('home','tasks')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Assignments</h2><small>{pending.length} open</small><button className={"sd-plus"+(openF==="task"?" on":"")} onClick={()=>setOpenF(openF==="task"?"":"task")} aria-expanded={openF==="task"} aria-label="Add to assignments" title="Add"><Plus size={16}/></button></div>
    <ul className="sd-list">{pending.map(t=>{const od=t.due&&t.due<today();return <li key={t.id}><button className="sd-chk" onClick={()=>setData(d=>({...d,tasks:d.tasks.map(x=>x.id===t.id?{...x,done:true}:x)}))} aria-label={'Mark '+t.title+' done'}/><div><b>{t.title}</b><small>{subName_(t.subject)}{t.priority==='High'?' · high priority':t.priority==='Low'?' · low':''}</small></div><em className={od?'soon':''}>{t.due?pdate(t.due):'No date'}</em><button onClick={()=>rm('tasks',t.id)} aria-label="Delete"><Trash2 size={13}/></button></li>})}{!pending.length&&<li className="none">Nothing open.</li>}</ul>
    {openF==="task"&&<div className="sd-inline col"><input autoFocus value={taskT} onChange={e=>setTaskT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTask()} placeholder="Add an assignment or revision task" aria-label="Task"/><div className="row"><select value={taskS||dflt} onChange={e=>setTaskS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><select value={taskP} onChange={e=>setTaskP(e.target.value as 'High'|'Medium'|'Low')} aria-label="Priority"><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select><input type="date" min="2027-01-01" max="2027-12-31" value={taskD} onChange={e=>setTaskD(e.target.value)} aria-label="Due date"/><button onClick={addTask}>ADD</button></div></div>}
   </section>}
   {on('exams')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Marks</h2><small>{vMarks.length} {vMarks.length===1?'result':'results'}</small><button className={"sd-plus"+(openF==="mark"?" on":"")} onClick={()=>setOpenF(openF==="mark"?"":"mark")} aria-expanded={openF==="mark"} aria-label="Add to marks" title="Add"><Plus size={16}/></button></div>
    <ul className="sd-list">{[...vMarks].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(m=><li key={m.id}><i style={{background:sub(m.subject)?.color||'#999'}}/><div><b>{m.exam}</b><small>{subName_(m.subject)} · {pdate(m.date)}</small></div><em>{m.score}/{m.outOf} · {pct(m)}%</em><button onClick={()=>rm('marks',m.id)} aria-label="Delete"><Trash2 size={13}/></button></li>)}{!vMarks.length&&<li className="none">No results yet.</li>}</ul>
    {openF==="mark"&&<div className="sd-inline col"><div className="row"><select value={mS||dflt} onChange={e=>setMS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input autoFocus className="grow" value={mE} onChange={e=>setME(e.target.value)} placeholder="Test, e.g. Unit Test 1" aria-label="Test"/></div><div className="row"><input type="number" min="0" value={mSc} onChange={e=>setMSc(e.target.value)} placeholder="Score" aria-label="Score"/><input type="number" min="1" value={mOut} onChange={e=>setMOut(e.target.value)} placeholder="Out of" aria-label="Out of"/><input type="date" min="2027-01-01" max="2027-12-31" value={mD} onChange={e=>setMD(e.target.value)} aria-label="Date"/><button onClick={addMark}>ADD</button></div></div>}
   </section>}
   {on('home','plan')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>This week</h2><small>{fmt(weekMin)}</small></div>
    <div className="sd-days">{weekKeys.map((k,i)=><div key={k} style={hideOutsideYear(k)} className={k===today()?'now':''}><div className="col" title={fmt(perDay[i])}><em style={{height:Math.max(2,perDay[i]/maxDay*100)+'%'}}/></div><small>{['M','T','W','T','F','S','S'][i]}</small><b>{perDay[i]?fmt(perDay[i]):''}</b></div>)}</div>
    <div className="sd-h sub"><h2>Recent sessions</h2></div>
    <ul className="sd-list">{recent.map(s=><li key={s.id}><i style={{background:sub(s.subject)?.color||'#999'}}/><div><b>{subName_(s.subject)}</b><small>{pdate(s.date)}{s.note?' · '+s.note:''}</small></div><em>{fmt(s.minutes)}</em><button onClick={()=>rm('sessions',s.id)} aria-label="Delete session"><Trash2 size={13}/></button></li>)}{!recent.length&&<li className="none">Nothing logged yet. Use LOG or the play button on a subject.</li>}</ul>
   </section>}
   {on('plan')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Weekly timetable</h2><button className={"sd-plus"+(openF==="slot"?" on":"")} onClick={()=>setOpenF(openF==="slot"?"":"slot")} aria-expanded={openF==="slot"} aria-label="Add to weekly timetable" title="Add"><Plus size={16}/></button></div>
    {DAYS.filter(d=>sortedSlots.some(s=>s.day===d)).map(d=><div key={d} className={'sd-day'+(d===todayName?' now':'')}><b>{d.slice(0,3).toUpperCase()}</b><div>{sortedSlots.filter(s=>s.day===d).map(s=><span key={s.id} style={{borderColor:sub(s.subject)?.color}}>{s.time} · {subName_(s.subject)}{s.topic?` — ${s.topic}`:''}<button onClick={()=>rm('slots',s.id)} aria-label="Remove block"><X size={11}/></button></span>)}</div></div>)}
    {!vSlots.length&&<p className="none">No study blocks yet.</p>}
    {openF==="slot"&&<div className="sd-inline col"><div className="row"><select value={slD} onChange={e=>setSlD(e.target.value)} aria-label="Day">{DAYS.map(d=><option key={d}>{d}</option>)}</select><input autoFocus type="time" value={slT} onChange={e=>setSlT(e.target.value)} aria-label="Time"/><select value={slS||dflt} onChange={e=>setSlS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div><div className="row"><input className="grow" value={slP} onChange={e=>setSlP(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addSlot()} placeholder="Topic" aria-label="Topic"/><button onClick={addSlot}>ADD</button></div></div>}
   </section>}
  </div>
  </>}
  </div>
 </div>;
}
