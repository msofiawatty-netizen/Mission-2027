import React from 'react';
type Props={months:string[];unlocked:(index:number)=>boolean;onMonth:(index:number)=>void;onDiscovery:(index:number)=>void};
const monthArt=[
 ['❄','Frost & first light'],['✉','Letters & little things'],['🌱','A season turning'],['🌷','Colour returning'],
 ['☀','Long golden days'],['🌿','The green room'],['🌻','A sunlit chapter'],['🪁','Open skies'],
 ['🍂','Gathering stories'],['🕯','The quieter hours'],['🍁','A grateful collection'],['✨','The final chapter']
];
const wings=[
 {name:'Knowledge Archives',note:'Books, ideas & discoveries',icon:'📚',action:1},
 {name:'Dreamer’s Gallery',note:'Plans, wishes & possibilities',icon:'🌙',action:2},
 {name:'Curiosity Cabinet',note:'Unexpected things to find',icon:'🔎',action:3},
 {name:'The Quiet Room',note:'A place to pause',icon:'🪴',action:4},
 {name:'Language Lounge',note:'Words from elsewhere',icon:'🗝',action:5},
 {name:'Creative Studio',note:'Make something of your own',icon:'🎨',action:6}
];
export default function MuseumFloorPlan({months,unlocked,onMonth,onDiscovery}:Props){
 return <section className="museum-atlas" aria-label="Explore the museum">
  <div className="museum-atlas-head"><div><span className="museum-kicker">A PLACE FOR THE YEAR THAT WAS, AND THE YEAR AHEAD</span><h2>The Hall of Memories</h2><p>Choose a doorway. Follow a corridor. See what you find.</p></div><div className="museum-key"><span><i className="key-open"/> Open</span><span><i className="key-sealed"/> Yet to unfold</span></div></div>
  <div className="museum-world">
   <div className="museum-garden garden-nw"><span>🌳</span><span>🪻</span><span>🕯</span></div><div className="museum-garden garden-ne"><span>🌿</span><span>🌼</span><span>🪴</span></div>
   <div className="museum-wing-card wing-archives" role="button" tabIndex={0} onClick={()=>onDiscovery(1)} onKeyDown={e=>e.key==='Enter'&&onDiscovery(1)}><span className="wing-art">📚</span><div><b>Knowledge Archives</b><small>Books, ideas & discoveries</small></div><span className="wing-arrow">↗</span></div>
   <div className="museum-wing-card wing-dreams" role="button" tabIndex={0} onClick={()=>onDiscovery(2)} onKeyDown={e=>e.key==='Enter'&&onDiscovery(2)}><span className="wing-art">🌙</span><div><b>Dreamer’s Gallery</b><small>Plans, wishes & possibilities</small></div><span className="wing-arrow">↗</span></div>
   <div className="museum-wing-card wing-curiosity" role="button" tabIndex={0} onClick={()=>onDiscovery(3)} onKeyDown={e=>e.key==='Enter'&&onDiscovery(3)}><span className="wing-art">🔎</span><div><b>Curiosity Cabinet</b><small>Unexpected things to find</small></div><span className="wing-arrow">↗</span></div>
   <div className="museum-wing-card wing-quiet" role="button" tabIndex={0} onClick={()=>onDiscovery(4)} onKeyDown={e=>e.key==='Enter'&&onDiscovery(4)}><span className="wing-art">🪴</span><div><b>The Quiet Room</b><small>A place to pause</small></div><span className="wing-arrow">↗</span></div>
   <div className="museum-month-ring">
    <div className="month-arc arc-top">{[0,1,2].map(i=><button key={i} className={`month-door ${unlocked(i)?'is-open':'is-sealed'}`} onClick={()=>onMonth(i)}><span className="month-art">{monthArt[i][0]}</span><b>{months[i]}</b><small>{monthArt[i][1]}</small><em>{unlocked(i)?'ENTER':'SEALED FOR NOW'}</em></button>)}</div>
    <div className="month-arc arc-right">{[3,4,5].map(i=><button key={i} className={`month-door ${unlocked(i)?'is-open':'is-sealed'}`} onClick={()=>onMonth(i)}><span className="month-art">{monthArt[i][0]}</span><b>{months[i]}</b><small>{monthArt[i][1]}</small><em>{unlocked(i)?'ENTER':'SEALED FOR NOW'}</em></button>)}</div>
    <div className="month-arc arc-bottom">{[8,7,6].map(i=><button key={i} className={`month-door ${unlocked(i)?'is-open':'is-sealed'}`} onClick={()=>onMonth(i)}><span className="month-art">{monthArt[i][0]}</span><b>{months[i]}</b><small>{monthArt[i][1]}</small><em>{unlocked(i)?'ENTER':'SEALED FOR NOW'}</em></button>)}</div>
    <div className="month-arc arc-left">{[11,10,9].map(i=><button key={i} className={`month-door ${unlocked(i)?'is-open':'is-sealed'}`} onClick={()=>onMonth(i)}><span className="month-art">{monthArt[i][0]}</span><b>{months[i]}</b><small>{monthArt[i][1]}</small><em>{unlocked(i)?'ENTER':'SEALED FOR NOW'}</em></button>)}</div>
    <button className="grand-hall-core" onClick={()=>onDiscovery(0)}><span className="dome-label">✧ GLASS DOME ✧</span><span className="hall-dome"><i/><i/><i/></span><b>The Grand Hall</b><small>THE HEART OF THE MUSEUM</small><span className="hall-enter">LOOK AROUND&nbsp; ↗</span></button>
   </div>
   <div className="museum-wing-card wing-language" role="button" tabIndex={0} onClick={()=>onDiscovery(5)} onKeyDown={e=>e.key==='Enter'&&onDiscovery(5)}><span className="wing-art">🗝</span><div><b>Language Lounge</b><small>Words from elsewhere</small></div><span className="wing-arrow">↗</span></div>
   <div className="museum-wing-card wing-studio" role="button" tabIndex={0} onClick={()=>onDiscovery(6)} onKeyDown={e=>e.key==='Enter'&&onDiscovery(6)}><span className="wing-art">🎨</span><div><b>Creative Studio</b><small>Make something of your own</small></div><span className="wing-arrow">↗</span></div>
   <button className="museum-character" onClick={()=>onDiscovery(7)} aria-label="Talk to the little museum keeper"><span>🦉</span><b>?</b></button>
   <button className="museum-courtyard" onClick={()=>onDiscovery(5)}><span>⛲</span><b>The Courtyard</b><small>A little breathing space</small></button>
   <button className="museum-entry" onClick={()=>onDiscovery(0)}><span>MAIN ENTRANCE</span><b>⌄</b></button>
  </div>
  <div className="museum-atlas-foot"><span>✦ The twelve monthly chambers circle the Grand Hall.</span><span>Other galleries branch off in their own directions. Explore freely.</span></div>
 </section>
}