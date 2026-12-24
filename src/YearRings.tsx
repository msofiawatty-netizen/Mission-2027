import { useMemo, useState } from 'react';

const YEAR = 2027;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const P = { cream:'#F5EFC6', red:'#4D0E12', blue:'#A5BCD6', soil:'#4A2E27', brown:'#231815', coral:'#D9694F', mustard:'#E3B04B', sage:'#9DB38A', sky:'#5F8FC4', leaf:'#6E9A5B', rose:'#E58F7A', rust:'#B5452F', plum:'#8C4A5E', peach:'#F0B58A', lime:'#C6D36B' };

export type LayerId = 'all'|'showed'|'habits'|'mood'|'energy'|'stress'|'sleep'|'hydration'|'study'|'productive'|'scrolling'|'spending'|'workouts'|'skills'|'languages'|'lifestyle';
type Layer = { id:LayerId; label:string; note:string; color:string };
export const LAYERS: Layer[] = [
 {id:'all',label:'Everything',note:'Every area combined. Each colour is one area you logged that day.',color:P.coral},
 {id:'showed',label:'Showed up',note:'Days you claimed your daily card on Today.',color:P.plum},
 {id:'habits',label:'Habits',note:'Habits ticked off in XP & Expenses.',color:P.lime},
 {id:'mood',label:'Mood',note:'Mood check-ins from Digital Wellbeing.',color:P.rose},
 {id:'energy',label:'Energy',note:'Mental energy check-ins from Digital Wellbeing.',color:P.mustard},
 {id:'stress',label:'Stress',note:'Stress check-ins from Digital Wellbeing.',color:P.rust},
 {id:'sleep',label:'Sleep',note:'Sleep quality from Digital Wellbeing.',color:P.sky},
 {id:'hydration',label:'Water',note:'Glasses of water from Digital Wellbeing.',color:P.blue},
 {id:'study',label:'Study',note:'Study sessions from Nerd Alert!',color:P.coral},
 {id:'productive',label:'Productive',note:'Productivity logs from XP & Expenses.',color:P.leaf},
 {id:'scrolling',label:'Scrolling',note:'Consumption logs from XP & Expenses.',color:P.plum},
 {id:'spending',label:'Spending',note:'Days you spent money, from the cashbook.',color:P.mustard},
 {id:'workouts',label:'Movement',note:'Completed activities from Get Stronger.',color:P.sage},
 {id:'skills',label:'Skills',note:'Practice and projects from Skilled Up.',color:P.sky},
 {id:'languages',label:'Languages',note:'Language practice.',color:P.rust},
 {id:'lifestyle',label:'Discoveries',note:'Finds you dropped on the Beyond the Books canvas.',color:P.peach},
];
const AREAS = LAYERS.filter(l=>l.id!=='all'&&l.id!=='showed');

