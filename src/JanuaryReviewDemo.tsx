import { useEffect, useState } from 'react';
import { X, ArrowRight, BookOpen, Camera, Star } from 'lucide-react';
import './JanuaryReviewDemo.css';

type Props = { onClose: () => void };

const moments = [
  {day:'04 JAN',title:'A slow Sunday',note:'Tea went cold because the conversation was too good.',photo:'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=85',kind:'LITTLE JOY'},
  {day:'11 JAN',title:'The first proper study streak',note:'Finally found a rhythm that felt like mine.',photo:'https://images.unsplash.com/photo-1455390582262-044c4460a611?auto=format&fit=crop&w=900&q=85',kind:'PROGRESS'},
  {day:'18 JAN',title:'A day out, no big plan',note:'New streets, a tiny bookstore, and an excellent sandwich.',photo:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85',kind:'ADVENTURE'},
];

export default function JanuaryReviewDemo({ onClose }: Props) {
 const [revealed,setRevealed]=useState(false);
 useEffect(()=>{const t=window.setTimeout(()=>setRevealed(true),180);return()=>window.clearTimeout(t)},[]);
 return <div className="jan-demo-backdrop" onClick={onClose}>
  <section className={`jan-review ${revealed?'is-revealed':''}`} onClick={e=>e.stopPropagation()}>
   <button className="jan-close" onClick={onClose} aria-label="Close January review"><X size={19}/></button>
   <header className="jan-cover">
    <div className="jan-cover-top"><span>MISSION 2027</span><span>VOLUME 01 · 31 DAYS</span></div>
    <div className="jan-cover-title"><small>THE MONTHLY CHRONICLE</small><h2>January</h2><i>✳</i><p>A month of fresh starts<br/>and finding my footing.</p></div>
    <div className="jan-cover-bottom"><span>THE YEAR LIBRARY</span><span>01 / 12</span></div>
   </header>
   <div className="jan-paper">
    <div className="jan-running-head"><span>CHAPTER ONE</span><span>JANUARY 2027</span></div>
    <section className="jan-intro">
     <div><p className="jan-eyebrow">DEAR FUTURE ME,</p><h3>Turns out, beginnings<br/>can be quite ordinary.</h3><p className="jan-lede">Not every day was a milestone. Some were just good cups of chai, finished chapters, unexpected laughs and small promises kept.</p></div>
     <div className="jan-month-stamp"><b>31</b><span>DAYS<br/>COLLECTED</span></div>
    </section>
    <div className="jan-divider"><span>✦</span></div>
    <section className="jan-moments">
     <div className="jan-section-heading"><span>01 — THE LITTLE THINGS</span><small>THREE MOMENTS TO KEEP</small></div>
     <div className="jan-memory-grid">{moments.map((m,i)=><article className={`jan-memory memory-${i+1}`} key={m.title}><div className="jan-photo"><img src={m.photo} alt="Imaginary January memory"/><span>{m.day}</span></div><div className="jan-memory-copy"><small>{m.kind}</small><h4>{m.title}</h4><p>{m.note}</p></div></article>)}</div>
    </section>
    <section className="jan-lower-grid">
     <article className="jan-note-card"><span>02 — A NOTE TO SELF</span><p>“You don't need a dramatic transformation. Keep showing up for the life you're already building.”</p><small>— FOUND IN THE MARGINS</small></article>
     <article className="jan-stats-card"><span>03 — THE MONTH IN NUMBERS</span><div><b>18</b><small>study sessions</small></div><div><b>6</b><small>books / chapters finished</small></div><div><b>4</b><small>new places explored</small></div></article>
    </section>
    <footer className="jan-footer"><span>END OF CHAPTER ONE</span><span>THERE IS MORE TO COME <ArrowRight size={13}/></span></footer>
   </div>
  </section>
 </div>
}
