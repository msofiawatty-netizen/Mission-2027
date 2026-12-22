import {useState} from 'react';
import {Check,Clock3,Coins,Monitor,Plus,Trash2,Wallet} from 'lucide-react';
import {readTotalXp} from './levels';
import {safeSet} from './store';

type Section='expenses'|'productivity'|'consumption';
type Entry={id:string;date:string;section:'expenses'|'productivity'|'consumption';category:string;amount:number;note:string;start?:string};
type Transfer={id:string;date:string;cycle:string;amount:number};
const STORE='mission-xp-expenses-v2';
const TRANSFERS='mission-savings-transfers-v1';
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const duration=(n:number)=>`${Math.floor(n/60)}h ${String(n%60).padStart(2,'0')}m`;
const cycleStart=(date:string)=>{const d=new Date(date+'T00:00:00');if(d.getDate()<26)d.setMonth(d.getMonth()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-26'};
const read=<T,>(key:string,fallback:T):T=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const activityCategories=['Study','German practice','Personal project','Skill practice','Reading','Movement','Rest','Meals','Sleep','Other'];
const platforms=['Instagram','YouTube','Pinterest','Other'];
export default function XPTracker(){
 const [section,setSection]=useState<Section>('expenses');
 const [entries,setEntries]=useState<Entry[]>(()=>read(STORE,[]));
 const [transfers,setTransfers]=useState<Transfer[]>(()=>read(TRANSFERS,[]));
 const [date,setDate]=useState(today());
 const [category,setCategory]=useState('Food');
 const [amount,setAmount]=useState('');
 const [note,setNote]=useState('');
 const [start,setStart]=useState('09:00');
 const [durationInput,setDurationInput]=useState('30');
 const [expenseSign,setExpenseSign]=useState<'spent'|'earned'>('spent');
 const [showTransfer,setShowTransfer]=useState(false);
 const [showExpenseEntry,setShowExpenseEntry]=useState(false);
 const [transferAmount,setTransferAmount]=useState('');
 const [xp,setXp]=useState(readTotalXp());
 const [contentLimit,setContentLimit]=useState(()=>Number(localStorage.getItem('mission-consumption-limit')||120));
 const saveEntries=(next:Entry[])=>{setEntries(next);safeSet(STORE,JSON.stringify(next))};
 const saveTransfers=(next:Transfer[])=>{setTransfers(next);safeSet(TRANSFERS,JSON.stringify(next))};
 const cycle=cycleStart(today());
 const currentCycle=entries.filter(e=>e.section==='expenses'&&cycleStart(e.date)===cycle);
 const alreadyTransferred=transfers.filter(t=>t.cycle===cycle).reduce((n,t)=>n+t.amount,0);
 const balance=3000+currentCycle.reduce((n,e)=>n+e.amount,0)-alreadyTransferred;
 const income=currentCycle.filter(e=>e.amount>0).reduce((n,e)=>n+e.amount,0);
 const spent=-currentCycle.filter(e=>e.amount<0).reduce((n,e)=>n+e.amount,0);
 const isSavingsDay=new Date().getDate()===26;
 const previous=new Date();previous.setMonth(previous.getMonth()-1);
 const previousCycle=previous.getFullYear()+'-'+String(previous.getMonth()+1).padStart(2,'0')+'-26';
 const previousBalance=3000+entries.filter(e=>e.section==='expenses'&&cycleStart(e.date)===previousCycle).reduce((n,e)=>n+e.amount,0)-transfers.filter(t=>t.cycle===previousCycle).reduce((n,t)=>n+t.amount,0);
 const activity=entries.filter(e=>e.section==='productivity'&&e.date===today());
 const consumption=entries.filter(e=>e.section==='consumption'&&e.date===today());
 const productiveMinutes=activity.filter(e=>!['Rest','Meals','Sleep','Other'].includes(e.category)).reduce((n,e)=>n+e.amount,0);
 const consumedMinutes=consumption.reduce((n,e)=>n+e.amount,0);
 const limit=contentLimit;
 const dailyConsumption=entries.filter(e=>e.section==='consumption').reduce<Record<string,number>>((acc,e)=>{acc[e.date]=(acc[e.date]||0)+e.amount;return acc},{});
 const overageAll=Object.values(dailyConsumption).reduce((n,total)=>n+Math.max(0,total-limit),0);
 const recoveryAll=entries.filter(e=>e.section==='productivity'&&!['Rest','Meals','Sleep','Other'].includes(e.category)).reduce((n,e)=>n+e.amount,0);
 const deficit=Math.max(0,overageAll*2-recoveryAll);
 const add=()=>{
  if(section==='expenses'){
   const value=Number(amount);if(!Number.isFinite(value)||value===0)return;
   const signed=expenseSign==='spent'?-Math.abs(value):Math.abs(value);
   saveEntries([...entries,{id:crypto.randomUUID(),date,section,category,amount:signed,note:note.trim()}]);
  }else{
   const value=Number(durationInput);if(!Number.isFinite(value)||value<1)return;
   saveEntries([...entries,{id:crypto.randomUUID(),date,section,category,amount:value,note:note.trim(),start}]);
   if(section==='productivity'&&category!=='Other'){const next=readTotalXp()+(!['Rest','Meals','Sleep','Other'].includes(category)?Math.floor(value/30)*10:0);safeSet('mission-total-xp',String(next));setXp(next);window.dispatchEvent(new CustomEvent('mission-xp-update',{detail:next}));}
  }
  setNote('');
 };
 const remove=(id:string)=>saveEntries(entries.filter(e=>e.id!==id));
 const addTransfer=()=>{const value=Math.min(Math.max(0,Number(transferAmount)),Math.max(0,previousBalance));if(!value)return;saveTransfers([...transfers,{id:crypto.randomUUID(),date:today(),cycle:previousCycle,amount:value}]);setShowTransfer(false);setTransferAmount('')};
 const sectionEntries=entries.filter(e=>e.section===section).sort((a,b)=>b.date.localeCompare(a.date));
 const timeline=[...activity,...consumption].sort((a,b)=>(a.start||'').localeCompare(b.start||''));
 const timelineHours=Array.from({length:24},(_,i)=>i);
 const formatTime=(t:string)=>{const [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
 const nav=[{id:'expenses' as const,label:'Expenses',sub:'THE LEDGER',icon:Wallet},{id:'productivity' as const,label:'Productivity',sub:'THE SHAPE OF TODAY',icon:Clock3},{id:'consumption' as const,label:'Consumption',sub:'CONTENT & BALANCE',icon:Monitor}];
 return <main className={'xp-page xp-'+section}>
  <header className="xp-heading"><div><span>MISSION 2027 / PERSONAL SYSTEMS</span><h1>XP & Expenses</h1><p>A personal ledger for the things you spend, the hours you shape, and the content you take in.</p></div><div className="xp-level-stamp"><span>PLAYER LEVEL</span><b>{xp.toLocaleString('en-IN')}</b><small>TOTAL XP</small></div></header>
  <nav className="xp-section-nav">{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={section===item.id?'active':''} onClick={()=>{setSection(item.id);setCategory(item.id==='expenses'?'Food':item.id==='productivity'?'Study':'Instagram')}}><Icon size={17}/><span><small>{item.sub}</small><b>{item.label}</b></span></button>})}</nav>
  {section==='expenses'&&<div className="xp-expense-layout">
   <section className="xp-ledger-cover"><div><span>THE PERSONAL LEDGER  ·  2027</span><h2>Cash book</h2><p>A month's allowance, accounted for from the 26th to the 25th.</p></div><div className="xp-ledger-balance"><small>AVAILABLE BALANCE</small><strong>{money(balance)}</strong><span>Opening allowance · ₹3,000</span></div></section>
   <section className="xp-ledger-paper"><div className="xp-ledger-paper-head"><div><span>THE MONTH'S RECORD</span><h2>{new Date().toLocaleDateString('en-IN',{month:'long',year:'numeric'})} · CYCLE</h2></div><button className="xp-ledger-plus" type="button" aria-label="Add transaction row" title="Add transaction row" onClick={()=>saveEntries([...entries,{id:crypto.randomUUID(),date:today(),section:'expenses',category:'Other',amount:0,note:''}])}><Plus size={22}/></button></div>
    <div className="xp-ledger-table"><div className="xp-ledger-row xp-ledger-head"><span>DATE</span><span>TRANSACTION</span><span>SPENT / EARNED</span></div><div className="xp-ledger-row xp-ledger-allowance"><span>26</span><b>Monthly allowance</b><strong>+{money(3000)}</strong></div>
    {currentCycle.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=><div className="xp-ledger-row xp-ledger-edit-row" key={e.id}>
     <input aria-label="Transaction date" type="date" value={e.date} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,date:event.target.value}:item))}/>
     <input aria-label="Transaction description" type="text" value={e.note} placeholder="Click to describe transaction" onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,note:event.target.value}:item))}/>
     <div className="xp-ledger-amount-cell"><input aria-label="Signed amount; negative for spent, positive for earned" type="number" step="1" value={e.amount===0?'':e.amount} placeholder="− spent / + earned" onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,amount:event.target.value===''?0:Number(event.target.value)}:item))}/><button className="xp-ledger-delete" type="button" title="Delete row" aria-label="Delete transaction" onClick={()=>remove(e.id)}><Trash2 size={15}/></button></div>
    </div>)}
    {!currentCycle.length&&<p className="xp-ledger-empty">Your transactions will be written here. Start with your first entry.</p>}</div>
    <div className="xp-ledger-totals"><div><small>TOTAL EARNED</small><b className="credit">+{money(income)}</b></div><div><small>TOTAL SPENT</small><b className="debit">−{money(spent)}</b></div><div><small>REMAINING</small><b>{money(balance)}</b></div></div>
   </section>
   
   {isSavingsDay&&<section className="xp-savings-callout"><div><span>26TH · MONTH-END REVIEW</span><h2>Move some money into savings?</h2><p>Only transfer what you choose. Your savings stay separate from this spending balance.</p></div><button onClick={()=>{setTransferAmount(String(Math.max(0,previousBalance)));setShowTransfer(true)}}><Coins size={16}/> TRANSFER TO SAVINGS</button></section>}
   {showTransfer&&<div className="xp-modal-backdrop"><section className="xp-modal"><span>SAVINGS TRANSFER</span><h2>Set aside money</h2><p>Previous cycle balance available: {money(previousBalance)}</p><label>Transfer amount (₹)<input type="number" min="1" max={Math.max(0,previousBalance)} value={transferAmount} onChange={e=>setTransferAmount(e.target.value)}/></label><footer><button onClick={()=>setShowTransfer(false)}>CANCEL</button><button onClick={addTransfer}><Check size={15}/> CONFIRM TRANSFER</button></footer></section></div>}
  </div>}
  {section==='productivity'&&<div className="xp-productivity-layout">
   <section className="xp-productivity-hero"><div><span>THE DAILY RECORD / {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</span><h2>Give the day a shape.</h2><p>Keep a record of focused time, everyday tasks and proper rest. Every part belongs in the picture.</p></div><div className="xp-productivity-total"><small>PRODUCTIVE TIME</small><b>{duration(productiveMinutes)}</b><span>+ {Math.floor(productiveMinutes/30)*10} XP from today's logged work</span></div></section>
   <section className="xp-timeline-panel"><div className="xp-subhead"><div><span>24-HOUR OVERVIEW</span><h2>A day at a glance</h2></div><span>TIME, LAID OUT</span></div><div className="xp-timeline-ruler">{timelineHours.filter(h=>h%3===0).map(h=><span key={h}>{h===0?'12 AM':h<12?h+' AM':h===12?'12 PM':(h-12)+' PM'}</span>)}</div><div className="xp-timeline-track">{timeline.map(e=>{const [h,m]=(e.start||'09:00').split(':').map(Number);const left=(h*60+m)/1440*100;const width=Math.max(1.2,e.amount/1440*100);return <div key={e.id} className={'xp-time-block '+(e.section==='consumption'?'consumption':'productive')} style={{left:left+'%',width:width+'%'}} title={e.category+' · '+duration(e.amount)} />})}</div><div className="xp-timeline-legend"><span><i className="productive"/>Productive</span><span><i className="consumption"/>Content consumption</span><span><i className="rest"/>Rest / other time can be logged separately</span></div><div className="xp-timeline-note">The timeline uses the start time and duration you enter. Empty space is simply unlogged time.</div></section>
   <section className="xp-productivity-form"><div className="xp-subhead"><div><span>ADD A MOMENT</span><h2>What filled your time?</h2></div></div><div className="xp-entry-form"><label>Activity<select value={category} onChange={e=>setCategory(e.target.value)}>{activityCategories.map(x=><option key={x}>{x}</option>)}</select></label><label>Duration (minutes)<input type="number" min="1" value={durationInput} onChange={e=>setDurationInput(e.target.value)}/></label><label>Start time<input type="time" value={start} onChange={e=>setStart(e.target.value)}/></label><label>Note<input value={note} onChange={e=>setNote(e.target.value)} placeholder="What did you work on?"/></label><button onClick={add}><Plus size={15}/> LOG ACTIVITY</button></div></section>
   <section className="xp-activity-list"><div className="xp-subhead"><div><span>TODAY'S ENTRIES</span><h2>Activity log</h2></div><b>{duration(productiveMinutes)}</b></div>{activity.length?activity.map(e=><div className="xp-activity-row" key={e.id}><span>{e.start||'—'}</span><b>{e.category}</b><small>{e.note}</small><strong>{duration(e.amount)}</strong><button onClick={()=>remove(e.id)}><Trash2 size={14}/></button></div>):<p className="xp-ledger-empty">No activities logged today yet.</p>}</section>
  </div>}
  {section==='consumption'&&<div className="xp-consumption-layout">
   <section className="xp-consumption-hero"><div><span>THE ATTENTION LEDGER</span><h2>Follow the trail of your attention.</h2><p>Set a gentle daily boundary for entertainment and social content. If you go over, your recovery balance shows what comes next.</p></div><div className="xp-consumption-limit"><small>DAILY CONTENT BUDGET</small><b>{duration(limit)}</b><button onClick={()=>{const v=window.prompt('Set daily content allowance in minutes',String(limit));if(v&&Number(v)>0){const n=Math.floor(Number(v));localStorage.setItem('mission-consumption-limit',String(n));setContentLimit(n)}}}>EDIT LIMIT</button></div></section>
   <section className={'xp-consumption-meter '+(consumedMinutes>limit?'over':'')}><div><span>TODAY'S CONSUMPTION</span><strong>{duration(consumedMinutes)}</strong><small>{consumedMinutes>limit?duration(consumedMinutes-limit)+' OVER YOUR LIMIT':duration(Math.max(0,limit-consumedMinutes))+' REMAINING'}</small></div><div className="xp-meter-track"><i style={{width:Math.min(100,consumedMinutes/Math.max(1,limit)*100)+'%'}}/></div><b className="xp-meter-status">{consumedMinutes>limit?'OVER LIMIT':'WITHIN LIMIT'}</b></section>
   <section className="xp-consumption-list"><div className="xp-subhead"><div><span>THE VIEWING RECORD</span><h2>Attention log</h2></div><button className="xp-ledger-plus xp-consumption-plus" type="button" aria-label="Add content session" title="Add content session" onClick={()=>saveEntries([...entries,{id:crypto.randomUUID(),date:today(),section:'consumption',category:'YouTube',amount:0,note:'',start:'09:00'}])}><Plus size={22}/></button></div><div className="xp-consumption-table-head"><span>TIME</span><span>PLATFORM</span><span>WHAT YOU WATCHED</span><span>DURATION</span><span></span></div>{consumption.length?consumption.map(e=><div className="xp-consumption-edit-row" key={e.id}><input aria-label="Start time" type="time" value={e.start||'09:00'} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,start:event.target.value}:item))}/><select aria-label="Platform" value={e.category} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,category:event.target.value}:item))}>{platforms.map(x=><option key={x}>{x}</option>)}</select><input aria-label="Content detail" type="text" value={e.note} placeholder="Add a title or description" onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,note:event.target.value}:item))}/><input aria-label="Duration in minutes" type="number" min="0" value={e.amount} onChange={event=>saveEntries(entries.map(item=>item.id===e.id?{...item,amount:Math.max(0,Number(event.target.value)||0)}:item))}/><button type="button" title="Delete session" aria-label="Delete session" onClick={()=>remove(e.id)}><Trash2 size={15}/></button></div>):<p className="xp-ledger-empty">Your viewing sessions will appear here. Use + to add the first one.</p>}</section>
   <section className="xp-deficit-panel"><div><span>THE RESET RULE  ·  1 : 2</span><h2>Your recovery balance</h2><p>Each minute over your content budget creates 2 deficit XP. Each minute of eligible productive activity clears 1 deficit XP.</p></div><div className="xp-deficit-number"><small>OUTSTANDING DEFICIT</small><b className={deficit>0?'over':''}>{deficit} XP</b><span>{deficit===0?'Balanced — no recovery needed':'Eligible focused activities help bring this balance back down'}</span></div><div className="xp-deficit-math"><span>Excess consumption <b>+{overageAll*2} XP</b></span><span>Recovery activities <b>−{recoveryAll} XP</b></span></div></section>
   <section className="xp-consumption-list"><div className="xp-subhead"><div><span>TODAY'S PLATFORMS</span><h2>Where time went</h2></div></div>{consumption.length?consumption.map(e=><div className="xp-activity-row" key={e.id}><span>{e.start||'—'}</span><b>{e.category}</b><small>{e.note}</small><strong>{duration(e.amount)}</strong><button onClick={()=>remove(e.id)}><Trash2 size={14}/></button></div>):<p className="xp-ledger-empty">No content sessions logged today.</p>}</section>
  </div>}
  <footer className="xp-footnote"><span>MISSION 2027 / PERSONAL RECORDS</span><span>LOCAL SAVE · REST IS PART OF PROGRESS</span></footer>
 </main>;
}
