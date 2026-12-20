import React from 'react';

type Props={months:string[];unlocked:(index:number)=>boolean;onMonth:(index:number)=>void;onDiscovery:(index:number)=>void};

const wings=[
 {title:'Knowledge Archives',sub:'Nerd Alert!',mark:'✧',spot:'north-west'},
 {title:"Dreamer’s Gallery",sub:'Vision Board',mark:'☼',spot:'north-east'},
 {title:'Curious Corners',sub:'Beyond the Books',mark:'⌘',spot:'south-east'},
 {title:'The Quiet Room',sub:'Dear Me',mark:'❧',spot:'south-west'}
];

export default function MuseumFloorPlan({months,unlocked,onMonth,onDiscovery}:Props){
 const monthGroups=[
  {side:'north',indices:[0,1,2]},
  {side:'east',indices:[3,4,5]},
  {side:'south',indices:[6,7,8]},
  {side:'west',indices:[9,10,11]}
 ];
 return <section className="museum-plan-wrap" aria-label="Museum floor plan">
  <div className="museum-plan-heading"><div><span className="eyebrow">GROUND FLOOR · EXPLORE AT YOUR OWN PACE</span><h2>The Hall of Memories</h2><p>Twelve monthly chambers surround the Grand Hall. Other galleries branch off from the central space.</p></div><div className="museum-compass" aria-hidden="true">✥<small>N</small></div></div>
  <div className="museum-plan-scroll">
   <div className="museum-plan">
    <div className="museum-plan-frame"/>
    <div className="museum-months north">{monthGroups[0].indices.map(i=><button key={months[i]} className={`museum-room month-room ${unlocked(i)?'open':'sealed'}`} onClick={()=>onMonth(i)}><span className="room-number">{String(i+1).padStart(2,'0')}</span><b>{months[i]}</b><small>{unlocked(i)?'ENTER CHAMBER':'STILL UNFOLDING'}</small></button>)}</div>
    <div className="museum-months east">{monthGroups[1].indices.map(i=><button key={months[i]} className={`museum-room month-room ${unlocked(i)?'open':'sealed'}`} onClick={()=>onMonth(i)}><span className="room-number">{String(i+1).padStart(2,'0')}</span><b>{months[i]}</b><small>{unlocked(i)?'ENTER CHAMBER':'STILL UNFOLDING'}</small></button>)}</div>
    <div className="museum-months south">{monthGroups[2].indices.map(i=><button key={months[i]} className={`museum-room month-room ${unlocked(i)?'open':'sealed'}`} onClick={()=>onMonth(i)}><span className="room-number">{String(i+1).padStart(2,'0')}</span><b>{months[i]}</b><small>{unlocked(i)?'ENTER CHAMBER':'STILL UNFOLDING'}</small></button>)}</div>
    <div className="museum-months west">{monthGroups[3].indices.map(i=><button key={months[i]} className={`museum-room month-room ${unlocked(i)?'open':'sealed'}`} onClick={()=>onMonth(i)}><span className="room-number">{String(i+1).padStart(2,'0')}</span><b>{months[i]}</b><small>{unlocked(i)?'ENTER CHAMBER':'STILL UNFOLDING'}</small></button>)}</div>
    <div className="museum-wing north-west"><span>✧</span><b>{wings[0].title}</b><small>{wings[0].sub}</small></div>
    <div className="museum-wing north-east"><span>☼</span><b>{wings[1].title}</b><small>{wings[1].sub}</small></div>
    <div className="museum-wing south-east"><span>⌘</span><b>{wings[2].title}</b><small>{wings[2].sub}</small></div>
    <div className="museum-wing south-west"><span>❧</span><b>{wings[3].title}</b><small>{wings[3].sub}</small></div>
    <div className="museum-grand-hall"><div className="hall-ring"><span className="hall-star">✥</span><div className="hall-globe">◉</div><b>The Grand Hall</b><small>THE HEART OF THE MUSEUM</small><button onClick={()=>onDiscovery(0)}>Look around <span>↗</span></button></div></div>
    <div className="museum-entrance"><span>MAIN ENTRANCE</span><b>↓</b></div>
    <div className="museum-path path-north"/><div className="museum-path path-east"/><div className="museum-path path-south"/><div className="museum-path path-west"/>
   </div>
  </div>
  <div className="museum-plan-footer"><span><i className="legend-open"/> Available to explore</span><span><i className="legend-sealed"/> Month still unfolding</span><span><i className="legend-wing"/> Other galleries</span><button onClick={()=>onDiscovery(1)}>Find a hidden detail ↗</button></div>
 </section>;
}
