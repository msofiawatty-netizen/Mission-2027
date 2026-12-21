import { useEffect, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

type HubKind='fitness'|'skills'|'languages'|'discoveries';
type Entry={id:string;title:string;detail:string;date:string;status:string};
const config={
 fitness:{title:'Get Stronger',eyebrow:'MOVEMENT & WELLBEING',intro:'A record of movement, energy and small promises kept.',titleLabel:'Activity',titleHint:'e.g. Walk, dance, yoga, cycling',detailLabel:'How it went',detailHint:'Duration, distance, mood or a small note',statusLabel:'Session type',statuses:['Movement','Strength','Mobility','Rest / recovery']},
 skills:{title:'Skilled Up',eyebrow:'SKILLS & PROJECTS',intro:'Keep track of what you are learning and making.',titleLabel:'Skill / project',titleHint:'e.g. Learn Figma, build a website',detailLabel:'Progress note',detailHint:'What did you practise or finish?',statusLabel:'Progress',statuses:['Started','Practising','Milestone','Completed']},
 languages:{title:'Let’s Be Multilingual',eyebrow:'LANGUAGE JOURNAL',intro:'Collect practice sessions, new phrases and little breakthroughs.',titleLabel:'Language / topic',titleHint:'e.g. German — introductions',detailLabel:'What you learned',detailHint:'Words, phrases, lesson notes or practice reflection',statusLabel:'Practice type',statuses:['Vocabulary','Listening','Speaking','Writing','Review']},
 discoveries:{title:'Beyond the Books',eyebrow:'THINGS DISCOVERED',intro:'A shelf for books, films, places, hobbies and ideas worth keeping.',titleLabel:'What did you discover?',titleHint:'Title of a book, film, place, hobby or idea',detailLabel:'Your thoughts',detailHint:'A favourite detail, rating, takeaway or why it mattered',statusLabel:'Category',statuses:['Book','Film / series','Place','Hobby','Idea','Other']}
} as const;
export default function HubPage({kind,onBack}:{kind:HubKind;onBack:()=>void}){
 const c=config[kind];const key='mission-hub-'+kind;
 const [entries,setEntries]=useState<Entry[]>(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}});
 const [title,setTitle]=useState('');const [detail,setDetail]=useState('');const [status,setStatus]=useState<string>(c.statuses[0]);const [date,setDate]=useState(new Date().toISOString().slice(0,10));
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(entries))},[entries,key]);
 const add=()=>{if(!title.trim())return;setEntries(v=>[{id:crypto.randomUUID(),title:title.trim(),detail:detail.trim(),status,date},...v]);setTitle('');setDetail('')};
 return <main className="hub-page">
  <button className="back" onClick={onBack}>← MISSION 2027</button>
  <header className="hub-heading"><p className="eyebrow">{c.eyebrow}</p><h1>{c.title}</h1><p>{c.intro}</p></header>
  <section className="hub-form">
   <div className="hub-form-heading"><span>ADD TO YOUR COLLECTION</span><small>Entries save on this device</small></div>
   <label>{c.titleLabel}<input value={title} onChange={e=>setTitle(e.target.value)} placeholder={c.titleHint}/></label>
   <label>{c.detailLabel}<textarea value={detail} onChange={e=>setDetail(e.target.value)} placeholder={c.detailHint}/></label>
   <div className="hub-form-row"><label>{c.statusLabel}<select value={status} onChange={e=>setStatus(e.target.value)}>{c.statuses.map(v=><option key={v}>{v}</option>)}</select></label><label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>
   <button className="claim" onClick={add}><Plus size={15}/> Add entry</button>
  </section>
  <section className="hub-entries"><div className="hub-form-heading"><span>YOUR COLLECTION</span><small>{entries.length} {entries.length===1?'entry':'entries'}</small></div>
   {!entries.length?<div className="hub-empty">Nothing collected here yet. Your first entry can be a small one.</div>:entries.map(e=><article className="hub-entry" key={e.id}><div><small>{e.status} · {e.date}</small><h3>{e.title}</h3>{e.detail&&<p>{e.detail}</p>}</div><button aria-label="Delete entry" onClick={()=>setEntries(v=>v.filter(x=>x.id!==e.id))}><Trash2 size={15}/></button></article>)}
  </section>
 </main>
}
