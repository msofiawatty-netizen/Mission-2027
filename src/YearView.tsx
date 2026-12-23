import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { LEVEL_XP } from './levels';
import { safeSet } from './store';

type Ev = { id: string; title: string; date: string };
type Entry = { date: string; kind?: string; category?: string; amount?: number; minutes?: number; status?: string };
type Props = {
  xp: number; level: number; levels: string[]; photoCount: number; importantEvents: Ev[];
  eventCountdown: (date: string) => string; onSaveEvent: (e: Ev) => void;
  onDeleteEvent: (id: string) => void; goToday: () => void;
};
type ViewKey = 'mood'|'energy'|'stress'|'sleep'|'hydration'|'study'|'workouts'|'skills'|'languages'|'lifestyle';
const YEAR = 2027;
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const shortMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const views: {id:ViewKey;label:string;description:string}[] = [
 {id:'mood',label:'Mood',description:'Mood records from Digital Wellbeing'},
 {id:'energy',label:'Energy',description:'Mental energy check-ins from Digital Wellbeing'},
 {id:'stress',label:'Stress',description:'Stress check-ins from Digital Wellbeing'},
 {id:'sleep',label:'Sleep',description:'Sleep records from Digital Wellbeing'},
 {id:'hydration',label:'Hydration',description:'Water records from Digital Wellbeing'},
 {id:'study',label:'Study',description:'Study sessions from Nerd Alert!'},
 {id:'workouts',label:'Workouts',description:'Completed activity records from Get Stronger'},
 {id:'skills',label:'Skills',description:'Practice records from Skilled Up'},
 {id:'languages',label:'Languages',description:'Language practice records'},
 {id:'lifestyle',label:'Lifestyle',description:'Hobbies and discoveries'},
];
const palette = {cream:'#F5EFC6',red:'#4D0E12',blue:'#A5BCD6',soil:'#4A2E27',brown:'#231815'};
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const read = <T,>(k:string,fallback:T):T => { try { return JSON.parse(localStorage.getItem(k)||'null') ?? fallback; } catch { return fallback; } };
const daysInMonth = (m:number) => new Date(YEAR,m+1,0).getDate();
const polar = (cx:number,cy:number,r:number,a:number) => ({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)});
const segmentPath = (cx:number,cy:number,r1:number,r2:number,start:number,end:number) => {
 const a=polar(cx,cy,r2,start), b=polar(cx,cy,r2,end), c=polar(cx,cy,r1,end), d=polar(cx,cy,r1,start);
 const large=end-start>Math.PI?1:0;
 return `M ${a.x} ${a.y} A ${r2} ${r2} 0 ${large} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${r1} ${r1} 0 ${large} 0 ${d.x} ${d.y} Z`;
};
function readYearData(view:ViewKey) {
 const dates = new Set<string>();
 const totals:Record<string,number> = {};
 const colors:Record<string,string> = {};
 const add=(date:string,amount=1,color?:string)=>{if(!date||!date.startsWith(String(YEAR)))return;dates.add(date);totals[date]=(totals[date]||0)+amount;if(color)colors[date]=color;};
 if(view==='study') {
  const study=read<{sessions?:{date:string;minutes:number}[]}>('mission-nerd-alert-v1',{});
  (study.sessions||[]).forEach(s=>add(s.date,s.minutes||0));
 } else if(view==='workouts'||view==='skills'||view==='languages'||view==='lifestyle') {
  const storeKey:Record<string,string>={workouts:'mission-hub-fitness',skills:'mission-hub-skills',languages:'mission-hub-languages',lifestyle:'mission-hub-discoveries'};
  const data=read<Entry[]>(storeKey[view],[]);
  data.forEach(e=>{
   const completed=view==='workouts' ? (!e.status||e.status==='Completed') : view==='lifestyle' ? ['Finished','Keep this','In progress'].includes(e.status||'') : true;
   if(completed)add(e.date,e.minutes||1);
  });
 } else {
  const wellbeing=read<{date:string;mood?:string;energy?:string;stress?:string;sleep?:string;water?:number}[]>('mission-digital-wellbeing-2027',[]);
  const moodColor:Record<string,string>={Great:palette.blue,Good:palette.cream,Okay:palette.soil,Low:palette.red,Difficult:palette.brown};
  const energyColor:Record<string,string>={High:palette.blue,Steady:palette.cream,Low:palette.soil};
  const stressColor:Record<string,string>={Low:palette.blue,Steady:palette.cream,High:palette.red};
  const sleepColor:Record<string,string>={Rested:palette.blue,Okay:palette.cream,Tired:palette.soil,Poor:palette.red};
  wellbeing.forEach(r=>{
   if(view==='mood'&&r.mood)add(r.date,1,moodColor[r.mood]||palette.soil);
   if(view==='energy'&&r.energy)add(r.date,1,energyColor[r.energy]||palette.soil);
   if(view==='stress'&&r.stress)add(r.date,1,stressColor[r.stress]||palette.soil);
   if(view==='sleep'&&r.sleep)add(r.date,1,sleepColor[r.sleep]||palette.soil);
   if(view==='hydration'&&(r.water||0)>0)add(r.date,r.water||0);
  });
 }
 return {dates,totals,colors};
}
export default function YearView(p:Props) {
 const now=new Date(), todayKey=key(now), start=new Date(YEAR,0,1), end=new Date(YEAR+1,0,1);
 const totalDays=Math.round((end.getTime()-start.getTime())/86400000);
 const rawDay=Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime()-start.getTime())/86400000)+1;
 const before=rawDay<1, after=rawDay>totalDays, dayNo=Math.min(totalDays,Math.max(0,rawDay));
 const pct=after?100:before?0:Math.round(dayNo/totalDays*100);
 const daysToStart=Math.ceil((start.getTime()-new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime())/86400000);
 const [selected,setSelected]=useState(before?`${YEAR}-01-01`:after?`${YEAR}-12-31`:todayKey);
 const [editing,setEditing]=useState<Ev|null>(null);
 const [view,setView]=useState<ViewKey>('mood');
 const [feelingDraft,setFeelingDraft]=useState('');
 const [feelings,setFeelings]=useState<string[]>(()=>read('mission-year-feels-2027',[]));
 const datesRef=useRef<HTMLElement|null>(null);
 useEffect(()=>{safeSet('mission-year-feels-2027',JSON.stringify(feelings));},[feelings]);
 const data=useMemo(()=>readYearData(view),[view,selected,feelings]);
 const selectedView=views.find(v=>v.id===view)!;
 const count=data.dates.size;
 const totalAmount=Object.values(data.totals).reduce((n,v)=>n+v,0);
 const upcoming=p.importantEvents.filter(e=>e.date>=todayKey).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
 const evByDay=new Set(p.importantEvents.map(e=>e.date));
 const openEditor=(ev?:Ev)=>{setEditing(ev?{...ev}:{id:crypto.randomUUID(),title:'',date:''});setTimeout(()=>datesRef.current?.scrollIntoView({behavior:'smooth',block:'center'}),30);};
 const selDate=new Date(selected+'T00:00:00');
 const selEvents=p.importantEvents.filter(e=>e.date===selected);
 const monthTotal=Array.from({length:12},(_,m)=>Array.from({length:daysInMonth(m)},(_,i)=>data.dates.has(key(new Date(YEAR,m,i+1)))).filter(Boolean).length);
 const legendLabel=view==='mood'?'Mood recorded':view==='energy'?'Energy recorded':view==='stress'?'Stress recorded':view==='hydration'?'Hydration recorded':view==='sleep'?'Sleep recorded':view==='study'?'Study session logged':view==='workouts'?'Completed activity':view==='skills'?'Practice logged':view==='languages'?'Language practice logged':'Discovery recorded';
 const viewColor=view==='mood'?palette.blue:view==='energy'?palette.cream:view==='stress'?palette.red:view==='hydration'?palette.blue:view==='sleep'?palette.soil:view==='study'?palette.red:view==='workouts'?palette.blue:view==='skills'?palette.soil:view==='languages'?palette.red:palette.cream;
 const categoryLegend:Record<string,{label:string;color:string}[]>={mood:[{label:'Great',color:palette.blue},{label:'Good',color:palette.cream},{label:'Okay',color:palette.soil},{label:'Low',color:palette.red},{label:'Difficult',color:palette.brown}],energy:[{label:'High',color:palette.blue},{label:'Steady',color:palette.cream},{label:'Low',color:palette.soil}],stress:[{label:'Low',color:palette.blue},{label:'Steady',color:palette.cream},{label:'High',color:palette.red}],sleep:[{label:'Rested',color:palette.blue},{label:'Okay',color:palette.cream},{label:'Tired',color:palette.soil},{label:'Poor',color:palette.red}]};
 const legendItems=categoryLegend[view]||[{label:legendLabel,color:viewColor}];
 const addFeeling=()=>{const value=feelingDraft.trim();if(!value)return;setFeelings(v=>[...v,value]);setFeelingDraft('');};
 return <section className="yr">
  <header className="yr-mast">
   <div className="yr-mast-copy"><span className="wk-eyebrow">MISSION CONTROL · {YEAR}</span><h1>{YEAR}</h1><p>A year in the making.</p></div>
   <div className="yr-ring" role="img" aria-label={before?`${daysToStart} days until ${YEAR} begins`:`${pct} percent of ${YEAR} passed`}>
    <svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="52" className="yr-ring-bg"/><circle cx="65" cy="65" r="52" className="yr-ring-fg" strokeDasharray={2*Math.PI*52} strokeDashoffset={2*Math.PI*52*(1-pct/100)} transform="rotate(-90 65 65)"/></svg>
    <div><b>{before?daysToStart:pct+'%'}</b><span>{before?'DAYS TO GO':'LIVED'}</span></div>
   </div>
   <p className="yr-ring-cap">{before?<>Day one is 1 Jan {YEAR}.<br/>Plenty of time to get ready.</>:after?<>All {totalDays} days<br/>are in the books.</>:<>Day {dayNo} of {totalDays}.<br/>{totalDays-dayNo} days left.</>}</p>
   <dl className="wk-stats yr-stats"><div><dt>Total XP</dt><dd>{p.xp.toLocaleString('en-IN')}</dd></div><div><dt>Level {p.level}</dt><dd className="yr-lvl">{p.levels[p.level-1]}</dd></div><div><dt>Days showed up</dt><dd>{count}<small>/{totalDays}</small></dd></div><div><dt>Vision photos</dt><dd>{p.photoCount}</dd></div></dl>
  </header>

  <section className="yr-feels">
   <div className="yr-feels-copy"><span className="wk-eyebrow">A FEW WORDS FOR THE YEAR</span><h2>How 2027 Feels</h2><p>Little words for a whole year.</p></div>
   <form className="yr-feels-form" onSubmit={e=>{e.preventDefault();addFeeling();}}>
    <input aria-label="Add a word or feeling" value={feelingDraft} onChange={e=>setFeelingDraft(e.target.value)} placeholder=""/>
    <button type="submit" disabled={!feelingDraft.trim()}>ADD</button>
   </form>
   <div className="yr-feels-words">{feelings.map((word,i)=><span key={i}>{word}<button type="button" aria-label={`Remove ${word}`} onClick={()=>setFeelings(v=>v.filter((_,j)=>j!==i))}><Trash2 size={12}/></button></span>)}</div>
  </section>

  <section className="yr-at-glance">
   <div className="yr-glance-head"><div><span className="wk-eyebrow">THE YEAR, IN PATTERNS</span><h2>All Year at a Glance</h2><p>{selectedView.description}</p></div>
    <div className="yr-view-tabs" role="tablist" aria-label="Yearly data views">{views.map(v=><button key={v.id} type="button" role="tab" aria-selected={view===v.id} className={view===v.id?'active':''} onClick={()=>setView(v.id)}>{v.label}</button>)}</div>
   </div>
   <div className="yr-glance-body">
    <div className="yr-radial-wrap">
     <svg className="yr-radial" viewBox="0 0 340 340" role="img" aria-label={`2027 circular year tracker, ${selectedView.label}, ${count} recorded days`}>
      {Array.from({length:12},(_,m)=>{
       const n=daysInMonth(m), outer=150-m*7.1, inner=outer-5.8;
       return <g key={m}>
        {Array.from({length:n},(_,i)=>{
         const gap=.012, a0=-Math.PI/2+(i/n)*Math.PI*2+gap, a1=-Math.PI/2+((i+1)/n)*Math.PI*2-gap;
         const date=key(new Date(YEAR,m,i+1)), active=data.dates.has(date);
         return <path key={date} d={segmentPath(170,170,inner,outer,a0,a1)} fill={active?(data.colors[date]||viewColor):'rgba(74,46,39,.12)'} stroke="rgba(74,46,39,.32)" strokeWidth=".45" className={date===selected?'yr-segment-selected':''} onClick={()=>setSelected(date)} role="button" tabIndex={0} aria-label={`${months[m]} ${i+1}: ${active?legendLabel:'No record'}`} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(date)}}}/>;
        })}
       </g>;
      })}
      {shortMonths.map((m,i)=><text key={m} x="170" y={88+i*10.2} textAnchor="middle" className="yr-radial-month">{m}</text>)}
      <text x="170" y="218" textAnchor="middle" className="yr-radial-year">{YEAR}</text>
      {Array.from({length:31},(_,i)=>{const a=-Math.PI/2+(i/31)*Math.PI*2;const pt=polar(170,170,158,a);return <text key={i} x={pt.x} y={pt.y} textAnchor="middle" dominantBaseline="middle" className="yr-radial-day">{i+1}</text>;})}
     </svg>
    </div>
    <aside className="yr-glance-index">
     <span className="wk-eyebrow">COLOUR INDEX</span>
     {legendItems.map(item=><div className="yr-index-row" key={item.label}><i style={{background:item.color}}/><span>{item.label}</span></div>)}
     <div className="yr-index-row"><i className="yr-index-empty"/><span>No record</span></div>
     <div className="yr-index-note"><b>{count}</b><span>days with records</span></div>
     <div className="yr-index-note"><b>{totalAmount?view==='study'?Math.round(totalAmount/60)+'h '+totalAmount%60+'m':totalAmount:'—'}</b><span>{view==='study'?'study time':view==='workouts'?'activity records':view==='skills'?'practice records':view==='languages'?'language records':view==='lifestyle'?'discoveries':'recorded entries'}</span></div>
     <p className="yr-index-help">Select a day segment to inspect its date. The same ring layout is used for every view.</p>
    </aside>
   </div>
   <div className="yr-month-counts">{months.map((m,i)=><div key={m}><span>{m.slice(0,3)}</span><b>{monthTotal[i]}</b></div>)}</div>
   <div className="yr-selected-day"><div><span className="wk-eyebrow">{selDate.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span><b>{data.dates.has(selected)?legendLabel:'No record logged for this day'}</b></div><div>{selEvents.map(e=><span key={e.id} className="yr-event-chip">{e.title}</span>)}</div></div>
  </section>

  <div className="yr-lower">
   <section className="wk-dates yr-dates" ref={datesRef}>
    <div className="wk-dates-head"><div><span className="wk-dates-eyebrow">ON THE HORIZON</span><h2>Dates worth remembering</h2></div><button className="wk-plus" aria-label="Add a date" onClick={()=>openEditor()}><Plus size={16}/></button></div>
    <p className="wk-dates-sync">Shared with Important Dates on Today and the Week view.</p>
    {editing&&<form className="wk-date-form" onSubmit={e=>{e.preventDefault();if(editing.title.trim()&&editing.date){p.onSaveEvent({...editing,title:editing.title.trim()});setEditing(null);}}}>
     <label>EVENT NAME<input value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})} placeholder="Add an important date" autoFocus/></label>
     <label>DATE<input type="date" value={editing.date} onChange={e=>setEditing({...editing,date:e.target.value})}/></label>
     <div><button type="submit">SAVE</button><button type="button" onClick={()=>setEditing(null)}>CANCEL</button>{p.importantEvents.some(x=>x.id===editing.id)&&<button type="button" className="danger" onClick={()=>{p.onDeleteEvent(editing.id);setEditing(null);}}>DELETE</button>}</div>
    </form>}
    {upcoming.length?<ul className="wk-date-list">{upcoming.map(e=>{const d=new Date(e.date+'T00:00:00');return <li key={e.id}><button className="wk-date-row" onClick={()=>openEditor(e)} aria-label={`Edit ${e.title}`}><span className="wk-date-tile"><small>{d.toLocaleDateString('en-IN',{month:'short'}).toUpperCase()}</small><b>{d.getDate()}</b></span><span className="wk-date-body"><b>{e.title}</b><em>{d.toLocaleDateString('en-IN',{weekday:'long',year:'numeric'})}</em></span><i>{p.eventCountdown(e.date).replace(/^1 days/i,'1 day')}</i></button></li>;})}</ul>:!editing&&<p className="wk-dates-empty">Nothing coming up yet. Add a date when one matters.</p>}
   </section>
   <section className="yr-ladder" aria-label="Level ladder"><div className="wk-section-head"><span className="wk-eyebrow">THE LADDER · EACH LEVEL ASKS A LITTLE MORE</span><span className="wk-hint">You are on level {p.level}.</span></div><ol>{p.levels.map((n,i)=><li key={n} className={i+1<p.level?'done':i+1===p.level?'now':''}><b>{i+1}</b><span>{n}</span><small>{LEVEL_XP[i].toLocaleString('en-IN')} XP</small></li>)}</ol></section>
  </div>
  <div className="yr-note"><span>A SNAPSHOT, NOT A SCORECARD</span><p>Progress looks different in every area. Blank days are just days.</p><button onClick={p.goToday}>BACK TO TODAY →</button></div>
 </section>;
}