export const dayKey = (m:number,d:number) => `${YEAR}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const dim = (m:number) => new Date(YEAR,m+1,0).getDate();
const read = <T,>(k:string,f:T):T => { try { const v=JSON.parse(localStorage.getItem(k)||'null'); return v ?? f; } catch { return f; } };

type LayerData = { totals:Record<string,number>; colors:Record<string,string>; labels:Record<string,string>; max:number };
const fmtMin = (n:number) => n>=60 ? `${Math.floor(n/60)}h${n%60?` ${n%60}m`:''}` : `${n}m`;

function layerData(id:Exclude<LayerId,'all'>): LayerData {
 const totals:Record<string,number>={}, colors:Record<string,string>={}, labels:Record<string,string>={};
 const add=(date:string,amount=1,color?:string,label?:string)=>{
  if(!date||!date.startsWith(String(YEAR)))return;
  totals[date]=(totals[date]||0)+amount; if(color)colors[date]=color; if(label)labels[date]=label;
 };
 if(id==='showed'){ const log=read<Record<string,boolean>>('mission-claim-log',{}); Object.keys(log).forEach(d=>log[d]&&add(d,1,undefined,'Claimed the daily card')); }
 else if(id==='habits'){ read<{done?:Record<string,string[]>}[]>('mission-productivity-habits-v1',[]).forEach(h=>Object.entries(h.done||{}).forEach(([d,v])=>v.includes('done')&&add(d,1))); }
 else if(id==='study'){ read<{sessions?:{date:string;minutes:number}[]}>('mission-nerd-alert-v1',{}).sessions?.forEach(s=>add(s.date,s.minutes||0)); }
 else if(id==='productive'||id==='scrolling'||id==='spending'){
  read<{date:string;section:string;amount:number}[]>('mission-xp-expenses-v2',[]).forEach(e=>{
   if(id==='productive'&&e.section==='productivity')add(e.date,e.amount||0);
   if(id==='scrolling'&&e.section==='consumption')add(e.date,e.amount||0);
   if(id==='spending'&&e.section==='expenses'&&e.amount<0)add(e.date,Math.abs(e.amount));
  });
 }
 else if(id==='workouts'||id==='skills'||id==='languages'||id==='lifestyle'){
  const key={workouts:'mission-hub-fitness',skills:'mission-hub-skills',languages:'mission-hub-languages',lifestyle:'mission-hub-discoveries'}[id];
  if(id==='lifestyle'){ const cv=read<Record<string,{date?:string}[]>>('mission-beyond-canvas-v1',{}); Object.values(cv).forEach(list=>Array.isArray(list)&&list.forEach(i=>i.date&&add(i.date,1))); }
  read<{date:string;minutes?:number;status?:string}[]>(key,[]).forEach(e=>{
   const ok = id==='workouts' ? (!e.status||e.status==='Completed') : id==='lifestyle' ? ['Finished','Keep this','In progress'].includes(e.status||'') : true;
   if(ok)add(e.date,Math.max(1,e.minutes||1));
  });
 }
 else {
  const rows=read<{date:string;mood?:string;energy?:string;stress?:string;sleep?:string;water?:number}[]>('mission-digital-wellbeing-2027',[]);
  const maps:Record<string,Record<string,string>>={
   mood:{Great:P.mustard,Good:P.sage,Okay:P.blue,Low:P.coral,Difficult:P.plum},
   energy:{High:P.mustard,Steady:P.peach,Low:P.rust},
   stress:{Low:P.sage,Steady:P.mustard,High:P.rust},
   sleep:{Rested:P.sky,Okay:P.blue,Tired:P.peach,Poor:P.plum},
  };
  rows.forEach(r=>{
   if(id==='hydration'){ if((r.water||0)>0)add(r.date,r.water||0,undefined,`${(r.water||0)*200} ml`); return; }
   const v=(r as any)[id] as string|undefined;
   if(v)add(r.date,1,maps[id][v]||P.soil,v);
  });
 }
 return { totals, colors, labels, max:Math.max(1,...Object.values(totals)) };
}

/** Everything the tracker needs for one render: each area's data, plus counts per day. */
export function useYearData(tick:unknown){
 return useMemo(()=>{
  const per = {} as Record<Exclude<LayerId,'all'>,LayerData>;
  [...LAYERS.filter(l=>l.id!=='all')].forEach(l=>{ per[l.id as Exclude<LayerId,'all'>]=layerData(l.id as Exclude<LayerId,'all'>); });
  const counts:Record<string,number>={};
  AREAS.forEach(a=>Object.keys(per[a.id as Exclude<LayerId,'all'>].totals).forEach(d=>{counts[d]=(counts[d]||0)+1;}));
  return { per, counts };
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[tick]);
}
type YD = ReturnType<typeof useYearData>;

/** Resolve a day cell for a layer into a fill colour and opacity (or null if nothing logged). */
function areaColours(date:string, yd:YD){
 return AREAS.filter(a=>yd.per[a.id as Exclude<LayerId,'all'>].totals[date]).map(a=>{const d=yd.per[a.id as Exclude<LayerId,'all'>];return d.colors[date]||a.color;});
}
function cellFor(layer:LayerId, date:string, yd:YD){
 if(layer==='all'){ const cols=areaColours(date,yd); if(!cols.length) return null; return { fill:cols[0], op:1, cols }; }
 const d=yd.per[layer]; const t=d.totals[date]; if(!t) return null;
 const meta=LAYERS.find(l=>l.id===layer)!;
 const cat=!!d.colors[date];
 return { cols:undefined as string[]|undefined, fill:d.colors[date]||meta.color, op:cat?1:Math.min(1,.55+.45*(t/d.max)) };
}
export function summary(layer:LayerId, yd:YD){
 const dates = layer==='all' ? Object.keys(yd.counts) : Object.keys(yd.per[layer].totals);
 return dates.length;
}

const polar=(r:number,a:number)=>({x:170+r*Math.cos(a),y:170+r*Math.sin(a)});
const seg=(r1:number,r2:number,s:number,e:number)=>{
 const a=polar(r2,s),b=polar(r2,e),c=polar(r1,e),d=polar(r1,s);
 return `M${a.x.toFixed(2)} ${a.y.toFixed(2)}A${r2} ${r2} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}L${c.x.toFixed(2)} ${c.y.toFixed(2)}A${r1} ${r1} 0 0 0 ${d.x.toFixed(2)} ${d.y.toFixed(2)}Z`;
};
const LABEL=1.7, SLOTS=31+LABEL; // label wedge then 31 day slots
const todayStr=()=>{const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`};

