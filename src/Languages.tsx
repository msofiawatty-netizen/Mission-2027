import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ClipboardPaste, Plus, Trash2, X } from 'lucide-react';
import { safeSet } from './store';
import { awardXp } from './xp';

type Word={id:string;term:string;meaning:string;example?:string;level:0|1|2;added:string};
type Lang={id:string;name:string;color:string;since:string;words:Word[];days:Record<string,number>};
const KEY='mission-languagebook-v1';
const COLORS=['#D9694F','#E3B04B','#9DB38A','#5F8FC4','#6E9A5B','#E58F7A','#B5452F','#8C4A5E','#F0B58A','#C6D36B','#A5BCD6','#F5EFC6'];
const LEVELS=['New','Learning','Known'];
const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>key(new Date());
const pretty=(s:string)=>s?new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
const load=():Lang[]=>{
 try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(v))return v}catch{}
 try{
  const old=JSON.parse(localStorage.getItem('mission-hub-languages')||'[]').filter((e:any)=>e.phrase&&e.meaning);
  if(old.length)return[{id:crypto.randomUUID(),name:'Saved phrases',color:COLORS[3],since:today(),days:{},words:old.map((e:any)=>({id:crypto.randomUUID(),term:e.phrase,meaning:e.meaning,example:e.detail||undefined,level:0 as const,added:e.date||today()}))}];
 }catch{}
 return[];
};
const shuffle=<T,>(a:T[])=>[...a].sort(()=>Math.random()-.5);

