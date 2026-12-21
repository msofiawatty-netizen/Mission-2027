import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Plus, Trash2, Dumbbell, Footprints, Sparkles, Wrench, FolderKanban, Trophy, Languages, AudioLines, BookOpen, Mic2, Clapperboard, MapPin, Lightbulb, Bookmark, Clock3, CalendarDays, Flame, ChevronRight } from 'lucide-react';

type HubKind='fitness'|'skills'|'languages'|'discoveries';
type Entry={
 id:string; title:string; detail:string; date:string; status:string;
 minutes?:number; category?:string; phrase?:string; meaning?:string; rating?:number;
};
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const weekStart=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-6);return d};
const configs={
 fitness:{title:'Get Stronger',eyebrow:'THE TRAINING GROUNDS',intro:'A little movement, a little recovery, a little more confidence in what your body can do.',tagline:'MOVE AT YOUR OWN PACE',accent:'MOVE',icon:'movement'},
 skills:{title:'Skilled Up',eyebrow:'THE WORKSHOP',intro:'A workbench for the skills you are building and the projects you are bringing to life.',tagline:'MAKE · TEST · IMPROVE',accent:'CREATE',icon:'workshop'},
 languages:{title:'Let’s Be Multilingual',eyebrow:'THE LANGUAGE LAB',intro:'Collect new words, practise in small sessions and watch familiar phrases become natural.',tagline:'ONE PHRASE AT A TIME',accent:'SPEAK',icon:'language'},
 discoveries:{title:'Beyond the Books',eyebrow:'THE CURIOSITY CABINET',intro:'Keep the things that made you think, laugh, wonder, travel or look twice.',tagline:'FOLLOW YOUR CURIOSITY',accent:'EXPLORE',icon:'curiosity'}
} as const;
const presets={
 fitness:['Walk','Cycling','Dance','Yoga / mobility','Sport','Strength','Rest / recovery'],
 skills:['Design','Coding','Writing','Research','Photography','Music','Other'],
 languages:['Vocabulary','Listening','Speaking','Reading','Writing','Grammar','Review'],
 discoveries:['Book','Film / series','Place','Hobby','Idea','Exhibition','Other']
};
const statuses={
 fitness:['Easy','Steady','Energetic','Recovery'],
 skills:['Curious','Learning','Practising','In progress','Milestone','Completed'],
 languages:['New','Practising','Getting familiar','Comfortable'],
 discoveries:['Want to try','In progress','Finished','Keep this']
};
const keys:Record<HubKind,string>={fitness:'mission-hub-fitness',skills:'mission-hub-skills',languages:'mission-hub-languages',discoveries:'mission-hub-discoveries'};
const pretty=(s:string)=>s?new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
export default function HubPage({kind,onBack}:{kind:HubKind;onBack:()=>void}){
 const c=configs[kind],key=keys[kind];
 const [entries,setEntries]=useState<Entry[]>(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}});
 const [title,setTitle]=useState(''),[detail,setDetail]=useState(''),[status,setStatus]=useState<string>(statuses[kind][0]);
 const [category,setCategory]=useState(presets[kind][0]),[date,setDate]=useState(today()),[minutes,setMinutes]=useState('30');
 const [phrase,setPhrase]=useState(''),[meaning,setMeaning]=useState(''),[rating,setRating]=useState('4');
 const [filter,setFilter]=useState('All'),[showForm,setShowForm]=useState(false);
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(entries))},[entries,key]);
 const week=useMemo(()=>{const start=weekStart();return entries.filter(e=>new Date(e.date+'T00:00:00')>=start)},[entries]);
 const totalMinutes=week.reduce((n,e)=>n+(e.minutes||0),0);
 const add=()=>{
  if(!title.trim())return;
  const next:Entry={id:crypto.randomUUID(),title:title.trim(),detail:detail.trim(),date,status,category,minutes:Number(minutes)||0,
   ...(kind==='languages'&&phrase.trim()?{phrase:phrase.trim(),meaning:meaning.trim()}:{}),
   ...(kind==='discoveries'?{rating:Number(rating)}:{})};
  setEntries(v=>[next,...v]);setTitle('');setDetail('');setPhrase('');setMeaning('');setShowForm(false);
 };
 const remove=(id:string)=>setEntries(v=>v.filter(e=>e.id!==id));
 const filtered=filter==='All'?entries:entries.filter(e=>(kind==='fitness'||kind==='skills'||kind==='languages'||kind==='discoveries')&&(e.category||e.status)===filter);
 const days=Array.from({length:7},(_,i)=>{const d=weekStart();d.setDate(d.getDate()+i);const keyDate=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return {label:d.toLocaleDateString('en-IN',{weekday:'narrow'}),count:week.filter(e=>e.date===keyDate).length,minutes:week.filter(e=>e.date===keyDate).reduce((n,e)=>n+(e.minutes||0),0)}});
 const countLabel=kind==='fitness'?'sessions':kind==='skills'?'workbench notes':kind==='languages'?'practice notes':'keepsakes';
 const statOne=kind==='fitness'?week.length:kind==='skills'?entries.filter(e=>e.status==='Completed').length:kind==='languages'?new Set(entries.map(e=>e.title)).size:entries.length;
 const statTwo=kind==='fitness'?totalMinutes:kind==='skills'?entries.filter(e=>e.status==='Practising'||e.status==='In progress').length:kind==='languages'?entries.filter(e=>e.phrase).length:entries.filter(e=>e.status==='Finished').length;
 const statOneLabel=kind==='fitness'?'THIS WEEK':kind==='skills'?'COMPLETED':kind==='languages'?'LANGUAGE TOPICS':'COLLECTED';
 const statTwoLabel=kind==='fitness'?'MINUTES LOGGED':kind==='skills'?'IN PROGRESS':kind==='languages'?'PHRASES SAVED':'FINISHED';
 const sectionTitle=kind==='fitness'?'Your movement log':kind==='skills'?'Projects on the workbench':kind==='languages'?'Your practice journal':'The things you kept';
 const formTitle=kind==='fitness'?'Log a movement session':kind==='skills'?'Add to the workbench':kind==='languages'?'Save a practice session':'Add to the cabinet';
 const placeholder=kind==='fitness'?'e.g. Evening walk':kind==='skills'?'e.g. Build a personal portfolio':kind==='languages'?'e.g. German — ordering at a café':'e.g. The Secret Life of Walter Mitty';
 return <main className={'hub-page hub-'+kind}>
  <header className="hub-topline"><button className="hub-back" onClick={onBack}><ArrowLeft size={15}/> MISSION 2027</button><span className="hub-topline-note">PERSONAL PROGRESS ARCHIVE <i>✦</i> VOL. 01</span></header>
  <section className="hub-hero">
   <div className="hub-hero-copy"><p className="hub-eyebrow">{c.eyebrow} <span>／ 2027</span></p><h1>{c.title}</h1><p className="hub-intro">{c.intro}</p><span className="hub-tagline">{c.tagline}</span></div>
   <div className="hub-hero-art" aria-hidden="true">
    {kind==='fitness'?<><div className="hub-art-orbit orbit-a"/><div className="hub-art-orbit orbit-b"/><Dumbbell/><span className="art-word">MOVE</span><small>01 / DAILY PRACTICE</small></>:null}
    {kind==='skills'?<><div className="hub-art-grid"/><Wrench/><span className="art-word">MAKE</span><small>02 / IDEAS IN PROGRESS</small></>:null}
    {kind==='languages'?<><div className="hub-sound-wave">{Array.from({length:13},(_,i)=><i key={i}/>)}</div><Languages/><span className="art-word">WORDS</span><small>03 / FIND YOUR VOICE</small></>:null}
    {kind==='discoveries'?<><div className="hub-cabinet-ring ring-a"/><div className="hub-cabinet-ring ring-b"/><Bookmark/><span className="art-word">KEEP</span><small>04 / THINGS WORTH NOTING</small></>:null}
   </div>
  </section>
  <section className="hub-stats">
   <article><span>{statOneLabel}</span><b>{statOne.toString().padStart(2,'0')}</b><small>{kind==='fitness'?'in the last seven days':kind==='skills'?'projects marked complete':kind==='languages'?'topics explored':'items in your collection'}</small></article>
   <article><span>{statTwoLabel}</span><b>{kind==='fitness'?statTwo:statTwo.toString().padStart(2,'0')}{kind==='fitness'&&<small> min</small>}</b><small>{kind==='fitness'?'time spent moving':kind==='skills'?'projects still growing':kind==='languages'?'phrases with meanings':'items marked finished'}</small></article>
   <article className="hub-streak-card"><span>YOUR LAST 7 DAYS</span><div className="hub-week-dots">{days.map((d,i)=><div key={i} title={d.minutes?d.minutes+' minutes':d.count+' entries'}><i className={d.count?'active':''}/><small>{d.label}</small></div>)}</div><small>{week.length?week.length+' entries recorded':'A fresh week to begin'}</small></article>
  </section>
  <section className="hub-workspace">
   <div className="hub-section-heading"><div><p className="hub-eyebrow">THE ARCHIVE</p><h2>{sectionTitle}</h2></div><button className="hub-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={15}/>{showForm?'Close':'New entry'}</button></div>
   {showForm&&<section className="hub-compose">
    <div className="hub-compose-heading"><span>{formTitle}</span><small>ADD A LITTLE PROGRESS TO THE RECORD</small></div>
    <div className="hub-compose-grid">
     <label className="hub-wide">{kind==='fitness'?'Activity':kind==='skills'?'Skill or project':kind==='languages'?'Language and topic':'Title'}<input value={title} onChange={e=>setTitle(e.target.value)} placeholder={placeholder}/></label>
     <label>{kind==='fitness'?'Movement type':kind==='skills'?'Craft / category':kind==='languages'?'Practice focus':'Collection type'}<select value={category} onChange={e=>setCategory(e.target.value)}>{presets[kind].map(v=><option key={v}>{v}</option>)}</select></label>
     <label>{kind==='fitness'?'How did it feel?':kind==='skills'?'Project stage':kind==='languages'?'How did it go?':'Collection status'}<select value={status} onChange={e=>setStatus(e.target.value)}>{statuses[kind].map(v=><option key={v}>{v}</option>)}</select></label>
     <label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
     {(kind==='fitness'||kind==='skills'||kind==='languages')&&<label>{kind==='fitness'?'Duration (minutes)':kind==='skills'?'Time spent (minutes)':'Practice time (minutes)'}<input type="number" min="0" max="1440" value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>}
     {kind==='languages'&&<><label className="hub-wide">A phrase worth keeping<input value={phrase} onChange={e=>setPhrase(e.target.value)} placeholder="Phrase in the language you're learning"/></label><label className="hub-wide">Meaning / translation<input value={meaning} onChange={e=>setMeaning(e.target.value)} placeholder="What it means"/></label></>}
     {kind==='discoveries'&&<label>Personal rating<select value={rating} onChange={e=>setRating(e.target.value)}>{['1','2','3','4','5'].map(v=><option key={v} value={v}>{v} / 5</option>)}</select></label>}
     <label className="hub-wide">{kind==='fitness'?'A note to future you':kind==='skills'?'What did you make or learn?':kind==='languages'?'What did you practise?':'What stayed with you?'}<textarea value={detail} onChange={e=>setDetail(e.target.value)} placeholder={kind==='fitness'?'A small win, a route, or how recovery felt…':kind==='skills'?'A breakthrough, a blocker, or what you want to try next…':kind==='languages'?'New words, a tricky sound, or something you can now say…':'A favourite detail, a thought, a quote or why it mattered…'}/></label>
    </div><div className="hub-compose-actions"><span>YOUR ENTRY IS SAVED ON THIS DEVICE</span><button className="hub-primary" onClick={add} disabled={!title.trim()}><Plus size={15}/>Save entry</button></div>
   </section>}
   <div className="hub-filter-row"><span>SHOW</span><button className={filter==='All'?'active':''} onClick={()=>setFilter('All')}>All entries</button>{presets[kind].slice(0,4).map(v=><button key={v} className={filter===v?'active':''} onClick={()=>setFilter(filter===v?'All':v)}>{v}</button>)}</div>
   {filtered.length?<div className={'hub-entry-grid '+(kind==='languages'?'language-grid':'')}>{filtered.map((e,i)=><article className="hub-entry-card" key={e.id}>
    <div className="hub-entry-card-top"><span>{e.category||'ENTRY'} <i>／</i> {pretty(e.date)}</span><button aria-label="Delete entry" onClick={()=>remove(e.id)}><Trash2 size={14}/></button></div>
    <div className="hub-entry-card-icon">{kind==='fitness'?<Footprints/>:kind==='skills'?<FolderKanban/>:kind==='languages'?<AudioLines/>:<Bookmark/>}</div>
    <h3>{e.title}</h3><span className="hub-entry-status">{e.status}</span>
    {e.detail&&<p>{e.detail}</p>}
    {kind==='languages'&&e.phrase&&<div className="hub-phrase"><b>{e.phrase}</b><span>{e.meaning}</span></div>}
    {kind==='discoveries'&&<div className="hub-rating">{'★'.repeat(e.rating||0)}<span>{e.rating||0}/5</span></div>}
    {(e.minutes||0)>0&&<div className="hub-entry-minutes"><Clock3 size={13}/>{e.minutes} MIN</div>}
    <div className="hub-entry-bottom"><span>FIELD NOTE {String(i+1).padStart(2,'0')}</span><ChevronRight size={14}/></div>
   </article>)}</div>:<div className="hub-empty-state"><div className="hub-empty-mark">{kind==='fitness'?<Footprints/>:kind==='skills'?<Wrench/>:kind==='languages'?<Languages/>:<Bookmark/>}</div><p>{kind==='fitness'?'Your movement story starts with one session.':kind==='skills'?'Every project starts as a first attempt.':kind==='languages'?'Your first phrase belongs here.':'Keep the first thing that made you curious.'}</p><small>Nothing here yet — add an entry when you are ready.</small><button onClick={()=>setShowForm(true)}>MAKE THE FIRST ENTRY <Plus size={13}/></button></div>}
  </section>
  <footer className="hub-footer"><span>MISSION 2027 <i>✦</i> {c.accent} ARCHIVE</span><span>SMALL STEPS. REAL STORIES.</span></footer>
 </main>
}
