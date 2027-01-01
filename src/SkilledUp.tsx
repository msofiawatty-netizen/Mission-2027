import { useEffect, useRef, useState } from 'react';
import { Camera, Check, ChevronLeft, ChevronRight, LayoutGrid, Plus, Trash2, X } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';
import MissionImage from './MissionImage';
import { storeMissionImage } from './media';
import { LIB, artSrc, hasArt, guess, pickArt } from './stampArt';

type Project={id:string;title:string;date:string;start?:string;art?:string;note?:string;photo?:string;planned?:boolean};
type Skill={id:string;name:string;color:string;since:string;projects:Project[]};
const KEY='mission-skillbook-v1';
const COLORS=['#D9694F','#E3B04B','#9DB38A','#5F8FC4','#6E9A5B','#E58F7A','#B5452F','#8C4A5E','#F0B58A','#C6D36B','#A5BCD6','#F5EFC6'];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const pretty=(s:string)=>s?new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';
const load=():Skill[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
function shrink(file:File):Promise<string>{return storeMissionImage(file)}

export default function SkilledUp(){
 const [skills,setSkills]=useState<Skill[]>(load);
 const [idx,setIdx]=useState(0),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]);
 const touch=useRef(0);
 const [all,setAll]=useState(false),[addOpen,setAddOpen]=useState(false);
 useEffect(()=>{setAddOpen(false)},[skills.reduce((n,k)=>n+k.projects.length,0),idx]);
 const [pTitle,setPTitle]=useState(''),[pPlanned,setPPlanned]=useState(false),[pPhoto,setPPhoto]=useState('');
 const [view,setView]=useState<{sid:string;pid:string}|null>(null);
 const file=useRef<HTMLInputElement>(null);
 useEffect(()=>{safeSet(KEY,JSON.stringify(skills))},[skills]);
 const done=(s:Skill)=>s.projects.filter(p=>!p.planned);
 const totalDone=skills.reduce((n,s)=>n+done(s).length,0),totalSoon=skills.reduce((n,s)=>n+s.projects.length-done(s).length,0);
 const pages=skills.length+1,at=Math.min(idx,pages-1),open=skills[at]||null,go=(d:number)=>setIdx(i=>Math.max(0,Math.min(pages-1,Math.min(i,pages-1)+d)));
 useEffect(()=>{const k=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(t&&/INPUT|TEXTAREA/.test(t.tagName))return;if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[pages]);
 const addSkill=()=>{const n=name.trim();if(!n)return;const s:Skill={id:crypto.randomUUID(),name:n,color,since:today(),projects:[]};setSkills(v=>[...v,s]);setName('');setIdx(skills.length)};
 const patch=(sid:string,fn:(s:Skill)=>Skill)=>setSkills(v=>v.map(s=>s.id===sid?fn(s):s));
 const addProject=()=>{if(!open||!pTitle.trim())return;const p:Project={id:crypto.randomUUID(),title:pTitle.trim(),date:today(),art:pickArt(pTitle.trim(),open.name,open.projects.map(q=>q.art)),planned:pPlanned||undefined,photo:pPhoto||undefined};patch(open.id,s=>({...s,projects:[...s.projects,p]}));if(!p.planned)awardXp(25,`skill-project:${p.id}`,'Skilled Up project completed',p.date);setPTitle('');setPPhoto('');setPPlanned(false)};
 const markDone=(sid:string,pid:string)=>{patch(sid,s=>({...s,projects:s.projects.map(p=>p.id===pid?{...p,planned:undefined,date:today()}:p)}));awardXp(25,`skill-project:${pid}`,'Skilled Up project completed',today())};
 const removeProject=(sid:string,pid:string)=>{patch(sid,s=>({...s,projects:s.projects.filter(p=>p.id!==pid)}));setView(null)};
 const removeSkill=(sid:string)=>{if(!window.confirm('Remove this skill and its projects?'))return;setSkills(v=>v.filter(s=>s.id!==sid));setIdx(i=>Math.max(0,i-1))};
 const edit=(sid:string,pid:string,ch:Partial<Project>)=>patch(sid,s=>({...s,projects:s.projects.map(p=>p.id===pid?{...p,...ch}:p)}));
 const span=(p:Project)=>p.planned?(p.start?'starts '+pretty(p.start):'coming soon'):(p.start&&p.start!==p.date?pretty(p.start)+' → '+pretty(p.date):pretty(p.date));
 const photoIn=useRef<HTMLInputElement>(null);
 const viewing=view?skills.find(s=>s.id===view.sid)?.projects.find(p=>p.id===view.pid)||null:null;
 const viewSkill=view?skills.find(s=>s.id===view.sid)||null:null;
 const card=(s:Skill,p:Project,n:number)=>{const no=String(n).padStart(2,'0'),soon=!!p.planned,pm=pretty(p.date).toUpperCase(),ak=hasArt(p.art)?p.art!:guess(p.title,s.name);return <button key={p.id} className={'stp stp-t'+(n%3)+(soon?' soon':'')} style={{'--c':s.color} as React.CSSProperties} onClick={()=>setView({sid:s.id,pid:p.id})} aria-label={p.title}><span className="stp-paper"><span className="stp-art">{soon?<span className="stp-q">?</span>:<><MissionImage src={p.photo||artSrc(ak)} alt="" loading="lazy"/><i className="stp-tint"/><i className="stp-grain"/></>}<b className="stp-den">{no}</b><span className="stp-land">{s.name}</span></span><span className="stp-cap"><em>{p.title}</em><small>{soon?(p.start?'starts '+pretty(p.start):'to collect'):span(p)}</small></span></span>{!soon&&<svg className="stp-mark" viewBox="0 0 112 58" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="30" cy="29" r="25"/><circle cx="30" cy="29" r="20" strokeWidth="1"/><path d="M58 17q7-5 14 0t14 0t14 0M58 29q7-5 14 0t14 0t14 0M58 41q7-5 14 0t14 0t14 0"/></g><g fill="currentColor" fontFamily="DM Mono, monospace" textAnchor="middle"><text x="30" y="22" fontSize="5.5" letterSpacing="1">WORKSHOP</text><text x="30" y="33" fontSize="9" fontWeight="600">{pm}</text><text x="30" y="42" fontSize="5.5" letterSpacing="1">2027</text></g></svg>}</button>};
 const dots=<div className="sbk-dots" role="tablist" aria-label="Skills">{skills.map((s,i)=><button key={s.id} role="tab" aria-selected={i===at} aria-label={s.name} className={i===at?'on':''} style={{'--c':s.color} as React.CSSProperties} onClick={()=>{setIdx(i);setAll(false)}}/>)}<button role="tab" aria-selected={!open} aria-label="New skill" className={'plus'+(!open?' on':'')} onClick={()=>{setIdx(skills.length);setAll(false)}}><Plus size={10}/></button></div>;
 return <main className="sb">
  <header className="sb-head"><div><p>MISSION 2027 / THE WORKSHOP</p><h1>Skilled Up</h1></div><div className="sb-count"><span><b>{skills.length}</b>skills</span><span><b>{totalDone}</b>built</span>{totalSoon>0&&<span><b>{totalSoon}</b>coming</span>}</div></header>
  <section className="sbk" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>70)go(d<0?1:-1)}}>
   <nav className="sbk-nav"><button onClick={()=>go(-1)} disabled={at===0} aria-label="Previous skill"><ChevronLeft size={18}/></button>{dots}{skills.length>0&&<button className={'sbk-all'+(all?' on':'')} onClick={()=>setAll(v=>!v)} aria-pressed={all}><LayoutGrid size={14}/>ALL SKILLS</button>}<span className="sbk-page">{all?'OVERVIEW':open?`${at+1} / ${skills.length}`:'NEW'}</span><button onClick={()=>go(1)} disabled={at>=pages-1} aria-label="Next skill"><ChevronRight size={18}/></button></nav>
   {all&&skills.length>0?<div className="sbo">{skills.map((sk,i)=><button key={sk.id} className="sbo-card" style={{'--c':sk.color} as React.CSSProperties} onClick={()=>{setIdx(i);setAll(false)}} aria-label={'Open '+sk.name}><span className="sbo-head"><span className="sbo-name">{sk.name}</span><small>{done(sk).length} built{sk.projects.length>done(sk).length?` · ${sk.projects.length-done(sk).length} coming`:''}</small></span><span className="sbo-row">{sk.projects.slice(0,14).map(pr=><span key={pr.id} className={'sbo-s'+(pr.planned?' soon':'')}>{!pr.planned&&<MissionImage src={pr.photo||artSrc(hasArt(pr.art)?pr.art!:guess(pr.title,sk.name))} alt={pr.title} title={pr.title} loading="lazy"/>}</span>)}{sk.projects.length>14&&<em className="sbo-more">+{sk.projects.length-14}</em>}{sk.projects.length===0&&<em className="sbo-none">No stamps yet</em>}</span></button>)}<button className="sbo-card sbo-new" onClick={()=>{setIdx(skills.length);setAll(false)}}><Plus size={18}/>NEW SKILL</button></div>:open?<div className="sbk-page-body" style={{'--c':open.color} as React.CSSProperties} key={open.id}>
    <div className="sbk-top">
     
     <div className="sbk-info"><span className="sbk-kick">SKILL {String(at+1).padStart(2,'0')} · SINCE {pretty(open.since).toUpperCase()}</span><h2>{open.name}</h2><i className="sbk-bar"/><p>{done(open).length} built{open.projects.length>done(open).length?` · ${open.projects.length-done(open).length} coming`:''}</p>
     </div>
     <button className="sb-danger sbk-remove" onClick={()=>removeSkill(open.id)} aria-label="Remove skill"><Trash2 size={14}/></button>
    </div>
    <div className="sbk-label"><span>QUEST CARDS</span><i/><button className={"sd-plus"+(addOpen?" on":"")} onClick={()=>setAddOpen(v=>!v)} aria-expanded={addOpen} aria-label="Add a project" title="Add"><Plus size={16}/></button></div>{addOpen&&<div className="sbk-addrow"><input autoFocus value={pTitle} onChange={e=>setPTitle(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addProject()} placeholder="Add a project" aria-label="Project title" maxLength={40}/><button className={'sb-chip'+(pPlanned?' on':'')} onClick={()=>setPPlanned(v=>!v)} aria-pressed={pPlanned}>COMING SOON</button><button className={'sb-chip'+(pPhoto?' on':'')} onClick={()=>file.current?.click()} aria-label="Add photo"><Camera size={14}/>{pPhoto?'PHOTO ✓':'PHOTO'}</button><button className="sb-go" onClick={addProject}>ADD</button><input ref={file} type="file" accept="image/*" hidden onChange={async e=>{const f=e.target.files?.[0];if(f)setPPhoto(await shrink(f));e.target.value=''}}/></div>}{open.projects.length>0&&<><div className="sbk-cards">{open.projects.map((p,i)=>card(open,p,i+1))}</div></>}
   </div>:
   <div className="sbk-page-body sbk-newpage"><span className="sbk-kick">A NEW PAGE IN THE BOOK</span><h2>New skill</h2><div className="sb-new"><input autoFocus={skills.length>0} value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addSkill()} placeholder="Skill name" aria-label="Skill name" maxLength={28}/><div className="sb-swatches">{COLORS.map(c=><button key={c} aria-label={'Colour '+c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)}/>)}</div><button className="sb-go" onClick={addSkill}>ADD SKILL</button></div></div>}
  </section>
  {viewing&&viewSkill&&<div className="sb-back" onClick={()=>setView(null)}><article className="sb-modal" style={{'--c':viewSkill.color} as React.CSSProperties} onClick={e=>e.stopPropagation()}><button className="sb-x" onClick={()=>setView(null)} aria-label="Close"><X size={16}/></button><span className="sb-kick">{viewSkill.name.toUpperCase()}</span><input className="sbk-title" value={viewing.title} onChange={e=>edit(viewSkill.id,viewing.id,{title:e.target.value})} aria-label="Project title" maxLength={40}/><div className="sbk-photo">{viewing.photo?<><MissionImage src={viewing.photo} alt=""/><div><button className="sb-chip" onClick={()=>photoIn.current?.click()}><Camera size={14}/>CHANGE</button><button className="sb-chip" onClick={()=>edit(viewSkill.id,viewing.id,{photo:undefined})}>REMOVE</button></div></>:<button className="sbk-drop" onClick={()=>photoIn.current?.click()}><Camera size={20}/>ADD A PHOTO OF THE PROJECT</button>}<input ref={photoIn} type="file" accept="image/*" hidden onChange={async e=>{const f=e.target.files?.[0];if(f){const d=await shrink(f);if(d)edit(viewSkill.id,viewing.id,{photo:d})}e.target.value=''}}/></div>
<div className="sbk-art"><span>STAMP ARTWORK{viewing.photo?' (YOUR PHOTO IS SHOWING)':''}</span><div><button className="auto" aria-label="Pick artwork for me" onClick={()=>edit(viewSkill.id,viewing.id,{art:pickArt(viewing.title,viewSkill.name,viewSkill.projects.filter(q=>q.id!==viewing.id).map(q=>q.art))})}><b>PICK</b></button>{LIB.map(a=><button key={a.k} className={viewing.art===a.k?'on':''} title={a.l} aria-label={a.l} onClick={()=>edit(viewSkill.id,viewing.id,{art:a.k})}><MissionImage src={artSrc(a.k)} alt="" loading="lazy"/></button>)}</div></div>
<div className="sbk-dates"><label>{viewing.planned?'PLANNED START':'STARTED'}<input type="date" min="2027-01-01" value={viewing.start||''} max={viewing.planned?'2027-12-31':viewing.date} onChange={e=>edit(viewSkill.id,viewing.id,{start:e.target.value||undefined})}/></label>{!viewing.planned&&<label>FINISHED<input type="date" max="2027-12-31" value={viewing.date} min={viewing.start||'2027-01-01'} onChange={e=>e.target.value&&edit(viewSkill.id,viewing.id,{date:e.target.value})}/></label>}</div>
<textarea value={viewing.note||''} onChange={e=>edit(viewSkill.id,viewing.id,{note:e.target.value})} placeholder="A note (optional)" aria-label="Note" rows={3}/>
<div className="sb-actions">{viewing.planned&&<button className="sb-go" onClick={()=>markDone(viewSkill.id,viewing.id)}><Check size={14}/>MARK AS BUILT</button>}<button className="sb-danger" onClick={()=>removeProject(viewSkill.id,viewing.id)} aria-label="Delete project"><Trash2 size={14}/>DELETE</button></div></article></div>}
 </main>;
}