export default function Languages(){
 const [langs,setLangs]=useState<Lang[]>(load);
 const [idx,setIdx]=useState(0),[name,setName]=useState(''),[color,setColor]=useState(COLORS[0]);
 const [term,setTerm]=useState(''),[meaning,setMeaning]=useState(''),[example,setExample]=useState('');
 const [paste,setPaste]=useState(false),[bulk,setBulk]=useState('');
 const [q,setQ]=useState(''),[lvl,setLvl]=useState<number|'all'>('all');
 const [open,setOpen]=useState<string|null>(null);
 const [deck,setDeck]=useState<Word[]|null>(null),[di,setDi]=useState(0),[flip,setFlip]=useState(false),[good,setGood]=useState(0);
 const [mins,setMins]=useState('15');
 const touch=useRef(0);
 useEffect(()=>{safeSet(KEY,JSON.stringify(langs))},[langs]);
 const pages=langs.length+1,at=Math.min(idx,pages-1),L=langs[at]||null;
 const go=(d:number)=>setIdx(i=>Math.max(0,Math.min(pages-1,Math.min(i,pages-1)+d)));
 useEffect(()=>{const k=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[pages]);
 const patch=(id:string,fn:(l:Lang)=>Lang)=>setLangs(v=>v.map(l=>l.id===id?fn(l):l));
 const addLang=()=>{const n=name.trim();if(!n)return;setLangs(v=>[...v,{id:crypto.randomUUID(),name:n,color,since:today(),words:[],days:{}}]);setName('');setIdx(langs.length)};
 const addWord=()=>{if(!L||!term.trim()||!meaning.trim())return;const w:Word={id:crypto.randomUUID(),term:term.trim(),meaning:meaning.trim(),example:example.trim()||undefined,level:0,added:today()};patch(L.id,l=>({...l,words:[w,...l.words]}));setTerm('');setMeaning('');setExample('')};
 const addBulk=()=>{if(!L)return;const ws:Word[]=bulk.split('\n').map(s=>s.trim()).filter(Boolean).map(line=>{const m=line.split(/\s*(?:[,;\t=–—-]|:)\s*/);return m.length>=2?{id:crypto.randomUUID(),term:m[0],meaning:m.slice(1).join(', '),level:0 as const,added:today()}:null}).filter(Boolean) as Word[];if(!ws.length)return;patch(L.id,l=>({...l,words:[...ws,...l.words]}));setBulk('');setPaste(false)};
 const setLevel=(wid:string,level:0|1|2)=>L&&patch(L.id,l=>({...l,words:l.words.map(w=>w.id===wid?{...w,level}:w)}));
 const delWord=(wid:string)=>{if(!L)return;patch(L.id,l=>({...l,words:l.words.filter(w=>w.id!==wid)}));setOpen(null)};
 const delLang=()=>{if(!L||!window.confirm('Remove this language and its words?'))return;setLangs(v=>v.filter(l=>l.id!==L.id));setIdx(i=>Math.max(0,i-1))};
 const logDay=(m:number)=>{if(!L||!(m>0))return;const d=today();patch(L.id,l=>({...l,days:{...l.days,[d]:(l.days[d]||0)+m}}));awardXp(15,`lang-day:${L.id}:${d}`,`${L.name} practice`,d)};
 const startDeck=()=>{if(!L)return;const pool=L.words.filter(w=>w.level<2);const src=pool.length?pool:L.words;if(!src.length)return;setDeck(shuffle(src).slice(0,5));setDi(0);setFlip(false);setGood(0)};
 const answer=(ok:boolean)=>{if(!deck||!L)return;const w=deck[di];if(ok)setLevel(w.id,Math.min(2,w.level+1) as 0|1|2);if(ok)setGood(g=>g+1);setFlip(false);setDi(i=>i+1)};
 const deckDone=!!deck&&di>=deck.length;
 useEffect(()=>{if(deckDone&&L){const d=today();patch(L.id,l=>l.days[d]?l:{...l,days:{...l.days,[d]:5}});awardXp(10,`lang-review:${L.id}:${d}`,`${L.name} daily five`,d)}},[deckDone]);
 const shown=useMemo(()=>{if(!L)return[];const s=q.trim().toLowerCase();return L.words.filter(w=>(lvl==='all'||w.level===lvl)&&(!s||w.term.toLowerCase().includes(s)||w.meaning.toLowerCase().includes(s)))},[L,q,lvl]);
 const strip=useMemo(()=>{const a:string[]=[];for(let i=34;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(key(d))}return a},[]);
 const total=langs.reduce((n,l)=>n+l.words.length,0);
 const dots=<div className="sbk-dots" role="tablist" aria-label="Languages">{langs.map((l,i)=><button key={l.id} role="tab" aria-selected={i===at} aria-label={l.name} className={i===at?'on':''} style={{'--c':l.color} as React.CSSProperties} onClick={()=>setIdx(i)}/>)}<button role="tab" aria-label="New language" className={'plus'+(at===langs.length?' on':'')} onClick={()=>setIdx(langs.length)}><Plus size={9}/></button></div>;
 const opened=L&&open?L.words.find(w=>w.id===open)||null:null;
 const known=L?L.words.filter(w=>w.level===2).length:0;
 return <main className="sb lg">
  <header className="sb-head"><div><p>MISSION 2027 / THE LANGUAGE PASSPORT</p><h1>Let’s Be Multilingual</h1></div><div className="sb-count"><span><b>{langs.length}</b>languages</span><span><b>{total}</b>words</span></div></header>
  <section className="sbk" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>70)go(d<0?1:-1)}}>
   <nav className="sbk-nav"><button onClick={()=>go(-1)} disabled={at===0} aria-label="Previous language"><ChevronLeft size={18}/></button>{dots}<button onClick={()=>go(1)} disabled={at>=pages-1} aria-label="Next language"><ChevronRight size={18}/></button></nav>
   {L?<div className="sbk-page-body" style={{'--c':L.color} as React.CSSProperties}>
    <div className="lg-top">
     <div className="sbk-info"><span className="sbk-kick">LANGUAGE {String(at+1).padStart(2,'0')} · SINCE {pretty(L.since).toUpperCase()}</span><h2>{L.name}</h2><i className="sbk-bar"/><p>{L.words.length} words · {known} known · {Object.keys(L.days).length} {Object.keys(L.days).length===1?"day":"days"} showed up</p></div>
     <div className="lg-side">
      <div className="lg-days" aria-label="Last 5 weeks">{strip.map(d=><i key={d} title={d+(L.days[d]?` · ${L.days[d]} min`:'')} className={L.days[d]?'on':''}/>)}</div>
      <div className="lg-log"><input type="number" min="1" max="600" value={mins} onChange={e=>setMins(e.target.value)} aria-label="Minutes practised"/><span>min</span><button onClick={()=>logDay(Number(mins))}><Check size={14}/> I PRACTISED TODAY</button></div>
      <button className="lg-five" onClick={startDeck} disabled={!L.words.length}>DAILY FIVE</button>
     </div>
     <button className="sb-danger sbk-remove" onClick={delLang} aria-label="Remove language"><Trash2 size={14}/></button>
    </div>
    <div className="lg-add"><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Word or phrase" aria-label="Word or phrase"/><input value={meaning} onChange={e=>setMeaning(e.target.value)} placeholder="Meaning" aria-label="Meaning"/><input value={example} onChange={e=>setExample(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addWord()} placeholder="Example (optional)" aria-label="Example"/><button onClick={addWord} disabled={!term.trim()||!meaning.trim()}><Plus size={14}/> ADD</button><button className={'lg-ghost'+(paste?' on':'')} onClick={()=>setPaste(v=>!v)}><ClipboardPaste size={14}/> PASTE A LIST</button></div>
    {paste&&<div className="lg-bulk"><textarea value={bulk} onChange={e=>setBulk(e.target.value)} placeholder={'One per line: word, meaning\nhallo, hello\ndanke = thank you'} rows={5}/><button onClick={addBulk}>ADD ALL</button></div>}
    {L.words.length>0&&<><div className="sbk-label"><span>WORD VAULT</span><i/></div>
     <div className="lg-filter"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search words" aria-label="Search words"/>{(['all',0,1,2] as const).map(v=><button key={String(v)} className={lvl===v?'on':''} onClick={()=>setLvl(v)}>{v==='all'?'All':LEVELS[v]}</button>)}</div>
     <div className="lg-grid">{shown.map(w=><button key={w.id} className={'lg-card l'+w.level} onClick={()=>setOpen(w.id)}><small>{LEVELS[w.level].toUpperCase()}</small><b>{w.term}</b><span>{w.meaning}</span></button>)}{!shown.length&&<p className="lg-none">Nothing matches.</p>}</div></>}
   </div>:
   <div className="sbk-page-body sbk-newpage"><span className="sbk-kick">A NEW PAGE IN THE PASSPORT</span><h2>New language</h2><div className="sb-new"><input autoFocus={langs.length>0} value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addLang()} placeholder="Language name" aria-label="Language name" maxLength={30}/><div className="sb-swatches">{COLORS.map(c=><button key={c} className={c===color?'on':''} style={{background:c}} onClick={()=>setColor(c)} aria-label={'Colour '+c}/>)}</div><button className="sb-go" onClick={addLang}>ADD LANGUAGE</button></div></div>}
  </section>
  {opened&&L&&<div className="sb-back" onClick={()=>setOpen(null)}><article className="sb-modal lg-modal" style={{'--c':L.color} as React.CSSProperties} onClick={e=>e.stopPropagation()}><button className="sb-x" onClick={()=>setOpen(null)} aria-label="Close"><X size={16}/></button><span className="sbk-kick">{L.name.toUpperCase()} · ADDED {pretty(opened.added).toUpperCase()}</span><h3 className="lg-term">{opened.term}</h3><p className="lg-mean">{opened.meaning}</p>{opened.example&&<p className="lg-ex">“{opened.example}”</p>}<div className="lg-levels">{LEVELS.map((n,i)=><button key={n} className={opened.level===i?'on':''} onClick={()=>setLevel(opened.id,i as 0|1|2)}>{n}</button>)}</div><button className="sb-danger" onClick={()=>delWord(opened.id)}><Trash2 size={14}/> DELETE</button></article></div>}
  {deck&&L&&<div className="sb-back" onClick={()=>setDeck(null)}><article className="sb-modal lg-modal lg-deck" style={{'--c':L.color} as React.CSSProperties} onClick={e=>e.stopPropagation()}><button className="sb-x" onClick={()=>setDeck(null)} aria-label="Close"><X size={16}/></button>
   {deckDone?<><span className="sbk-kick">DAILY FIVE</span><h3 className="lg-term">You showed up.</h3><p className="lg-mean">{good} of {deck.length} felt solid today.</p><button className="lg-five" onClick={()=>setDeck(null)}>DONE</button></>:<><span className="sbk-kick">DAILY FIVE · {di+1} / {deck.length}</span><button className="lg-flip" onClick={()=>setFlip(true)}><b>{deck[di].term}</b>{flip?<span>{deck[di].meaning}</span>:<em>tap to reveal</em>}{flip&&deck[di].example&&<small>“{deck[di].example}”</small>}</button>{flip&&<div className="lg-levels"><button onClick={()=>answer(false)}>Again</button><button className="on" onClick={()=>answer(true)}>Got it</button></div>}</>}
  </article></div>}
 </main>;
}
