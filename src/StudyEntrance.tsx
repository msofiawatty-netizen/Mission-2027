import { hideOutsideYear } from './date';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { Plus, Trash2, Play } from 'lucide-react';
import { awardXp } from './xp';
import { type Data,type Subject,type Session,type Track,type Chapter,type Ticks,type Mistake,ticksOf,REV,addDays,uid,today,fmt,pdate,daysTo } from './studyShared';

const COLS:[keyof Ticks,string][]=[['learned','Learned'],['revised','Revised'],['m1','Mock 1'],['m2','Mock 2']];
type P={goTo:(id:string)=>void;sec:string;data:Data;setData:Dispatch<SetStateAction<Data>>;track:Track;subs:Subject[];sessions:Session[];weekKeys:string[];logSession:(s:string,m:number,n:string)=>void;startTimer:(id:string)=>void;timerOn:boolean;addSubjects:(n:string[])=>void;delSub:(id:string)=>void;patchSub:(id:string,p:Partial<Subject>)=>void};

export function Entrance({goTo,sec,data,setData,track,subs,sessions,weekKeys,logSession,startTimer,timerOn,addSubjects,delSub,patchSub}:P){
 const on=(...a:string[])=>a.includes(sec);
 const [openF,setOpenF]=useState('');
 useEffect(()=>{setOpenF('')},[data.chapters.length,data.practice.length,data.mocks.length,data.mistakes.length,data.revise.length]);
 const ids=subs.map(s=>s.id),inV=(id:string)=>ids.includes(id);
 const sub=(id:string)=>subs.find(s=>s.id===id);
 const nm=(id:string)=>sub(id)?.name||'—';
 const dflt=subs[0]?.id||'';
 const [manage,setManage]=useState(false),[subName,setSubName]=useState('');
 const [logFor,setLogFor]=useState<string|null>(null),[lm,setLm]=useState('60'),[ln,setLn]=useState('');
 const [chS,setChS]=useState<string>('all'),[chN,setChN]=useState('');
 const [pS,setPS]=useState(''),[pSolved,setPSolved]=useState(''),[pRight,setPRight]=useState(''),[pCh,setPCh]=useState('');
 const [mN,setMN]=useState(''),[mD,setMD]=useState(today()),[mSc,setMSc]=useState(''),[mOut,setMOut]=useState('300'),[mPc,setMPc]=useState('');
 const [rS,setRS]=useState(''),[rT,setRT]=useState('');
 const chapters=data.chapters.filter(c=>inV(c.subject));
 const practice=data.practice.filter(x=>inV(x.subject));
 const mocks=data.mocks.filter(m=>m.track===track.id).sort((a,b)=>a.date.localeCompare(b.date));
 const revise=data.revise.filter(x=>inV(x.subject));
 const wk=practice.filter(x=>weekKeys.includes(x.date));
 const wkSolved=wk.reduce((n,x)=>n+x.solved,0),wkRight=wk.reduce((n,x)=>n+x.correct,0);
 const mp=(m:{score:number;outOf:number})=>Math.round(m.score/m.outOf*100);
 const lastM=mocks[mocks.length-1],best=mocks.length?Math.max(...mocks.map(mp)):null;
 const perDay=weekKeys.map(k=>sessions.filter(x=>x.date===k).reduce((n,x)=>n+x.minutes,0)),maxDay=Math.max(60,...perDay);
 const weekMin=perDay.reduce((a,b)=>a+b,0);
 const setTrack=(p:Partial<Track>)=>setData(d=>({...d,tracks:d.tracks.map(t=>t.id===track.id?{...t,...p}:t)}));
 const chDone=(id:string)=>chapters.filter(c=>c.subject===id&&ticksOf(c).revised).length;
 const chAll=(id:string)=>chapters.filter(c=>c.subject===id).length;
 const acc=(id:string)=>{const xs=practice.filter(x=>x.subject===id);const a=xs.reduce((n,x)=>n+x.solved,0);return a?Math.round(xs.reduce((n,x)=>n+x.correct,0)/a*100):null};
 const addChapters=()=>{const names=chN.split('\n').map(x=>x.trim()).filter(Boolean);const sid=chS==='all'?dflt:chS;if(!names.length||!sid)return;setData(d=>({...d,chapters:[...d.chapters,...names.map(n=>({id:uid(),subject:sid,name:n,status:0 as const}))]}));setChN('')};
 const tick=(c:Chapter,k:keyof Ticks)=>setData(d=>({...d,chapters:d.chapters.map(x=>{if(x.id!==c.id)return x;const nt={...ticksOf(x),[k]:!ticksOf(x)[k]};return {...x,t:nt,...(k==='learned'&&nt.learned&&!x.learnedOn?{learnedOn:today(),revDone:0}:{})}})}));
 const PR=[undefined,'H','M','L'] as const;
 const cyclePr=(c:Chapter)=>setData(d=>({...d,chapters:d.chapters.map(x=>x.id===c.id?{...x,priority:PR[(PR.indexOf(x.priority)+1)%4]}:x)}));
 const dueRevs=chapters.filter(c=>ticksOf(c).learned&&c.learnedOn&&(c.revDone||0)<REV.length&&addDays(c.learnedOn,REV[c.revDone||0])<=today()).sort((a,b)=>(a.learnedOn||'').localeCompare(b.learnedOn||''));
 const reviewed=(c:Chapter)=>setData(d=>({...d,chapters:d.chapters.map(x=>x.id===c.id?{...x,revDone:(x.revDone||0)+1}:x)}));
 const backlog=chapters.filter(c=>c.priority==='H'&&!ticksOf(c).learned);
 const dailyQ=track.dailyQ||10,todaySolved=practice.filter(x=>x.date===today()).reduce((n,x)=>n+x.solved,0);
 const openRev=revise.filter(x=>!x.done);
 const mistakes=data.mistakes.filter(m=>inV(m.subject));
 const [kS,setKS]=useState(''),[kC,setKC]=useState(''),[kR,setKR]=useState<Mistake['reason']>('concept'),[kN,setKN]=useState('');
 const addMistake=()=>{const sid=kS||dflt;if(!sid||!kC.trim())return;setData(d=>({...d,mistakes:[...d.mistakes,{id:uid(),subject:sid,chapter:kC.trim(),reason:kR,note:kN.trim(),date:today()}]}));setKC('');setKN('')};
 const weak=Object.values(mistakes.filter(m=>!m.redone).reduce<Record<string,{k:string;n:number;s:string}>>((a,m)=>{const k=m.subject+'|'+m.chapter.toLowerCase();a[k]=a[k]||{k:m.chapter,n:0,s:m.subject};a[k].n++;return a},{})).sort((a,b)=>b.n-a.n).slice(0,5);
 const wkMist=mistakes.filter(m=>weekKeys.includes(m.date)),why=(r:Mistake['reason'])=>wkMist.filter(m=>m.reason===r).length;
 const wkMocks=mocks.filter(m=>weekKeys.includes(m.date));
 const focusKey=weekKeys[0],focus=(track.focus||{})[focusKey]||'';
 const doNow=[
  {done:!dueRevs.length,t:dueRevs.length?`Revise ${dueRevs.length} chapter${dueRevs.length>1?'s':''} due`:'No revisions due',s:dueRevs[0]?`${dueRevs[0].name} first`:'You are caught up',go:'home'},
  {done:todaySolved>=dailyQ,t:`Solve ${dailyQ} questions`,s:`${Math.min(todaySolved,dailyQ)}/${dailyQ} today`,go:'practice'},
  {done:!openRev.length,t:openRev.length?`${openRev.length} weak topic${openRev.length>1?'s':''} to revisit`:'Revise list clear',s:openRev[0]?.text||'Nothing pending',go:'tests'},
  {done:!backlog.length,t:backlog.length?`${backlog.length} high-priority chapter${backlog.length>1?'s':''} not learned`:'No priority backlog',s:backlog[0]?.name||'Mark chapters High to track them',go:'learn'}];
 const addPractice=()=>{const n=Number(pSolved),ok=Number(pRight||0);const sid=pS||dflt;if(!sid||!(n>0)||ok<0||ok>n)return;const id=uid();setData(d=>({...d,practice:[...d.practice,{id,subject:sid,date:today(),solved:n,correct:ok,chapter:pCh.trim()||undefined}]}));awardXp(Math.floor(n/20)*5,`practice:${id}`,'Practice questions',today());setPSolved('');setPRight('');setPCh('')};
 const addMock=()=>{const sc=Number(mSc),out=Number(mOut),pc=mPc===''?undefined:Number(mPc);if(!mN.trim()||!Number.isFinite(sc)||!(out>0)||sc>out)return;const id=uid();setData(d=>({...d,mocks:[...d.mocks,{id,track:track.id,name:mN.trim(),date:mD,score:sc,outOf:out,percentile:pc}]}));awardXp(25,`mock:${id}`,'Mock test',mD);setMN('');setMSc('');setMPc('')};
 const addRev=()=>{if(!rT.trim())return;setData(d=>({...d,revise:[...d.revise,{id:uid(),subject:rS||dflt,text:rT.trim(),done:false}]}));setRT('')};
 const rm=(f:'chapters'|'practice'|'mocks'|'revise',id:string)=>setData(d=>({...d,[f]:(d[f] as {id:string}[]).filter(x=>x.id!==id)}));
 const saveLog=()=>{if(!logFor)return;logSession(logFor,Math.max(1,Number(lm)||0),ln.trim());setLogFor(null);setLn('')};
 const gap=lastM&&track.targetPct?track.targetPct-mp(lastM):null;
 const spark=()=>{if(mocks.length<2)return null;const pts=mocks.slice(-10).map(mp);const lo=Math.min(...pts),hi=Math.max(...pts),r=Math.max(5,hi-lo);const d=pts.map((v,i)=>`${i?'L':'M'}${i/(pts.length-1)*120+2},${34-((v-lo)/r)*28}`).join(' ');return <svg viewBox="0 0 124 38" className="sd-spark big" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2"/></svg>};
 const shownCh=chapters.filter(c=>chS==='all'||c.subject===chS);
 return <>
  {on('home')&&<section className="sd-now" aria-label="Do this now"><div className="sd-nowh"><b>Do this now</b><small>{doNow.filter(x=>x.done).length}/{doNow.length} clear</small></div><div className="sd-nowg">{doNow.map((x,i)=><button key={i} className={x.done?'done':''} onClick={()=>x.go!=='home'&&goTo(x.go)}><i>{x.done?'✓':i+1}</i><div><b>{x.t}</b><small>{x.s}</small></div></button>)}</div></section>}
  {on('home')&&<section className="sd-stats">
   <div><small>DAYS TO EXAM</small><b>{track.examDate?Math.max(0,daysTo(track.examDate)):'—'}</b><em>{track.examDate?pdate(track.examDate):'Set the date in Targets'}</em></div>
   <div><small>MOCKS TAKEN</small><b>{mocks.length}</b><em>{best===null?'None yet':`best ${best}%`}</em></div>
   <div><small>LATEST MOCK</small><b>{lastM?mp(lastM)+'%':'—'}</b><em>{lastM?`${lastM.score}/${lastM.outOf}${lastM.percentile!==undefined?` · ${lastM.percentile} percentile`:''}`:'Add one below'}</em></div>
   <div><small>QUESTIONS THIS WEEK</small><b>{wkSolved}</b><em>{wkSolved?`${Math.round(wkRight/wkSolved*100)}% correct`:'Log a practice set'}</em></div>
   <div><small>STUDIED THIS WEEK</small><b>{fmt(weekMin)}</b><em>{chapters.filter(c=>ticksOf(c).revised).length}/{chapters.length} chapters revised</em></div>
  </section>}
  <div className={"sd-grid sec-"+sec}>
   {on('home','learn')&&<section className="sd-p sd-w8 sd-wide"><div className="sd-h"><h2>Subjects</h2><button className="sd-link" onClick={()=>setManage(v=>!v)}>{manage?'DONE':'EDIT'}</button></div>
    {!subs.length&&<div className="sd-inline"><span className="none">No subjects yet.</span><button onClick={()=>addSubjects(['Physics','Chemistry','Mathematics'])}>ADD PHYSICS, CHEMISTRY, MATHS</button></div>}
    {!!subs.length&&<div className="sd-tr sd-e sd-th"><span>SUBJECT</span><span>THIS WEEK</span><span>CHAPTERS</span><span>ACCURACY</span><span/></div>}
    {subs.map(s=>{const mins=sessions.filter(x=>x.subject===s.id&&weekKeys.includes(x.date)).reduce((n,x)=>n+x.minutes,0),p=Math.min(100,mins/(s.target*60)*100),a=acc(s.id),n=chAll(s.id);
     return <div key={s.id}><div className="sd-tr sd-e"><span className="sd-sub"><i style={{background:s.color}}/>{s.name}</span><span><div className="sd-bar"><em style={{width:p+'%',background:s.color}}/></div><small>{fmt(mins)} / {s.target}h</small></span><span><div className="sd-bar"><em style={{width:(n?chDone(s.id)/n*100:0)+'%',background:s.color}}/></div><small>{chDone(s.id)}/{n} revised</small></span><span className="sd-mk">{a===null?'—':a+'%'}</span><span className="sd-act">{manage?<button onClick={()=>delSub(s.id)} aria-label={'Remove '+s.name}><Trash2 size={13}/></button>:<><button onClick={()=>{setLogFor(logFor===s.id?null:s.id);setLn('')}}>LOG</button><button className="ghost" onClick={()=>startTimer(s.id)} disabled={timerOn} aria-label={'Start timer for '+s.name}><Play size={12}/></button></>}</span></div>
      {manage&&<div className="sd-inline"><label>HRS / WEEK<input type="number" min="1" value={s.target} onChange={e=>patchSub(s.id,{target:Math.max(1,Number(e.target.value)||1)})}/></label></div>}
      {logFor===s.id&&<div className="sd-inline"><label>MINUTES<input type="number" min="1" value={lm} onChange={e=>setLm(e.target.value)}/></label><input className="grow" value={ln} onChange={e=>setLn(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveLog()} placeholder="What did you work on? (optional)" aria-label="What did you work on"/><button onClick={saveLog}>SAVE</button></div>}</div>})}
    {manage&&<div className="sd-inline"><input className="grow" value={subName} onChange={e=>setSubName(e.target.value)} placeholder="New subject" aria-label="New subject"/><button onClick={()=>{if(subName.trim()){addSubjects([subName.trim()]);setSubName('')}}}>ADD</button></div>}
   </section>}
   {on('home','plan')&&<section className="sd-p sd-w4"><div className="sd-h"><h2>Targets</h2></div>
    <div className="sd-form"><label>EXAM DATE<input type="date" min="2027-01-01" max="2027-12-31" value={track.examDate||''} onChange={e=>setTrack({examDate:e.target.value||undefined})}/></label><label>QUESTIONS A DAY<input type="number" min="1" value={track.dailyQ??10} onChange={e=>setTrack({dailyQ:Math.max(1,Number(e.target.value)||1)})}/></label><label>TARGET SCORE %<input type="number" min="1" max="100" value={track.targetPct??''} onChange={e=>setTrack({targetPct:e.target.value===''?undefined:Math.min(100,Number(e.target.value))})}/></label></div>
    <p className="sd-note">{gap===null?'Add a target and a mock to see the gap.':gap>0?`${gap} points to go from your latest mock.`:'Latest mock is at or above target.'}</p>
   </section>}
   {on('learn')&&<section className="sd-p sd-w8"><div className="sd-h"><h2>Chapters</h2><small>{chapters.length} total</small><button className={"sd-plus"+(openF==="chap"?" on":"")} onClick={()=>setOpenF(openF==="chap"?"":"chap")} aria-expanded={openF==="chap"} aria-label="Add to chapters" title="Add"><Plus size={16}/></button></div>
    <div className="sd-views sm"><button className={chS==='all'?'on':''} onClick={()=>setChS('all')}>All</button>{subs.map(s=><button key={s.id} className={chS===s.id?'on':''} onClick={()=>setChS(s.id)}>{s.name}</button>)}</div>
    {!!shownCh.length&&<div className="sd-chh"><span/><b>Priority</b>{COLS.map(([k,l])=><b key={k}>{l}</b>)}<span/></div>}
    <ul className="sd-list sd-scroll">{shownCh.map(c=>{const t=ticksOf(c);return <li key={c.id} className="sd-ch"><i style={{background:sub(c.subject)?.color}}/><div><b>{c.name}</b><small>{nm(c.subject)}</small></div><button className={'sd-pr p'+(c.priority||'')} onClick={()=>cyclePr(c)} aria-label={`${c.name} priority: ${c.priority==='H'?'high':c.priority==='M'?'medium':c.priority==='L'?'low':'none'}. Tap to change`}>{c.priority||'–'}</button>{COLS.map(([k,l])=><button key={k} className={'sd-chk'+(t[k]?' on':'')} onClick={()=>tick(c,k)} aria-label={`${c.name}: ${l}`} aria-pressed={!!t[k]}/>)}<button onClick={()=>rm('chapters',c.id)} aria-label="Delete chapter"><Trash2 size={13}/></button></li>})}{!shownCh.length&&<li className="none">No chapters yet. Paste a list below, one per line.</li>}</ul>
    {openF==="chap"&&<div className="sd-inline col"><textarea autoFocus value={chN} onChange={e=>setChN(e.target.value)} placeholder="Add chapters, one per line" rows={2} aria-label="Chapters"/><div className="row"><button onClick={addChapters} disabled={!subs.length}>ADD TO {(chS==='all'?nm(dflt):nm(chS)).toUpperCase()}</button></div></div>}
   </section>}
   {on('practice')&&<section className="sd-p sd-w4"><div className="sd-h"><h2>Practice</h2><small>{wkSolved} this week</small><button className={"sd-plus"+(openF==="prac"?" on":"")} onClick={()=>setOpenF(openF==="prac"?"":"prac")} aria-expanded={openF==="prac"} aria-label="Add to practice" title="Add"><Plus size={16}/></button></div>
    <ul className="sd-list">{[...practice].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(x=><li key={x.id}><i style={{background:sub(x.subject)?.color}}/><div><b>{x.solved} questions</b><small>{nm(x.subject)} · {pdate(x.date)}{x.chapter?' · '+x.chapter:''}</small></div><em>{Math.round(x.correct/x.solved*100)}%</em><button onClick={()=>rm('practice',x.id)} aria-label="Delete"><Trash2 size={13}/></button></li>)}{!practice.length&&<li className="none">Nothing logged yet.</li>}</ul>
    {openF==="prac"&&<div className="sd-inline col"><div className="row"><select value={pS||dflt} onChange={e=>setPS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input autoFocus value={pCh} onChange={e=>setPCh(e.target.value)} placeholder="Chapter (optional)" aria-label="Chapter"/></div><div className="row"><input type="number" min="1" value={pSolved} onChange={e=>setPSolved(e.target.value)} placeholder="Solved" aria-label="Solved"/><input type="number" min="0" value={pRight} onChange={e=>setPRight(e.target.value)} placeholder="Correct" aria-label="Correct"/><button onClick={addPractice}>ADD</button></div></div>}
   </section>}
   {on('tests')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Mistakes journal</h2><small>{mistakes.filter(m=>!m.redone).length} to redo</small><button className={"sd-plus"+(openF==="mist"?" on":"")} onClick={()=>setOpenF(openF==="mist"?"":"mist")} aria-expanded={openF==="mist"} aria-label="Add to mistakes journal" title="Add"><Plus size={16}/></button></div>
    {!!weak.length&&<div className="sd-weak"><small>WEAKEST CHAPTERS</small>{weak.map(w=><span key={w.s+w.k}><i style={{background:sub(w.s)?.color}}/>{w.k}<b>{w.n}</b></span>)}</div>}
    <ul className="sd-list sd-scroll">{[...mistakes].reverse().slice(0,12).map(m=><li key={m.id}><button className={'sd-chk'+(m.redone?' on':'')} onClick={()=>setData(d=>({...d,mistakes:d.mistakes.map(x=>x.id===m.id?{...x,redone:!x.redone}:x)}))} aria-label={(m.redone?'Mark not redone: ':'Mark redone: ')+m.chapter}/><div><b style={m.redone?{textDecoration:'line-through',opacity:.5}:undefined}>{m.chapter}</b><small>{nm(m.subject)} · {m.reason==='concept'?'concept gap':m.reason==='silly'?'silly mistake':'time pressure'}{m.note?' · '+m.note:''}</small></div><button onClick={()=>setData(d=>({...d,mistakes:d.mistakes.filter(x=>x.id!==m.id)}))} aria-label="Delete mistake"><Trash2 size={13}/></button></li>)}{!mistakes.length&&<li className="none">After each mock, log what you got wrong and why.</li>}</ul>
    {openF==="mist"&&<div className="sd-inline col"><div className="row"><select value={kS||dflt} onChange={e=>setKS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input autoFocus className="grow" value={kC} onChange={e=>setKC(e.target.value)} placeholder="Chapter or topic" aria-label="Mistake chapter"/></div><div className="row"><select value={kR} onChange={e=>setKR(e.target.value as Mistake['reason'])} aria-label="Reason"><option value="concept">Concept gap</option><option value="silly">Silly mistake</option><option value="time">Time pressure</option></select><input className="grow" value={kN} onChange={e=>setKN(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addMistake()} placeholder="Note (optional)" aria-label="Mistake note"/><button onClick={addMistake}>ADD</button></div></div>}
   </section>}
   {on('tests')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Mock tests</h2>{spark()}<button className={"sd-plus"+(openF==="mock"?" on":"")} onClick={()=>setOpenF(openF==="mock"?"":"mock")} aria-expanded={openF==="mock"} aria-label="Add to mock tests" title="Add"><Plus size={16}/></button></div>
    <ul className="sd-list">{[...mocks].reverse().slice(0,6).map(m=><li key={m.id}><div><b>{m.name}</b><small>{pdate(m.date)}{m.percentile!==undefined?` · ${m.percentile} percentile`:''}</small></div><em>{m.score}/{m.outOf} · {mp(m)}%</em><button onClick={()=>rm('mocks',m.id)} aria-label="Delete mock"><Trash2 size={13}/></button></li>)}{!mocks.length&&<li className="none">No mocks yet.</li>}</ul>
    {openF==="mock"&&<div className="sd-inline col"><div className="row"><input autoFocus className="grow" value={mN} onChange={e=>setMN(e.target.value)} placeholder="Test name, e.g. Full mock 1" aria-label="Mock name"/><input type="date" min="2027-01-01" max="2027-12-31" value={mD} onChange={e=>setMD(e.target.value)} aria-label="Date"/></div><div className="row"><input type="number" value={mSc} onChange={e=>setMSc(e.target.value)} placeholder="Score" aria-label="Score"/><input type="number" min="1" value={mOut} onChange={e=>setMOut(e.target.value)} placeholder="Out of" aria-label="Out of"/><input type="number" min="0" max="100" value={mPc} onChange={e=>setMPc(e.target.value)} placeholder="Percentile" aria-label="Percentile"/><button onClick={addMock}>ADD</button></div></div>}
   </section>}
   {on('home')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Revisions due</h2><small>days 1 · 3 · 7 · 15 · 30</small></div>
    <ul className="sd-list">{dueRevs.map(c=><li key={c.id}><i style={{background:sub(c.subject)?.color}}/><div><b>{c.name}</b><small>{nm(c.subject)} · review {(c.revDone||0)+1} of {REV.length}</small></div><button className="sd-go" onClick={()=>reviewed(c)}>REVIEWED</button></li>)}{!dueRevs.length&&<li className="none">Nothing due. Tick Learned on a chapter and its reviews appear here.</li>}</ul>
   </section>}
   {on('home')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Backlog</h2><small>high priority, not learned</small></div>
    <ul className="sd-list">{backlog.map(c=><li key={c.id}><i style={{background:sub(c.subject)?.color}}/><div><b>{c.name}</b><small>{nm(c.subject)}</small></div></li>)}{!backlog.length&&<li className="none">Tap the priority tag on a chapter in Learn to mark it High.</li>}</ul>
   </section>}
   {on('home','tests')&&<section className="sd-p sd-w6"><div className="sd-h"><h2>Revise list</h2><small>{revise.filter(x=>!x.done).length} open</small><button className={"sd-plus"+(openF==="rev"?" on":"")} onClick={()=>setOpenF(openF==="rev"?"":"rev")} aria-expanded={openF==="rev"} aria-label="Add to revise list" title="Add"><Plus size={16}/></button></div>
    <ul className="sd-list">{revise.map(x=><li key={x.id}><button className={'sd-chk'+(x.done?' on':'')} onClick={()=>setData(d=>({...d,revise:d.revise.map(y=>y.id===x.id?{...y,done:!y.done}:y)}))} aria-label={(x.done?'Reopen ':'Mark done: ')+x.text}/><div><b style={x.done?{textDecoration:'line-through',opacity:.5}:undefined}>{x.text}</b><small>{nm(x.subject)}</small></div><button onClick={()=>rm('revise',x.id)} aria-label="Delete"><Trash2 size={13}/></button></li>)}{!revise.length&&<li className="none">Mistakes and weak topics to revisit go here.</li>}</ul>
    {openF==="rev"&&<div className="sd-inline col"><input autoFocus value={rT} onChange={e=>setRT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addRev()} placeholder="Weak topic or mistake to revisit" aria-label="Revise item"/><div className="row"><select value={rS||dflt} onChange={e=>setRS(e.target.value)} aria-label="Subject">{subs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button onClick={addRev}>ADD</button></div></div>}
   </section>}
   {on('plan')&&<section className="sd-p sd-w12"><div className="sd-h"><h2>Weekly review</h2><small>week of {pdate(focusKey)}</small></div>
    <div className="sd-rev"><div><small>STUDY TIME</small><b>{fmt(weekMin)}</b><em>of {fmt(subs.reduce((n,x)=>n+x.target*60,0))} target</em></div><div><small>QUESTIONS</small><b>{wkSolved}</b><em>{wkSolved?Math.round(wkRight/wkSolved*100)+'% correct':'none logged'}</em></div><div><small>MOCKS</small><b>{wkMocks.length}</b><em>{wkMocks.length?`latest ${mp(wkMocks[wkMocks.length-1])}%`:'none this week'}</em></div><div><small>MISTAKES</small><b>{wkMist.length}</b><em>{why('concept')} concept · {why('silly')} silly · {why('time')} time</em></div></div>
    {!!weak.length&&<p className="sd-note">Weakest right now: {weak.slice(0,3).map(w=>w.k).join(', ')}.</p>}
    <label className="sd-fl">NEXT WEEK'S FOCUS<textarea rows={2} value={focus} onChange={e=>setTrack({focus:{...(track.focus||{}),[focusKey]:e.target.value}})} placeholder="What will you fix or finish? e.g. Rotational motion revision, 2 full mocks"/></label>
   </section>}
   {on('home','plan')&&<section className="sd-p sd-w12"><div className="sd-h"><h2>This week</h2><small>{fmt(weekMin)}</small></div>
    <div className="sd-days">{weekKeys.map((k,i)=><div key={k} style={hideOutsideYear(k)} className={k===today()?'now':''}><div className="col" title={fmt(perDay[i])}><em style={{height:Math.max(2,perDay[i]/maxDay*100)+'%'}}/></div><small>{['M','T','W','T','F','S','S'][i]}</small><b>{perDay[i]?fmt(perDay[i]):''}</b></div>)}</div>
   </section>}
  </div>
 </>;
}
