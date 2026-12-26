import {useEffect,useState} from 'react';
import {BarChart3,Check,Clock3,Coins,Monitor,Pencil,Plus,Trash2,Wallet} from 'lucide-react';
import {levelFor,readTotalXp} from './levels';
import {safeSet} from './store';

type Section='expenses'|'productivity'|'consumption'|'reports';
type IncomeItem={id:string;date:string;title:string;source:string;amount:number;status:'Pending'|'Received';entryId?:string};
type WishItem={id:string;title:string;price:number;link:string;image?:string;status:'Want it'|'Considering'|'Bought'|'Decided against'};
type GoalItem={id:string;title:string;target:number;current:number;image?:string};
type SavingItem={id:string;date:string;amount:number;note:string;goalId?:string};
type Habit={id:string;title:string;days:string[];done:Record<string,string[]>;paused?:boolean;reminder?:string;lastNotified?:string};
type Entry={id:string;date:string;section:'expenses'|'productivity'|'consumption';category:string;amount:number;note:string;start?:string};
type Transfer={id:string;date:string;cycle:string;amount:number};
type Allow={def:number;by:Record<string,number>};
const STORE='mission-xp-expenses-v2';
const TRANSFERS='mission-savings-transfers-v1';
const ALLOW='mission-allowance-v1';
const INCOME='mission-income-items-v1', SAVINGS='mission-savings-contributions-v1', WISHLIST='mission-wishlist-v1', GOALS='mission-financial-goals-v1';
const pad=(n:number)=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
const nowTime=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const CAT_COL:Record<string,string>={Food:'#D9694F',Travel:'#5F8FC4',Books:'#6E9A5B',Snacks:'#E3B04B',Fun:'#8C4A5E',Other:'#F0B58A'};
function Jar({pct}:{pct:number}){const p=Math.max(0,Math.min(1,pct)),y=96-p*70,low=p<.2;return <svg className="xp-jar" viewBox="0 0 100 120" role="img" aria-label={Math.round(p*100)+'% of the allowance left'}><defs><clipPath id="xpjar"><path d="M22 30h56v66a14 14 0 0 1-14 14H36a14 14 0 0 1-14-14z"/></clipPath></defs><g clipPath="url(#xpjar)"><rect x="0" y={y} width="100" height="120" fill={low?'#D9694F':'#E3B04B'} opacity=".92"/><path className="xp-jar-wave" d={`M0 ${y} q12 -6 25 0 t25 0 t25 0 t25 0 V120 H0z`} fill={low?'#e48a72':'#f0c870'}/>{p>0&&[[38,100],[56,104],[68,98],[46,92],[60,88]].map(([cx,cy],i)=>cy>y+6&&<circle key={i} cx={cx} cy={cy} r="5" fill="none" stroke="#7a4a12" strokeOpacity=".55" strokeWidth="1.5"/>)}</g><path d="M22 30h56v66a14 14 0 0 1-14 14H36a14 14 0 0 1-14-14z" fill="none" stroke="#F5EFC6" strokeOpacity=".75" strokeWidth="2.5"/><rect x="18" y="16" width="64" height="14" rx="4" fill="#231815" stroke="#F5EFC6" strokeOpacity=".75" strokeWidth="2.5"/><path d="M30 38v50" stroke="#fff" strokeOpacity=".25" strokeWidth="4" strokeLinecap="round"/></svg>}
const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n||0);
const duration=(n:number)=>`${Math.floor(n/60)}h ${String(n%60).padStart(2,'0')}m`;
const cycleStart=(date:string)=>{const d=new Date(date+'T00:00:00');if(d.getDate()<26)d.setMonth(d.getMonth()-1);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-26'};
const shortDate=(d:Date,year=false)=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short',...(year?{year:'numeric'}:{})});
const cycleLabel=(key:string)=>{const s=new Date(key+'T00:00:00');const e=new Date(s.getFullYear(),s.getMonth()+1,25);return shortDate(s)+' – '+shortDate(e,true)};
const read=<T,>(key:string,fallback:T):T=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const readAllow=():Allow=>{const a=read<Partial<Allow>>(ALLOW,{});return {def:Number(a.def)>=0&&a.def!==undefined?Number(a.def):3000,by:a.by||{}}};
const activityCategories=['Study','German practice','Personal project','Skill practice','Reading','Movement','Rest','Meals','Sleep','Other'];
const platforms=['Instagram','YouTube','Pinterest','Other'];
const expenseChips=['Food','Travel','Books','Snacks','Fun','Other'];
const noXp=['Rest','Meals','Sleep','Other'];
const minuteChips=[15,30,45,60,90,120];

type Log={category:string;amount:number;note:string;start:string};
function QuickForm({kind,cats,recent,onLog}:{kind:'productivity'|'consumption';cats:string[];recent:Entry[];onLog:(l:Log)=>void}){
 const [cat,setCat]=useState(cats[0]);
 const [mins,setMins]=useState(30);
 const [note,setNote]=useState('');
 const [start,setStart]=useState(nowTime());
 const xpGain=kind==='productivity'&&!noXp.includes(cat)?Math.floor(mins/30)*10:0;
 const endedJustNow=()=>{const d=new Date();const m=Math.max(0,d.getHours()*60+d.getMinutes()-mins);setStart(pad(Math.floor(m/60))+':'+pad(m%60))};
 const submit=()=>{if(!(mins>=1))return;onLog({category:cat,amount:Math.round(mins),note:note.trim(),start});setNote('');setStart(nowTime())};
 return <div className="xp2-quick">
  {recent.length>0&&<div className="xp2-row"><small>AGAIN?</small><div className="xp2-chips">{recent.map(r=><button type="button" key={r.id} className="xp2-chip ghost" onClick={()=>{setCat(r.category);setNote(r.note);setMins(r.amount)}}>{r.category}{r.note?' · '+r.note:''} <em>{r.amount}m</em></button>)}</div></div>}
  <div className="xp2-row"><small>{kind==='productivity'?'ACTIVITY':'PLATFORM'}</small><div className="xp2-chips">{cats.map(c=><button type="button" key={c} className={'xp2-chip'+(cat===c?' on':'')} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div></div>
  <div className="xp2-row"><small>HOW LONG</small><div className="xp2-chips">{minuteChips.map(m=><button type="button" key={m} className={'xp2-chip'+(mins===m?' on':'')} aria-pressed={mins===m} onClick={()=>setMins(m)}>{m<60?m+' min':m%60?Math.floor(m/60)+'h '+m%60:m/60+' h'}</button>)}<label className="xp2-custom"><input type="number" min="1" inputMode="numeric" aria-label="Custom minutes" value={mins||''} onChange={e=>setMins(Number(e.target.value))}/><span>min</span></label></div></div>
  <div className="xp2-row"><small>STARTED</small><div className="xp2-chips"><input className="xp2-time" type="time" aria-label="Start time" value={start} onChange={e=>setStart(e.target.value)}/><button type="button" className="xp2-chip ghost" onClick={()=>setStart(nowTime())}>Now</button><button type="button" className="xp2-chip ghost" onClick={endedJustNow}>Just ended</button></div></div>
  <div className="xp2-row xp2-note"><small>NOTE</small><input value={note} onChange={e=>setNote(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')submit()}} placeholder={kind==='productivity'?'What did you work on? (optional)':'What did you watch? (optional)'}/></div>
  <div className="xp2-submit"><span>{kind==='productivity'?(xpGain?<>Earns <b>+{xpGain} XP</b></>:'Logged for the picture, no XP for this one'):'Counts toward today\u2019s content budget'}</span><button type="button" onClick={submit}><Plus size={15}/> LOG IT</button></div>
 </div>;
}

const burst=(n:number,r1:number,r2:number)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n-Math.PI/2;const r=i%2?r2:r1;return (50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1)}).join(' ');
export default function XPTracker(){
 const [section,setSection]=useState<Section>('expenses');
 const [incomeItems,setIncomeItems]=useState<IncomeItem[]>(()=>read(INCOME,[]));
 const [savingsItems,setSavingsItems]=useState<SavingItem[]>(()=>read(SAVINGS,[]));
 const [wishItems,setWishItems]=useState<WishItem[]>(()=>read(WISHLIST,[]));
 const [goalItems,setGoalItems]=useState<GoalItem[]>(()=>read(GOALS,[]));
 const [financeTitle,setFinanceTitle]=useState(''),[financeAmount,setFinanceAmount]=useState(''),[financeExtra,setFinanceExtra]=useState(''),[financeImage,setFinanceImage]=useState('');
 const [goalContribution,setGoalContribution]=useState<Record<string,string>>({});
 const [entries,setEntries]=useState<Entry[]>(()=>read(STORE,[]));
 const [transfers,setTransfers]=useState<Transfer[]>(()=>read(TRANSFERS,[]));
 const [allow,setAllow]=useState<Allow>(readAllow);
 const [editAllow,setEditAllow]=useState(false);
 const [allowInput,setAllowInput]=useState('');
 const [openCycle,setOpenCycle]=useState<string|null>(null);
 const [expenseSign,setExpenseSign]=useState<'spent'|'earned'>('spent');
 const [qeChip,setQeChip]=useState('Food');
 const [qeAmount,setQeAmount]=useState('');
 const [qeNote,setQeNote]=useState('');
 const [showTransfer,setShowTransfer]=useState(false);
 const [transferAmount,setTransferAmount]=useState('');
 const [xp,setXp]=useState(readTotalXp());
 const [contentLimit,setContentLimit]=useState(()=>Number(localStorage.getItem('mission-consumption-limit')||120));
 const [habits,setHabits]=useState<Habit[]>(()=>read('mission-productivity-habits-v1',[]));
 const [habitDraft,setHabitDraft]=useState('');
 const saveHabits=(next:Habit[])=>{setHabits(next);safeSet('mission-productivity-habits-v1',JSON.stringify(next))};
 useEffect(()=>{const timer=window.setInterval(()=>{if(!('Notification'in window)||Notification.permission!=='granted')return;const d=new Date(),clock=pad(d.getHours())+':'+pad(d.getMinutes()),date=today();const due=habits.filter(h=>!h.paused&&h.reminder===clock&&h.lastNotified!==date);if(!due.length)return;due.forEach(h=>new Notification('Mission 2027 · Habit reminder',{body:h.title}));saveHabits(habits.map(h=>due.some(x=>x.id===h.id)?{...h,lastNotified:date}:h))},30000);return()=>window.clearInterval(timer)},[habits]);

 const weekKeys=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+i);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')});
 const saveEntries=(next:Entry[])=>{setEntries(next);safeSet(STORE,JSON.stringify(next))};
 const saveTransfers=(next:Transfer[])=>{setTransfers(next);safeSet(TRANSFERS,JSON.stringify(next))};
 const saveIncome=(next:IncomeItem[])=>{setIncomeItems(next);safeSet(INCOME,JSON.stringify(next))};
 const saveSavings=(next:SavingItem[])=>{setSavingsItems(next);safeSet(SAVINGS,JSON.stringify(next))};
 const saveWishlist=(next:WishItem[])=>{setWishItems(next);safeSet(WISHLIST,JSON.stringify(next))};
 const saveGoals=(next:GoalItem[])=>{setGoalItems(next);safeSet(GOALS,JSON.stringify(next))};
 const updateEntry=(id:string,patch:Partial<Entry>)=>{saveEntries(entries.map(item=>item.id===id?{...item,...patch}:item));if(patch.amount!==undefined||patch.date){saveIncome(incomeItems.map(i=>i.entryId===id?{...i,...(patch.amount!==undefined?{amount:patch.amount}:{}),...(patch.date?{date:patch.date}:{})}:i))}};
 const allowanceFor=(key:string)=>allow.by[key]??allow.def;
 const cycle=cycleStart(today());
 const allowance=allowanceFor(cycle);
 const currentCycle=entries.filter(e=>e.section==='expenses'&&cycleStart(e.date)===cycle);
 const alreadyTransferred=transfers.filter(t=>t.cycle===cycle).reduce((n,t)=>n+t.amount,0);
 const balance=allowance+currentCycle.reduce((n,e)=>n+e.amount,0)-alreadyTransferred;
 const income=currentCycle.filter(e=>e.amount>0).reduce((n,e)=>n+e.amount,0);
 const totalSaved=transfers.reduce((n,t)=>n+t.amount,0)+savingsItems.reduce((n,e)=>n+e.amount,0);
 const pendingIncome=incomeItems.filter(i=>i.status==='Pending').reduce((n,i)=>n+i.amount,0);
 const spent=-currentCycle.filter(e=>e.amount<0).reduce((n,e)=>n+e.amount,0);
 const cycleEnd=(()=>{const s=new Date(cycle+'T00:00:00');return new Date(s.getFullYear(),s.getMonth()+1,25)})();
 const daysLeft=Math.max(0,Math.round((cycleEnd.getTime()-new Date(today()+'T00:00:00').getTime())/864e5)+1);
 const dots=(()=>{const out:{k:string;day:number;sp:number;ea:number;state:string;now:boolean}[]=[];for(let d=new Date(cycle+'T00:00:00');d<=cycleEnd;d.setDate(d.getDate()+1)){const k=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const es=currentCycle.filter(e=>e.date===k);const sp=-es.filter(e=>e.amount<0).reduce((n,e)=>n+e.amount,0),ea=es.filter(e=>e.amount>0).reduce((n,e)=>n+e.amount,0);out.push({k,day:d.getDate(),sp,ea,state:k>today()?'future':sp?'spent':ea?'earned':'kept',now:k===today()})}return out})();
 const spentPct=Math.min(100,Math.round(spent/Math.max(1,allowance+income)*100));
 const isSavingsDay=new Date().getDate()===26;
 const previous=new Date();previous.setMonth(previous.getMonth()-1);
 const previousCycle=previous.getFullYear()+'-'+pad(previous.getMonth()+1)+'-26';
 const previousBalance=allowanceFor(previousCycle)+entries.filter(e=>e.section==='expenses'&&cycleStart(e.date)===previousCycle).reduce((n,e)=>n+e.amount,0)-transfers.filter(t=>t.cycle===previousCycle).reduce((n,t)=>n+t.amount,0);
 const pastCycles=Array.from(new Set([...entries.filter(e=>e.section==='expenses').map(e=>cycleStart(e.date)),...transfers.map(t=>t.cycle)])).filter(k=>k!==cycle).sort().reverse().map(k=>{
  const list=entries.filter(e=>e.section==='expenses'&&cycleStart(e.date)===k).sort((a,b)=>a.date.localeCompare(b.date));
  const earned=list.filter(e=>e.amount>0).reduce((n,e)=>n+e.amount,0);
  const out=-list.filter(e=>e.amount<0).reduce((n,e)=>n+e.amount,0);
  const saved=transfers.filter(t=>t.cycle===k).reduce((n,t)=>n+t.amount,0);
  const base=allowanceFor(k);
  return {key:k,list,earned,out,saved,base,left:base+earned-out-saved};
 });
 const activity=entries.filter(e=>e.section==='productivity'&&e.date===today());
 const consumption=entries.filter(e=>e.section==='consumption'&&e.date===today());
 const productiveMinutes=activity.filter(e=>!noXp.includes(e.category)).reduce((n,e)=>n+e.amount,0);
 const consumedMinutes=consumption.reduce((n,e)=>n+e.amount,0);
 const limit=contentLimit;
 const dailyConsumption=entries.filter(e=>e.section==='consumption').reduce<Record<string,number>>((acc,e)=>{acc[e.date]=(acc[e.date]||0)+e.amount;return acc},{});
 const overageAll=Object.values(dailyConsumption).reduce((n,total)=>n+Math.max(0,total-limit),0);
 const recoveryAll=entries.filter(e=>e.section==='productivity'&&!noXp.includes(e.category)).reduce((n,e)=>n+e.amount,0);
 const deficit=Math.max(0,overageAll*2-recoveryAll);
 const lv=levelFor(xp);
 const recentFor=(sec:Entry['section'])=>{const seen=new Set<string>();return entries.filter(e=>e.section===sec&&e.amount>0).slice().reverse().filter(e=>{const k=e.category+'|'+e.note;if(seen.has(k))return false;seen.add(k);return true}).slice(0,4)};
 const logTime=(sec:'productivity'|'consumption',l:Log)=>{
  saveEntries([...entries,{id:crypto.randomUUID(),date:today(),section:sec,category:l.category,amount:l.amount,note:l.note,start:l.start}]);
  if(sec==='productivity'&&!noXp.includes(l.category)){const next=readTotalXp()+Math.floor(l.amount/30)*10;safeSet('mission-total-xp',String(next));setXp(next);window.dispatchEvent(new CustomEvent('mission-xp-update',{detail:next}))}
 };
 const addExpense=()=>{
  const value=Math.abs(Number(qeAmount));if(!Number.isFinite(value)||value===0)return;
  saveEntries([...entries,{id:crypto.randomUUID(),date:today(),section:'expenses',category:qeChip,amount:expenseSign==='spent'?-value:value,note:qeNote.trim()||qeChip}]);
  setQeAmount('');setQeNote('');
 };
 const saveAllowance=()=>{
  const v=Math.round(Number(allowInput));if(!Number.isFinite(v)||v<0)return;
  const by={...allow.by};
  [...entries.filter(e=>e.section==='expenses').map(e=>cycleStart(e.date)),...transfers.map(t=>t.cycle)].forEach(k=>{if(k!==cycle&&by[k]===undefined)by[k]=allow.def});
  by[cycle]=v;const next={def:v,by};setAllow(next);safeSet(ALLOW,JSON.stringify(next));setEditAllow(false);
 };
 const remove=(id:string)=>{saveEntries(entries.filter(e=>e.id!==id));const linked=incomeItems.find(i=>i.entryId===id);if(linked)saveIncome(incomeItems.map(i=>i.id===id?{...i,status:'Pending',entryId:undefined}:i))};
 const addTransfer=()=>{const value=Math.min(Math.max(0,Number(transferAmount)),Math.max(0,previousBalance));if(!value)return;saveTransfers([...transfers,{id:crypto.randomUUID(),date:today(),cycle:previousCycle,amount:value}]);setShowTransfer(false);setTransferAmount('')};
 const timeline=[...activity,...consumption].sort((a,b)=>(a.start||'').localeCompare(b.start||''));
 const timelineHours=Array.from({length:24},(_,i)=>i);
 const hubRecords=['mission-hub-fitness','mission-hub-skills','mission-hub-languages','mission-hub-discoveries'].flatMap(k=>{try{return JSON.parse(localStorage.getItem(k)||'[]') as {id:string;date:string;title:string;category?:string;minutes?:number}[]}catch{return []}});
 const studyRecords=(()=>{try{return (JSON.parse(localStorage.getItem('mission-nerd-alert-v1')||'{}').sessions||[]) as {id:string;date:string;minutes:number;note:string}[]}catch{return []}})();
 const wellbeingRecords=(()=>{try{return JSON.parse(localStorage.getItem('mission-digital-wellbeing-2027')||'[]') as {date:string;mood?:string;energy?:string;stress?:string;sleep?:string;water?:number}[]}catch{return []}})();
 const allActivity=[...entries.filter(e=>e.section==='productivity').map(e=>({id:e.id,date:e.date,label:e.category,category:e.category,minutes:e.amount,source:'Personal log'})),...hubRecords.map(e=>({id:e.id,date:e.date,label:e.title,category:e.category||'Personal page',minutes:e.minutes||0,source:'Personal page'})),...studyRecords.map(e=>({id:e.id,date:e.date,label:e.note||'Study session',category:'Study',minutes:e.minutes,source:'Nerd Alert!'}))];
 const reportMonth=today().slice(0,7), reportWeekStart=weekKeys[0], reportWeekEnd=weekKeys[6];
 const weekActivity=allActivity.filter(e=>e.date>=reportWeekStart&&e.date<=reportWeekEnd);
 const monthActivity=allActivity.filter(e=>e.date?.startsWith(reportMonth));
 const monthWellbeing=wellbeingRecords.filter(e=>e.date?.startsWith(reportMonth));
 const totalMinutes=(list:{minutes:number}[])=>list.reduce((n,e)=>n+(e.minutes||0),0);
 const monthBySource=Object.entries(monthActivity.reduce<Record<string,number>>((a,e)=>{a[e.source]=(a[e.source]||0)+(e.minutes||0);return a},{})).sort((a,b)=>b[1]-a[1]);
 const monthByDay=Object.entries(monthActivity.reduce<Record<string,number>>((a,e)=>{a[e.date]=(a[e.date]||0)+(e.minutes||0);return a},{})).sort((a,b)=>b[0].localeCompare(a[0]));

 const nav=[{id:'expenses' as const,label:'Expenses',sub:'THE LEDGER',icon:Wallet},{id:'productivity' as const,label:'Productivity',sub:'THE SHAPE OF TODAY',icon:Clock3},{id:'consumption' as const,label:'Consumption',sub:'CONTENT & BALANCE',icon:Monitor},{id:'reports' as const,label:'Reports',sub:'THE BIG PICTURE',icon:BarChart3}];
 return <main className={'xp-page xp2 xp-'+section}>
  <header className="xp2-mast">
   <div className="xp2-title"><span>MISSION 2027 · PERSONAL SYSTEMS</span><h1>XP <i>&amp;</i> Expenses</h1><svg viewBox="0 0 260 12" aria-hidden="true"><path d="M2 7c13-8 26 8 39 0s26 8 39 0 26 8 39 0 26 8 39 0 26 8 39 0 26 8 39 0" fill="none" stroke="#D9694F" strokeWidth="3" strokeLinecap="round"/></svg><p>What you spend, the hours you shape, the content you take in.</p></div>
   <div className="xp2-badge" aria-label={'Level '+lv.level+', '+lv.name}>
    <svg viewBox="0 0 100 100" aria-hidden="true"><polygon points={burst(14,49,41)} fill="#E3B04B"/><circle cx="50" cy="50" r="33" fill="#231815"/><circle cx="50" cy="50" r="33" fill="none" stroke="#F5EFC6" strokeOpacity=".25" strokeDasharray="2 3"/></svg>
    <div><small>LEVEL</small><b>{lv.level}</b></div>
    <p><strong>{lv.name}</strong><span>{xp.toLocaleString('en-IN')} XP{lv.toNext?` · ${lv.toNext.toLocaleString('en-IN')} to go`:' · top of the ladder'}</span><i><em style={{width:lv.pct+'%'}}/></i></p>
   </div>
  </header>
  <nav className="xp-section-nav">{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={section===item.id?'active':''} data-tab={item.id} onClick={()=>{setSection(item.id);setQeChip('Food')}}><Icon size={17}/><span><small>{item.sub}</small><b>{item.label}</b></span></button>})}</nav>
  {section==='expenses'&&<>
   {<div className="xp-expense-layout">
   <section className="xp-ledger-cover"><div><span>THE PERSONAL LEDGER  ·  2027</span><h2>Cash book</h2><p>A month's allowance, accounted for from the 26th to the 25th.</p><div className="xp2-gauge" role="img" aria-label={`${spentPct}% of the month's money spent`}><i style={{width:spentPct+'%'}}/><small>{money(spent)} spent · {daysLeft} {daysLeft===1?'day':'days'} left in this cycle</small></div></div><div className="xp-ledger-balance"><Jar pct={allowance?balance/allowance:0}/><div className="xp-bal-text"><small>AVAILABLE BALANCE</small><strong>{money(balance)}</strong>
    {editAllow?<span className="xp2-allow-edit"><label>Allowance ₹<input type="number" min="0" inputMode="numeric" autoFocus value={allowInput} onChange={e=>setAllowInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveAllowance();if(e.key==='Escape')setEditAllow(false)}}/></label><button type="button" onClick={saveAllowance}><Check size={13}/> Save</button><button type="button" className="ghost" onClick={()=>setEditAllow(false)}>Cancel</button></span>
    :<span>Opening allowance · {money(allowance)} <button type="button" className="xp2-edit" onClick={()=>{setAllowInput(String(allowance));setEditAllow(true)}}><Pencil size={11}/> Edit</button></span>}</div></div></section>
   <section className="xp2-quickexp"><div className="xp2-qe-head"><span>QUICK ENTRY</span><div className="xp2-sign" role="group" aria-label="Spent or earned"><button type="button" className={expenseSign==='spent'?'on':''} onClick={()=>setExpenseSign('spent')}>− Spent</button><button type="button" className={expenseSign==='earned'?'on earned':''} onClick={()=>setExpenseSign('earned')}>+ Earned</button></div></div>
    <div className="xp2-chips">{expenseChips.map(c=><button type="button" key={c} className={'xp2-chip'+(qeChip===c?' on':'')} aria-pressed={qeChip===c} onClick={()=>setQeChip(c)}>{c}</button>)}</div>
    <div className="xp2-qe-fields"><label className="xp2-money"><span>₹</span><input type="number" min="0" inputMode="numeric" placeholder="Amount" aria-label="Amount" value={qeAmount} onChange={e=>setQeAmount(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')addExpense()}}/></label><input className="xp2-qe-note" placeholder={`Note (optional, defaults to “${qeChip}”)`} value={qeNote} onChange={e=>setQeNote(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')addExpense()}}/><button type="button" onClick={addExpense}><Plus size={15}/> ADD</button></div></section>
   <section className="xp-ledger-paper"><div className="xp-ledger-paper-head"><div><span>THE MONTH'S RECORD</span><h2>{cycleLabel(cycle)}</h2></div><button className="xp-ledger-plus" type="button" aria-label="Add blank transaction row" title="Add blank row" onClick={()=>saveEntries([...entries,{id:crypto.randomUUID(),date:today(),section:'expenses',category:'Other',amount:0,note:''}])}><Plus size={22}/></button></div>
    <div className="xp-daydots" aria-label="The cycle, day by day">{dots.map(d=><i key={d.k} className={d.state+(d.now?' now':'')} title={d.day+(d.sp?' · spent '+money(d.sp):d.ea?' · earned '+money(d.ea):d.state==='kept'?' · kept it':'')}/>)}<span><b className="kept"/>no spend</span><span><b className="spent"/>spent</span><span><b className="earned"/>earned</span></div>
    <div className="xp-slips"><div className="xp-slip allowance"><i className="tape" style={{background:'#E3B04B'}}/><small>26 · ALLOWANCE</small><b>Monthly allowance</b><strong className="credit">+{money(allowance)}</strong></div>
    {currentCycle.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)).map((e,i,arr)=>{const running=allowance+arr.slice(0,i+1).reduce((n,x)=>n+x.amount,0)-alreadyTransferred;return <div className={'xp-slip '+(e.amount<0?'out':e.amount>0?'in':'')} style={{'--tilt':((i*37)%7-3)*.45+'deg'} as React.CSSProperties} key={e.id}>
     <i className="tape" style={{background:CAT_COL[e.category]||'#F0B58A'}}/>
     <small>{e.category||'Other'}</small>
     <input className="slip-note" aria-label="Transaction description" type="text" value={e.note} placeholder="What was it?" onChange={event=>updateEntry(e.id,{note:event.target.value})}/>
     <input className={'slip-amt '+(e.amount<0?'debit':e.amount>0?'credit':'')} aria-label="Signed amount; negative for spent, positive for earned" type="number" step="1" value={e.amount===0?'':e.amount} placeholder="− / +" onChange={event=>updateEntry(e.id,{amount:event.target.value===''?0:Number(event.target.value)})}/>
     <div className="slip-foot"><input aria-label="Transaction date" type="date" value={e.date} onChange={event=>updateEntry(e.id,{date:event.target.value})}/><span title="Balance after this">{money(running)}</span><button className="xp-ledger-delete" type="button" title="Delete" aria-label="Delete transaction" onClick={()=>remove(e.id)}><Trash2 size={14}/></button></div>
    </div>})}</div>
    {!currentCycle.length&&<p className="xp-ledger-empty">Your slips will pile up here. Pick a chip above to start.</p>}
    <div className="xp-ledger-totals"><div><small>TOTAL EARNED</small><b className="credit">+{money(income)}</b></div><div><small>TOTAL SPENT</small><b className="debit">−{money(spent)}</b></div><div><small>REMAINING</small><b>{money(balance)}</b></div></div>
   </section>
   {isSavingsDay&&<section className="xp-savings-callout"><div><span>26TH · MONTH-END REVIEW</span><h2>Move some money into savings?</h2><p>Only transfer what you choose. Your savings stay separate from this spending balance.</p></div><button onClick={()=>{setTransferAmount(String(Math.max(0,previousBalance)));setShowTransfer(true)}}><Coins size={16}/> TRANSFER TO SAVINGS</button></section>}
   
   <section className="xp2-cycles"><div className="xp-subhead"><div><span>THE BACK PAGES</span><h2>Previous cycles</h2></div><b>{pastCycles.length||''}</b></div>
    {pastCycles.length?<><div className="xp2-receipts">{pastCycles.map((c,i)=><button type="button" key={c.key} className={'xp2-receipt r'+(i%3)+(openCycle===c.key?' open':'')} aria-expanded={openCycle===c.key} onClick={()=>setOpenCycle(openCycle===c.key?null:c.key)}><small>CYCLE</small><b>{cycleLabel(c.key)}</b><dl><div><dt>Allowance</dt><dd>{money(c.base)}</dd></div><div><dt>Earned</dt><dd className="credit">+{money(c.earned)}</dd></div><div><dt>Spent</dt><dd className="debit">−{money(c.out)}</dd></div><div><dt>Saved</dt><dd>{money(c.saved)}</dd></div></dl><strong><span>LEFT</span>{money(c.left)}</strong></button>)}</div>
    {openCycle&&(()=>{const c=pastCycles.find(x=>x.key===openCycle);return c&&<div className="xp2-cycle-detail"><span>{cycleLabel(c.key)} · READ ONLY</span>{c.list.length?c.list.map(e=><p key={e.id}><i>{shortDate(new Date(e.date+'T00:00:00'))}</i><b>{e.note||e.category}</b><em className={e.amount<0?'debit':'credit'}>{e.amount<0?'−':'+'}{money(Math.abs(e.amount))}</em></p>):<p><b>No transactions that month.</b></p>}</div>})()}</>
    :<p className="xp-ledger-empty">When a cycle ends on the 25th, it moves here, so last month stays readable.</p>}</section>
  </div>}
   {showTransfer&&<div className="xp-modal-backdrop"><section className="xp-modal"><span>SAVINGS TRANSFER</span><h2>Set aside money</h2><p>Previous cycle balance available: {money(previousBalance)}</p><label>Transfer amount (₹)<input type="number" min="1" max={Math.max(0,previousBalance)} value={transferAmount} onChange={e=>setTransferAmount(e.target.value)}/></label><footer><button onClick={()=>setShowTransfer(false)}>CANCEL</button><button onClick={addTransfer}><Check size={15}/> CONFIRM TRANSFER</button></footer></section></div>}
   {<section className="xp-timeline-panel"><div className="xp-subhead"><div><span>INCOME & PROJECTS</span><h2>Money coming in</h2></div><b>{money(pendingIncome)} pending</b></div><div className="xp-finance-form"><input placeholder="Allowance, gift, freelance project…" value={financeTitle} onChange={e=>setFinanceTitle(e.target.value)}/><input placeholder="Source / client" value={financeExtra} onChange={e=>setFinanceExtra(e.target.value)}/><input type="number" min="1" placeholder="₹ Amount" value={financeAmount} onChange={e=>setFinanceAmount(e.target.value)}/><button onClick={()=>{const n=Number(financeAmount);if(!financeTitle.trim()||n<=0)return;saveIncome([...incomeItems,{id:crypto.randomUUID(),date:today(),title:financeTitle.trim(),source:financeExtra.trim(),amount:n,status:'Pending'}]);setFinanceTitle('');setFinanceExtra('');setFinanceAmount('')}}>ADD INCOME</button></div><div className="xp-activity-row xp-income-allowance"><span>26TH</span><b>Monthly allowance</b><small>Automatic allowance cycle</small><strong>{money(allowance)}</strong><span>Received</span></div>{incomeItems.map(i=><div className="xp-activity-row" key={i.id}><span>{i.date}</span><b>{i.title}</b><small>{i.source}</small><strong>{money(i.amount)}</strong><select value={i.status} onChange={e=>{const status=e.target.value as IncomeItem['status'];if(status==='Received'&&!i.entryId){const entry:Entry={id:crypto.randomUUID(),date:today(),section:'expenses',category:'Income',amount:i.amount,note:i.title+(i.source?' · '+i.source:'')};saveEntries([...entries,entry]);saveIncome(incomeItems.map(x=>x.id===i.id?{...x,status,entryId:entry.id}:x))}else if(status==='Pending'&&i.entryId){saveEntries(entries.filter(x=>x.id!==i.entryId));saveIncome(incomeItems.map(x=>x.id===i.id?{...x,status,entryId:undefined}:x))}else saveIncome(incomeItems.map(x=>x.id===i.id?{...x,status}:x))}}><option>Pending</option><option>Received</option></select><button onClick={()=>{if(i.entryId)saveEntries(entries.filter(e=>e.id!==i.entryId));saveIncome(incomeItems.filter(x=>x.id!==i.id))}}>×</button></div>)}</section>}
   {<section className="xp-timeline-panel"><div className="xp-subhead"><div><span>THE SAVINGS JAR</span><h2>{money(totalSaved)} saved</h2></div></div><p>Transfers from allowance and manual contributions are kept separate from spending money.</p><div className="xp-finance-form"><input placeholder="Contribution note" value={financeTitle} onChange={e=>setFinanceTitle(e.target.value)}/><input type="number" min="1" placeholder="₹ Amount" value={financeAmount} onChange={e=>setFinanceAmount(e.target.value)}/><button onClick={()=>{const n=Number(financeAmount);if(n<=0)return;saveSavings([...savingsItems,{id:crypto.randomUUID(),date:today(),amount:n,note:financeTitle.trim()}]);setFinanceTitle('');setFinanceAmount('')}}>ADD SAVING</button></div>{savingsItems.map(i=><div className="xp-activity-row" key={i.id}><span>{i.date}</span><b>{i.note||'Savings contribution'}</b><strong>+{money(i.amount)}</strong><button onClick={()=>saveSavings(savingsItems.filter(x=>x.id!==i.id))}>×</button></div>)}{isSavingsDay&&<button onClick={()=>{setTransferAmount(String(Math.max(0,previousBalance)));setShowTransfer(true)}}>TRANSFER LEFTOVER ALLOWANCE</button>}</section>}
   {<section className="xp-timeline-panel"><div className="xp-subhead"><div><span>THE WISH LIST</span><h2>Things to look forward to.</h2></div></div><div className="xp-finance-form"><input placeholder="Item name" value={financeTitle} onChange={e=>setFinanceTitle(e.target.value)}/><input type="number" min="0" placeholder="Approx. price ₹" value={financeAmount} onChange={e=>setFinanceAmount(e.target.value)}/><input placeholder="Link (optional)" value={financeExtra} onChange={e=>setFinanceExtra(e.target.value)}/><input placeholder="Picture URL (optional)" value={financeImage} onChange={e=>setFinanceImage(e.target.value)}/><button onClick={()=>{if(!financeTitle.trim())return;saveWishlist([...wishItems,{id:crypto.randomUUID(),title:financeTitle.trim(),price:Number(financeAmount)||0,link:financeExtra.trim(),image:financeImage.trim(),status:'Want it'}]);setFinanceTitle('');setFinanceAmount('');setFinanceExtra('');setFinanceImage('')}}>ADD TO WISHLIST</button></div>{wishItems.map(w=><div className="xp-activity-row" key={w.id}>{w.image&&<img className="xp-wish-thumb" src={w.image} alt=""/>}<b>{w.title}</b><small>{w.price?money(w.price):'No estimate'}</small>{w.link&&<a href={w.link} target="_blank" rel="noreferrer">OPEN LINK</a>}<select value={w.status} onChange={e=>saveWishlist(wishItems.map(x=>x.id===w.id?{...x,status:e.target.value as WishItem['status']}:x))}>{['Want it','Considering','Bought','Decided against'].map(v=><option key={v}>{v}</option>)}</select><button onClick={()=>saveWishlist(wishItems.filter(x=>x.id!==w.id))}>×</button></div>)}</section>}
   {<section className="xp-timeline-panel"><div className="xp-subhead"><div><span>FINANCIAL GOALS</span><h2>Give savings a destination.</h2></div></div><div className="xp-finance-form"><input placeholder="Goal name" value={financeTitle} onChange={e=>setFinanceTitle(e.target.value)}/><input type="number" min="1" placeholder="Target ₹" value={financeAmount} onChange={e=>setFinanceAmount(e.target.value)}/><input placeholder="Picture URL (optional)" value={financeImage} onChange={e=>setFinanceImage(e.target.value)}/><button onClick={()=>{const n=Number(financeAmount);if(!financeTitle.trim()||n<=0)return;saveGoals([...goalItems,{id:crypto.randomUUID(),title:financeTitle.trim(),target:n,current:0,image:financeImage.trim()}]);setFinanceTitle('');setFinanceAmount('');setFinanceImage('')}}>ADD GOAL</button></div>{goalItems.map(g=><article className="xp-finance-goal" key={g.id}>{g.image&&<img className="xp-wish-thumb" src={g.image} alt=""/>}<div><b>{g.title}</b><span>{money(g.current+savingsItems.filter(x=>x.goalId===g.id).reduce((n,x)=>n+x.amount,0))} / {money(g.target)}</span></div><div className="xp-finance-progress"><i style={{width:Math.min(100,(g.current+savingsItems.filter(x=>(x as any).goalId===g.id).reduce((n,x)=>n+x.amount,0))/Math.max(1,g.target)*100)+'%'}}/></div><label>Add contribution ₹<input type="number" min="0" value={goalContribution[g.id]||''} onChange={e=>setGoalContribution(v=>({...v,[g.id]:e.target.value}))}/></label><button onClick={()=>{const n=Number(goalContribution[g.id]);if(n<=0)return;saveSavings([...savingsItems,{id:crypto.randomUUID(),date:today(),amount:n,note:'Contribution · '+g.title,goalId:g.id}]);setGoalContribution(v=>({...v,[g.id]:''}))}}>ADD</button><button onClick={()=>saveGoals(goalItems.filter(x=>x.id!==g.id))}>×</button></article>)}</section>}
  </>}
  {section==='productivity'&&<div className="xp-productivity-layout xp-prod-two">
   <section className="xp-productivity-hero"><div><span>THE DAILY RECORD / {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</span><h2>Give the day a shape.</h2></div><div className="xp-productivity-total"><small>PRODUCTIVE TIME</small><b>{duration(productiveMinutes)}</b><span>+ {Math.floor(productiveMinutes/30)*10} XP from today's logged work</span></div></section>
   <div className="xp-col">
   <section className="xp-productivity-form"><div className="xp-subhead"><div><span>ADD A MOMENT</span><h2>What filled your time?</h2></div></div><QuickForm key="p" kind="productivity" cats={activityCategories} recent={recentFor('productivity')} onLog={l=>logTime('productivity',l)}/></section>
   <section className="xp-habits-panel"><div className="xp-subhead"><div><span>ROUTINES · YOUR OWN RHYTHM</span><h2>Habits</h2><p>Optional reminders work while Mission 2027 is open and notifications are allowed.</p></div></div><form className="xp-habit-add" onSubmit={e=>{e.preventDefault();if(!habitDraft.trim())return;saveHabits([...habits,{id:crypto.randomUUID(),title:habitDraft.trim(),days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],done:{}}]);setHabitDraft('')}}><input value={habitDraft} onChange={e=>setHabitDraft(e.target.value)} placeholder="Add a habit"/><button type="submit" disabled={!habitDraft.trim()}><Plus size={14}/> ADD</button></form><div className="xp-habits-grid"><div className="xp-habit-week"><span>HABIT</span>{weekKeys.map((d,i)=><span key={d}>{['M','T','W','T','F','S','S'][i]}</span>)}</div>{habits.map(h=><div className={'xp-habit-row '+(h.paused?'paused':'')} key={h.id}><b>{h.title}</b><select aria-label={h.title+' frequency'} value={h.days.length===7?'daily':h.days.join(',')==='Mon,Tue,Wed,Thu,Fri'?'weekdays':h.days.join(',')==='Sat,Sun'?'weekends':'custom'} onChange={e=>saveHabits(habits.map(x=>x.id!==h.id?x:{...x,days:e.target.value==='daily'?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:e.target.value==='weekdays'?['Mon','Tue','Wed','Thu','Fri']:e.target.value==='weekends'?['Sat','Sun']:x.days.length===7?['Mon','Tue','Wed','Thu','Fri']:x.days}))}><option value="daily">Every day</option><option value="weekdays">Weekdays</option><option value="weekends">Weekends</option><option value="custom">Custom</option></select>{h.days.length!==7&&<span className="xp-habit-custom-days">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><button type="button" key={day} className={h.days.includes(day)?'on':''} onClick={()=>saveHabits(habits.map(x=>x.id===h.id?{...x,days:x.days.includes(day)?x.days.filter(d=>d!==day):[...x.days,day]}:x))}>{day[0]}</button>)}</span>}{weekKeys.map((d,i)=>{const day=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i];const auto=allActivity.some(v=>v.date===d&&(v.label+' '+(v.category||'')).toLowerCase().includes(h.title.toLowerCase()));const manual=(h.done[d]||[]).includes('done');const done=manual||auto;return <button key={d} type="button" disabled={h.paused||!h.days.includes(day)} aria-label={h.title+', '+d} aria-pressed={done} className={done?'done':''} onClick={()=>saveHabits(habits.map(x=>x.id===h.id?{...x,done:{...x.done,[d]:manual?[]:['done']}}:x))}>{done?'✓':''}</button>})}<button type="button" className="xp-habit-pause" onClick={()=>saveHabits(habits.map(x=>x.id===h.id?{...x,paused:!x.paused}:x))}>{h.paused?'RESUME':'PAUSE'}</button><input className="xp-habit-reminder" aria-label={'Reminder time for '+h.title} type="time" value={h.reminder||''} onChange={e=>saveHabits(habits.map(x=>x.id===h.id?{...x,reminder:e.target.value||undefined,lastNotified:undefined}:x))}/>{h.reminder&&'Notification'in window&&Notification.permission!=='granted'&&<button type="button" className="xp-habit-pause" onClick={()=>Notification.requestPermission().then(()=>setHabits([...habits]))}>ALLOW</button>}<button className="xp-habit-delete" type="button" aria-label={'Delete '+h.title} onClick={()=>saveHabits(habits.filter(x=>x.id!==h.id))}><Trash2 size={13}/></button></div>)}{!habits.length&&<p className="xp-ledger-empty">Add a routine when you want to keep an eye on it. No streak pressure.</p>}</div></section>
   </div>
   <div className="xp-col">
   <section className="xp-timeline-panel"><div className="xp-subhead"><div><span>24-HOUR OVERVIEW</span><h2>A day at a glance</h2></div><span>TIME, LAID OUT</span></div><div className="xp-timeline-ruler">{timelineHours.filter(h=>h%3===0).map(h=><span key={h}>{h===0?'12 AM':h<12?h+' AM':h===12?'12 PM':(h-12)+' PM'}</span>)}</div><div className="xp-timeline-track">{!timeline.length&&<em className="xp-track-empty">Nothing logged today yet</em>}{timeline.map(e=>{const [h,m]=(e.start||'09:00').split(':').map(Number);const left=(h*60+m)/1440*100;const width=Math.max(1.2,Math.min(e.amount/1440*100,100-left));return <div key={e.id} className={'xp-time-block '+(e.section==='consumption'?'consumption':'productive')} style={{left:left+'%',width:width+'%'}} title={e.category+' · '+duration(e.amount)} />})}</div><div className="xp-timeline-legend"><span><i className="productive"/>Productive</span><span><i className="consumption"/>Content consumption</span></div><div className="xp-timeline-note">Empty space is simply unlogged time.</div></section>
   <section className="xp-activity-list"><div className="xp-subhead"><div><span>TODAY'S ENTRIES</span><h2>Activity log</h2></div><b>{duration(productiveMinutes)}</b></div>{activity.length?activity.slice().sort((a,b)=>(a.start||'').localeCompare(b.start||'')).map(e=><div className="xp-activity-row" key={e.id}><span>{e.start||'—'}</span><b>{e.category}</b><small>{e.note}</small><strong>{duration(e.amount)}</strong><button onClick={()=>remove(e.id)} aria-label="Delete entry"><Trash2 size={14}/></button></div>):<p className="xp-ledger-empty">No activities logged today yet.</p>}</section>
   </div>
  </div>}
  {section==='consumption'&&<div className="xp-consumption-layout">
   <section className="xp-consumption-hero"><div><span>THE ATTENTION LEDGER</span><h2>Follow the trail of your attention.</h2><p>A gentle daily boundary for entertainment and social content. Go over and your recovery balance shows what comes next.</p></div><div className="xp-consumption-limit"><small>DAILY CONTENT BUDGET</small><b>{duration(limit)}</b><button onClick={()=>{const v=window.prompt('Set daily content allowance in minutes',String(limit));if(v&&Number(v)>0){const n=Math.floor(Number(v));localStorage.setItem('mission-consumption-limit',String(n));setContentLimit(n)}}}>EDIT LIMIT</button></div></section>
   <section className={'xp-consumption-meter '+(consumedMinutes>limit?'over':'')}><div><span>TODAY'S CONSUMPTION</span><strong>{duration(consumedMinutes)}</strong><small>{consumedMinutes>limit?duration(consumedMinutes-limit)+' OVER YOUR LIMIT':duration(Math.max(0,limit-consumedMinutes))+' REMAINING'}</small></div><div className="xp-meter-track"><i style={{width:Math.min(100,consumedMinutes/Math.max(1,limit)*100)+'%'}}/></div><b className="xp-meter-status">{consumedMinutes>limit?'OVER LIMIT':'WITHIN LIMIT'}</b></section>
   <section className="xp-productivity-form"><div className="xp-subhead"><div><span>LOG A SESSION</span><h2>What did you scroll or watch?</h2></div></div><QuickForm key="c" kind="consumption" cats={platforms} recent={recentFor('consumption')} onLog={l=>logTime('consumption',l)}/></section>
   <section className="xp-deficit-panel"><div><span>THE RESET RULE  ·  1 : 2</span><h2>Your recovery balance</h2><p>Each minute over your content budget creates 2 deficit XP. Each minute of eligible productive activity clears 1 deficit XP.</p></div><div className="xp-deficit-number"><small>OUTSTANDING DEFICIT</small><b className={deficit>0?'over':''}>{deficit} XP</b><span>{deficit===0?'Balanced — no recovery needed':'Eligible focused activities help bring this balance back down'}</span></div><div className="xp-deficit-math"><span>Excess consumption <b>+{overageAll*2} XP</b></span><span>Recovery activities <b>−{recoveryAll} XP</b></span></div></section>
   <section className="xp-consumption-list"><div className="xp-subhead"><div><span>THE VIEWING RECORD</span><h2>Today's sessions</h2></div></div>{consumption.length?consumption.map(e=><div className="xp-consumption-edit-row" key={e.id}><input aria-label="Start time" type="time" value={e.start||'09:00'} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,start:event.target.value}:item))}/><select aria-label="Platform" value={e.category} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,category:event.target.value}:item))}>{platforms.map(x=><option key={x}>{x}</option>)}</select><input aria-label="Content detail" type="text" value={e.note} placeholder="Add a title or description" onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,note:event.target.value}:item))}/><input aria-label="Duration in minutes" type="number" min="0" value={e.amount} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,amount:Math.max(0,Number(event.target.value)||0)}:item))}/><button type="button" title="Delete session" aria-label="Delete session" onClick={()=>remove(e.id)}><Trash2 size={15}/></button></div>):<p className="xp-ledger-empty">No content sessions logged today.</p>}</section>
  </div>}
  {section==='reports'&&<div className="xp-productivity-layout">
   <section className="xp-productivity-hero"><div><span>REPORTS & HISTORY · {new Date().toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</span><h2>The shape of your time.</h2><p>Collected from your existing pages. Nothing to log twice.</p></div><div className="xp-productivity-total"><small>THIS MONTH · LOGGED TIME</small><b>{duration(totalMinutes(monthActivity))}</b><span>{monthActivity.length} recorded sessions</span></div></section>
   <section className="xp-timeline-panel"><div className="xp-subhead"><div><span>MONTHLY BREAKDOWN</span><h2>Where your time went</h2></div></div><div className="xp-report-stats">{monthBySource.map(([source,mins])=><div key={source}><small>{source.toUpperCase()}</small><b>{duration(mins)}</b></div>)}</div><div className="xp-subhead"><div><span>DAILY HISTORY</span><h2>Logged time by day</h2></div></div>{monthByDay.map(([date,mins])=><div className="xp-activity-row" key={date}><span>{date}</span><b>{new Date(date+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short'})}</b><small>All recorded activity</small><strong>{duration(mins)}</strong></div>)}{!monthByDay.length&&<p className="xp-ledger-empty">Daily totals will appear as you log activities.</p>}</section>
   <section className="xp-timeline-panel"><div className="xp-subhead"><div><span>THIS WEEK</span><h2>Your week in activity</h2></div><b>{duration(totalMinutes(weekActivity))}</b></div>
    <div className="xp-report-stats"><div><small>LOGGED TIME</small><b>{duration(totalMinutes(weekActivity))}</b></div><div><small>SESSIONS</small><b>{weekActivity.length}</b></div><div><small>ACTIVE DAYS</small><b>{new Set(weekActivity.map(e=>e.date)).size}</b></div></div>
    {weekActivity.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=><div className="xp-activity-row" key={e.source+e.id}><span>{e.date}</span><b>{e.label}</b><small>{e.source}</small><strong>{duration(e.minutes)}</strong></div>)}
    {!weekActivity.length&&<p className="xp-ledger-empty">Your logged study, skill, language, movement and personal activities will appear here.</p>}
   </section>
   <section className="xp-timeline-panel"><div className="xp-subhead"><div><span>WELLBEING · THIS MONTH</span><h2>Check-in history</h2></div><b>{monthWellbeing.length} days</b></div>
    <div className="xp-report-stats"><div><small>MOOD CHECK-INS</small><b>{monthWellbeing.filter(e=>e.mood).length}</b></div><div><small>SLEEP RECORDS</small><b>{monthWellbeing.filter(e=>e.sleep).length}</b></div><div><small>WATER RECORDS</small><b>{monthWellbeing.filter(e=>(e.water||0)>0).length}</b></div></div>
    {monthWellbeing.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=><div className="xp-activity-row" key={e.date}><span>{e.date}</span><b>{e.mood||'Check-in'}</b><small>{[e.energy&&'Energy: '+e.energy,e.stress&&'Stress: '+e.stress,e.sleep&&'Sleep: '+e.sleep].filter(Boolean).join(' · ')}</small><strong>{e.water?e.water+' glasses':''}</strong></div>)}
    {!monthWellbeing.length&&<p className="xp-ledger-empty">Digital Wellbeing check-ins will collect here.</p>}
   </section>
  </div>}
  <footer className="xp-footnote"><span>MISSION 2027 / PERSONAL RECORDS</span><span>LOCAL SAVE · REST IS PART OF PROGRESS</span></footer>
 </main>;
}
