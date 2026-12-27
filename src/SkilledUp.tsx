import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Check, Plus, Trash2, X } from 'lucide-react';
import { safeSet } from './store';

type Project={id:string;title:string;date:string;note?:string;photo?:string;planned?:boolean};
type Skill={id:string;name:string;color:string;since:string;projects:Project[]};
const KEY='mission-skillbook-v1';
const COLORS=['#D9694F','#E3B04B','#9DB38A','#5F8FC4','#6E9A5B','#E58F7A','#B5452F','#8C4A5E','#F0B58A','#C6D36B','#A5BCD6','#F5EFC6'];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const pretty=(s:string)=>s?new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';
const load=():Skill[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
function shrink(file:File):Promise<string>{return new Promise(res=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const m=420,k=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};img.onerror=()=>res('');img.src=String(r.result)};r.onerror=()=>res('');r.readAsDataURL(file)})}

export default function SkilledUp(){
 const [skills,setSkills]=useState<Skill[]>(load);
 const [openId,setOpenId]=useState<string|null>(null);
 const [adding,setAdding]=useState(false),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]);
 const [pTitle,setPTitle]=useState(''),[pPlanned,setPPlanned]=useState(false),[pPhoto,setPPhoto]=useState('');
 const [view,setView]=useState<{sid:string;pid:string}|null>(null);
 const file=useRef<HTMLInputElement>(null);
 useEffect(()=>{safeSet(KEY,JSON.stringify(skills))},[skills]);
 const done=(s:Skill)=>s.projects.filter(p=>!p.planned);
 const totalDone=skills.reduce((n,s)=>n+done(s).length,0),totalSoon=skills.reduce((n,s)=>n+s.projects.length-done(s).length,0);
 const open=skills.find(s=>s.id===openId)||null;
 const addSkill=()=>{const n=name.trim();if(!n)return;const s:Skill={id:crypto.randomUUID(),name:n,color,since:today(),projects:[]};setSkills(v=>[...v,s]);setName('');setAdding(false);setOpenId(s.id)};
 const patch=(sid:string,fn:(s:Skill)=>Skill)=>setSkills(v=>v.map(s=>s.id===sid?fn(s):s));
 const addProject=()=>{if(!open||!pTitle.trim())return;const p:Project={id:crypto.randomUUID(),title:pTitle.trim(),date:today(),planned:pPlanned||undefined,photo:pPhoto||undefined};patch(open.id,s=>({...s,projects:[...s.projects,p]}));setPTitle('');setPPhoto('');setPPlanned(false)};
 const markDone=(sid:string,pid:string)=>patch(sid,s=>({...s,projects:s.projects.map(p=>p.id===pid?{...p,planned:undefined,date:today()}:p)}));
 const removeProject=(sid:string,pid:string)=>{patch(sid,s=>({...s,projects:s.projects.filter(p=>p.id!==pid)}));setView(null)};
 const removeSkill=(sid:string)=>{if(!window.confirm('Remove this skill and its projects?'))return;setSkills(v=>v.filter(s=>s.id!==sid));setOpenId(null)};
 const setNote=(sid:string,pid:string,note:string)=>patch(sid,s=>({...s,projects:s.projects.map(p=>p.id===pid?{...p,note}:p)}));
 const viewing=view?skills.find(s=>s.id===view.sid)?.projects.find(p=>p.id===view.pid)||null:null;
 const viewSkill=view?skills.find(s=>s.id===view.sid)||null:null;
 const tile=(s:Skill,p:Project,big=false)=><button key={p.id} className={'sb-tile'+(p.planned?' soon':'')+(big?' big':'')} style={{'--c':s.color} as React.CSSProperties} onClick={()=>setView({sid:s.id,pid:p.id})} aria-label={p.title}>{p.photo&&!p.planned?<img src={p.photo} alt=""/>:<b>{p.title.trim()[0]?.toUpperCase()}</b>}{big&&<span><em>{p.title}</em><small>{p.planned?'coming soon':pretty(p.date)}</small></span>}{!p.planned&&<i className="sb-stamp"><Check size={big?13:10}/></i>}</button>;
 return <main className="sb">
  <header className="sb-head"><div><p>MISSION 2027 / THE WORKSHOP</p><h1>Skilled Up</h1></div><div className="sb-count"><span><b>{skills.length}</b>skills</span><span><b>{totalDone}</b>built</span>{totalSoon>0&&<span><b>{totalSoon}</b>coming</span>}</div></header>
  {!open&&<>
   <div className="sb-bar"><span>YOUR 2027 COLLECTION</span><button onClick={()=>setAdding(v=>!v)}>{adding?<X size={14}/>:<Plus size={14}/>}{adding?'CLOSE':'NEW SKILL'}</button></div>
   {adding&&<div className="sb-new"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addSkill()} placeholder="Skill name" aria-label="Skill name" maxLength={28}/><div className="sb-swatches">{COLORS.map(c=><button key={c} aria-label={'Colour '+c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)}/>)}</div><button className="sb-go" onClick={addSkill}>ADD</button></div>}
   {skills.length===0&&!adding?<div className="sb-empty"><h2>Nothing on the shelf yet.</h2><p>Add a skill, then fill it with the things you've built.</p><button onClick={()=>setAdding(true)}><Plus size={14}/>ADD YOUR FIRST SKILL</button></div>:
   <div className="sb-shelf">{skills.map((s,i)=>{const d=done(s),shown=s.projects.slice(0,6);return <article key={s.id} className={'sb-set sb-v'+(i%4)} style={{'--c':s.color} as React.CSSProperties}><button className="sb-set-title" onClick={()=>setOpenId(s.id)}><span>{String(i+1).padStart(2,'0')}</span><h2>{s.name}</h2><small>{d.length} built{s.projects.length>d.length?` · ${s.projects.length-d.length} coming`:''}</small></button><div className="sb-mini">{shown.map(p=>tile(s,p))}{s.projects.length>6&&<span className="sb-more">+{s.projects.length-6}</span>}{s.projects.length===0&&<button className="sb-slot" onClick={()=>setOpenId(s.id)} aria-label={'Add a project to '+s.name}><Plus size={14}/></button>}</div></article>})}</div>}
  </>}
  {open&&<section className="sb-skillview" style={{'--c':open.color} as React.CSSProperties}>
   <div className="sb-bar"><button onClick={()=>setOpenId(null)}><ArrowLeft size={14}/>ALL SKILLS</button><button className="sb-danger" onClick={()=>removeSkill(open.id)} aria-label="Remove skill"><Trash2 size={14}/></button></div>
   <div className="sb-open-title"><h2>{open.name}</h2><p>since {pretty(open.since)} · {done(open).length} built{open.projects.length>done(open).length?` · ${open.projects.length-done(open).length} coming`:''}</p></div>
   <div className="sb-addrow"><input value={pTitle} onChange={e=>setPTitle(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addProject()} placeholder="A project you built" aria-label="Project title" maxLength={40}/><button className={'sb-chip'+(pPlanned?' on':'')} onClick={()=>setPPlanned(v=>!v)} aria-pressed={pPlanned}>COMING SOON</button><button className={'sb-chip'+(pPhoto?' on':'')} onClick={()=>file.current?.click()} aria-label="Add photo"><Camera size={14}/>{pPhoto?'PHOTO ✓':'PHOTO'}</button><button className="sb-go" onClick={addProject}>ADD</button><input ref={file} type="file" accept="image/*" hidden onChange={async e=>{const f=e.target.files?.[0];if(f)setPPhoto(await shrink(f));e.target.value=''}}/></div>
   {open.projects.length?<div className="sb-grid">{open.projects.map(p=>tile(open,p,true))}</div>:<div className="sb-empty small"><p>No projects yet. Add the first one above.</p></div>}
  </section>}
  {viewing&&viewSkill&&<div className="sb-back" onClick={()=>setView(null)}><article className="sb-modal" style={{'--c':viewSkill.color} as React.CSSProperties} onClick={e=>e.stopPropagation()}><button className="sb-x" onClick={()=>setView(null)} aria-label="Close"><X size={16}/></button><span className="sb-kick">{viewSkill.name.toUpperCase()}</span><h3>{viewing.title}</h3>{viewing.photo&&<img src={viewing.photo} alt=""/>}<p className="sb-date">{viewing.planned?'Coming soon':'Built '+pretty(viewing.date)}</p><textarea value={viewing.note||''} onChange={e=>setNote(viewSkill.id,viewing.id,e.target.value)} placeholder="A note (optional)" aria-label="Note" rows={3}/><div className="sb-actions">{viewing.planned&&<button className="sb-go" onClick={()=>markDone(viewSkill.id,viewing.id)}><Check size={14}/>MARK AS BUILT</button>}<button className="sb-danger" onClick={()=>removeProject(viewSkill.id,viewing.id)} aria-label="Delete project"><Trash2 size={14}/>DELETE</button></div></article></div>}
 </main>;
}