type RadialProps={layer:LayerId;yd:YD;selected?:string;onSelect?:(d:string)=>void;mini?:boolean;events?:Set<string>};
export function Radial({layer,yd,selected,onSelect,mini,events}:RadialProps){
 const today=todayStr();
 const start=-Math.PI/2, per=2*Math.PI/SLOTS;
 return <svg className={mini?'yrr yrr-mini':'yrr'} viewBox="0 0 340 340" role={mini?'img':'group'} aria-label={`${YEAR} ring tracker, ${LAYERS.find(l=>l.id===layer)!.label}`}>
  <defs><pattern id="yrr-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(245,239,198,.3)" strokeWidth=".9"/></pattern></defs>
  {Array.from({length:12},(_,m)=>{
   const outer=150-m*7.1, inner=outer-5.8, n=dim(m);
   return <g key={m}>
    {Array.from({length:31},(_,i)=>{
     const a0=start+(i*per)+.008, a1=start+((i+1)*per)-.008, d=seg(inner,outer,a0,a1);
     if(i>=n) return <path key={i} d={d} fill="url(#yrr-hatch)" stroke="none" opacity=".55"/>;
     const date=dayKey(m,i+1), c=cellFor(layer,date,yd), future=date>today;
     const isSel=date===selected, isToday=date===today;
     const cls=['yrr-cell',!c&&'yrr-empty',future&&'yrr-future',isSel&&'yrr-sel',isToday&&'yrr-today',events?.has(date)&&'yrr-ev'].filter(Boolean).join(' ');
     const multi=!!(c&&c.cols&&c.cols.length>1);
     const slices=multi?c!.cols!.map((col,k,arr)=><path key={'s'+k} d={seg(inner,outer,a0+(a1-a0)*k/arr.length,a0+(a1-a0)*(k+1)/arr.length)} fill={col} stroke="none" pointerEvents="none"/>):null;
     return <g key={i}>{slices}<path d={d} className={cls} fill={multi?'transparent':c?c.fill:undefined} fillOpacity={multi?0:c?c.op:undefined}
      onClick={onSelect?()=>onSelect(date):undefined}
      {...(onSelect&&!mini?{role:'button',tabIndex:0,'aria-label':`${MONTHS[m]} ${i+1}${c?': logged':': nothing logged'}`,onKeyDown:(e:React.KeyboardEvent)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(date)}}}:{})}/></g>;
    })}
   </g>;
  })}
  {!mini&&<>
   {SHORT.map((s,m)=>{ const r=150-m*7.1-2.9, a=start-(LABEL/2)*per, p=polar(r,a);
    return <text key={s} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" className="yrr-month">{s}</text>; })}
   {Array.from({length:31},(_,i)=>{ const p=polar(159,start+(i+.5)*per); return <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" className="yrr-day">{i+1}</text>; })}
   <text x="170" y="164" textAnchor="middle" className="yrr-year">{YEAR}</text>
   <text x="170" y="182" textAnchor="middle" className="yrr-sub">{LAYERS.find(l=>l.id===layer)!.label.toUpperCase()}</text>
  </>}
 </svg>;
}

/** The pixel-grid alternative: days down the side, months across. */
export function Pixels({layer,yd,selected,onSelect}:Omit<RadialProps,'mini'|'events'>){
 const today=todayStr();
 return <div className="yrp" role="group" aria-label={`${YEAR} year in pixels`}>
  <div className="yrp-head"><span/>{SHORT.map(s=><b key={s}>{s[0]}</b>)}</div>
  {Array.from({length:31},(_,i)=><div className="yrp-row" key={i}>
   <b>{i+1}</b>
   {Array.from({length:12},(_,m)=>{
    if(i>=dim(m)) return <i key={m} className="yrp-void"/>;
    const date=dayKey(m,i+1), c=cellFor(layer,date,yd);
    return <button key={m} type="button" aria-label={`${MONTHS[m]} ${i+1}`} className={['yrp-cell',!c&&'yrp-empty',date>today&&'yrp-future',date===selected&&'yrp-sel',date===today&&'yrp-today'].filter(Boolean).join(' ')} style={c?{background:c.cols&&c.cols.length>1?`linear-gradient(90deg,${c.cols.map((x,k,a)=>`${x} ${k/a.length*100}% ${(k+1)/a.length*100}%`).join(',')})`:c.fill,opacity:c.op}:undefined} onClick={()=>onSelect?.(date)}/>;
   })}
  </div>)}
 </div>;
}

type Ev={id:string;title:string;date:string};
export default function YearTracker({selected,setSelected,events,tick}:{selected:string;setSelected:(d:string)=>void;events:Ev[];tick:unknown}){
 const [layer,setLayer]=useState<LayerId>('all');
 const [mode,setMode]=useState<'rings'|'pixels'>('rings');
 const yd=useYearData(tick);
 const meta=LAYERS.find(l=>l.id===layer)!;
 const evSet=useMemo(()=>new Set(events.map(e=>e.date)),[events]);
 const count=summary(layer,yd);
 const monthCounts=Array.from({length:12},(_,m)=>Array.from({length:dim(m)},(_,i)=>dayKey(m,i+1)).filter(d=>(layer==='all'?yd.counts[d]:yd.per[layer].totals[d])).length);
 const total = layer==='all' ? Object.values(yd.counts).reduce((a,b)=>a+b,0) : Object.values(yd.per[layer].totals).reduce((a,b)=>a+b,0);
 const totalText = layer==='all' ? `${total} entries` : layer==='study'||layer==='productive'||layer==='scrolling' ? fmtMin(total) : layer==='spending' ? `₹${total.toLocaleString('en-IN')}` : layer==='hydration' ? `${total*200/1000} L` : `${total} logged`;
 const sd=new Date(selected+'T00:00:00');
 const dayRows=AREAS.map(a=>{const d=yd.per[a.id as Exclude<LayerId,'all'>];const t=d.totals[selected];if(!t)return null;
  const text = d.labels[selected] || (a.id==='study'||a.id==='productive'||a.id==='scrolling'?fmtMin(t):a.id==='spending'?`₹${t}`:a.id==='hydration'?`${t*200} ml`:'logged');
  return {a,text};}).filter(Boolean) as {a:Layer;text:string}[];
 const showed=!!yd.per.showed.totals[selected];
 const legend:{label:string;color:string}[] = layer==='mood'?[['Great',P.mustard],['Good',P.sage],['Okay',P.blue],['Low',P.coral],['Difficult',P.plum]].map(([label,color])=>({label,color})):
  layer==='energy'?[['High',P.mustard],['Steady',P.peach],['Low',P.rust]].map(([label,color])=>({label,color})):
  layer==='stress'?[['Low',P.sage],['Steady',P.mustard],['High',P.rust]].map(([label,color])=>({label,color})):
  layer==='sleep'?[['Rested',P.sky],['Okay',P.blue],['Tired',P.peach],['Poor',P.plum]].map(([label,color])=>({label,color})):[];
 return <section className="yr-at-glance yrt">
  <div className="yr-glance-head">
   <div><span className="wk-eyebrow">THE YEAR, IN PATTERNS</span><h2>All Year at a Glance</h2><p>Every day you log something, its block fills in.</p></div>
   <div className="yrt-mode" role="group" aria-label="Chart style">
    <button type="button" className={mode==='rings'?'active':''} onClick={()=>setMode('rings')}>Rings</button>
    <button type="button" className={mode==='pixels'?'active':''} onClick={()=>setMode('pixels')}>Pixels</button>
   </div>
  </div>

  <div className="yrt-minis" role="tablist" aria-label="Choose what to track">
   {LAYERS.map(l=><button key={l.id} type="button" role="tab" aria-selected={layer===l.id} className={'yrt-mini'+(layer===l.id?' active':'')} onClick={()=>setLayer(l.id)}>
    <Radial layer={l.id} yd={yd} mini/>
    <span>{l.label}</span><b>{summary(l.id,yd)}</b>
   </button>)}
  </div>

  <div className="yr-glance-body yrt-body">
   <div className="yr-radial-wrap yrt-chart">
    {mode==='rings'?<Radial layer={layer} yd={yd} selected={selected} onSelect={setSelected} events={evSet}/>:<Pixels layer={layer} yd={yd} selected={selected} onSelect={setSelected}/>}
   </div>
   <aside className="yr-glance-index yrt-side">
    <span className="wk-eyebrow">{meta.label.toUpperCase()}</span>
    <p className="yrt-note">{meta.note}</p>
    {layer==='all'?<div className="yrt-key">{AREAS.map(a=><div className="yr-index-row" key={a.id}><i style={{background:a.color}}/><span>{a.label}</span></div>)}</div>
     : legend.length?legend.map(x=><div className="yr-index-row" key={x.label}><i style={{background:x.color}}/><span>{x.label}</span></div>)
     : <div className="yr-index-row"><i style={{background:meta.color}}/><span>Logged (deeper = more)</span></div>}
    <div className="yr-index-row"><i className="yr-index-empty"/><span>Nothing yet</span></div>
    <div className="yr-index-note"><b>{count}</b><span>days filled</span></div>
    <div className="yr-index-note"><b>{totalText}</b><span>so far in {YEAR}</span></div>
   </aside>
  </div>

  <div className="yr-month-counts">{MONTHS.map((m,i)=><div key={m}><span>{m.slice(0,3)}</span><b>{monthCounts[i]}</b></div>)}</div>

  <div className="yr-selected-day yrt-day">
   <div><span className="wk-eyebrow">{sd.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span>
    {(dayRows.length||showed)?<div className="yrt-chips">{showed&&<span className="yrt-chip"><i style={{background:P.red}}/>Showed up</span>}{dayRows.map(r=><span className="yrt-chip" key={r.a.id}><i style={{background:r.a.color}}/>{r.a.label}<em>{r.text}</em></span>)}</div>:<b>Nothing logged for this day yet</b>}
   </div>
   <div>{events.filter(e=>e.date===selected).map(e=><span key={e.id} className="yr-event-chip">{e.title}</span>)}</div>
  </div>
 </section>;
}
