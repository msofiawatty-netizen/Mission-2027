import { useEffect, useRef, useState } from 'react';

import './MonthBookshelf.css';

type Props = { months: string[]; onMonth: (index: number) => void };
type Book = { title: string; colour: string; width: number; height: number; kind?: 'month' };

const monthColours = [
  '#7c252d','#344e58','#a27a42','#526b50','#6b4a65','#8b5b3f',
  '#34485f','#7a3d31','#6d7551','#4b526b','#874d35','#6c3542'
];
const shelfBooks: Book[][] = [
  [{title:'Field Notes',colour:'#9a7950',width:17,height:75},{title:'JANUARY',colour:monthColours[0],width:24,height:91,kind:'month'},{title:'The Atlas',colour:'#3c4c4b',width:18,height:82},{title:'Collected',colour:'#76513e',width:20,height:88},{title:'Small Things',colour:'#b18d58',width:16,height:70},{title:'A New Page',colour:'#46566b',width:19,height:80}],
  [{title:'Letters',colour:'#6b4b68',width:18,height:74},{title:'FEBRUARY',colour:monthColours[1],width:24,height:90,kind:'month'},{title:'The Garden',colour:'#536b4f',width:19,height:84},{title:'Studies',colour:'#9a704b',width:17,height:76},{title:'Objects',colour:'#35495a',width:20,height:87},{title:'Poems',colour:'#7d3432',width:16,height:69}],
  [{title:'The Almanac',colour:'#3c5365',width:18,height:80},{title:'MARCH',colour:monthColours[2],width:24,height:92,kind:'month'},{title:'Journeys',colour:'#85533e',width:19,height:78},{title:'Botany',colour:'#657453',width:17,height:86},{title:'The Archive',colour:'#6c4c62',width:20,height:73},{title:'Essays',colour:'#a27b4d',width:16,height:82}],
  [{title:'Sketchbook',colour:'#6e5844',width:17,height:76},{title:'APRIL',colour:monthColours[3],width:24,height:91,kind:'month'},{title:'The World',colour:'#43596a',width:19,height:84},{title:'Letters Home',colour:'#7a3c37',width:17,height:78},{title:'Wildflowers',colour:'#667653',width:20,height:88},{title:'Collected',colour:'#9b7950',width:16,height:72}],
  [{title:'The Reader',colour:'#46596b',width:18,height:78},{title:'MAY',colour:monthColours[4],width:24,height:92,kind:'month'},{title:'Blue Hours',colour:'#6c4c62',width:19,height:83},{title:'The Manual',colour:'#8b5b3f',width:17,height:74},{title:'Aperture',colour:'#526b50',width:20,height:87},{title:'Maps',colour:'#a27a42',width:16,height:71}],
  [{title:'Old Stories',colour:'#8a6044',width:17,height:76},{title:'JUNE',colour:monthColours[5],width:24,height:91,kind:'month'},{title:'The Cabinet',colour:'#3c5365',width:19,height:84},{title:'Postcards',colour:'#9a7950',width:17,height:77},{title:'Greenhouse',colour:'#536b4f',width:20,height:87},{title:'Fragments',colour:'#6b4b68',width:16,height:70}],
  [{title:'The Index',colour:'#3d5260',width:18,height:80},{title:'JULY',colour:monthColours[6],width:24,height:92,kind:'month'},{title:'Night Sky',colour:'#6a4d68',width:19,height:84},{title:'The Studio',colour:'#9a704b',width:17,height:75},{title:'Journeys',colour:'#536b50',width:20,height:87},{title:'A Field Guide',colour:'#8b5b3f',width:16,height:71}],
  [{title:'The Observer',colour:'#6d4b3f',width:17,height:76},{title:'AUGUST',colour:monthColours[7],width:24,height:91,kind:'month'},{title:'The Library',colour:'#455c6b',width:19,height:84},{title:'Wild Things',colour:'#63704f',width:17,height:77},{title:'Blueprints',colour:'#6b4b68',width:20,height:87},{title:'The Journal',colour:'#a27a42',width:16,height:71}],
  [{title:'The Almanac',colour:'#a17a4d',width:18,height:78},{title:'SEPTEMBER',colour:monthColours[8],width:24,height:92,kind:'month'},{title:'Collected',colour:'#3e5661',width:19,height:84},{title:'The Garden',colour:'#536b50',width:17,height:75},{title:'Old Maps',colour:'#78483d',width:20,height:88},{title:'Poetry',colour:'#6b4b68',width:16,height:71}],
  [{title:'The Cabinet',colour:'#45596a',width:17,height:76},{title:'OCTOBER',colour:monthColours[9],width:24,height:91,kind:'month'},{title:'The Making',colour:'#8b5b3f',width:19,height:84},{title:'Small Worlds',colour:'#63704f',width:17,height:77},{title:'The Archive',colour:'#6b4b68',width:20,height:87},{title:'Studies',colour:'#a27a42',width:16,height:71}],
  [{title:'Field Notes',colour:'#536b50',width:18,height:79},{title:'NOVEMBER',colour:monthColours[10],width:24,height:92,kind:'month'},{title:'The Atlas',colour:'#3c5365',width:19,height:84},{title:'Letters',colour:'#8b5b3f',width:17,height:76},{title:'The Reader',colour:'#6b4b68',width:20,height:88},{title:'Fragments',colour:'#a27a42',width:16,height:70}],
  [{title:'The Last Page',colour:'#45596a',width:17,height:76},{title:'DECEMBER',colour:monthColours[11],width:24,height:91,kind:'month'},{title:'Afterword',colour:'#6b4b68',width:19,height:84},{title:'The Yearbook',colour:'#9a704b',width:17,height:77},{title:'Keepsakes',colour:'#536b50',width:20,height:87},{title:'New Beginnings',colour:'#7d3432',width:16,height:71}]
];

export default function MonthBookshelf({ months, onMonth }: Props) {
  const [opening, setOpening] = useState<number | null>(null);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  const selectBook = (index: number) => {
    if (opening !== null) return;
    setOpening(index);
    timer.current = window.setTimeout(() => {
      setOpening(null);
      onMonth(index);
    }, 2550);
  };
  return <>
    <header className="board-header month-library-header">
      <div><h1>Month by Month</h1><p>Your year, gathered one month at a time.</p></div>
      <div className="board-actions"><span className="month-select-instruction">SELECT A VOLUME</span></div>
    </header>
    <section className="board-studio month-library-studio">
      <div className="board-stage-wrap month-library-stage">
        <div className="vision-board-frame frame-none month-library-frame">
          <div className="vision-board-viewport month-library-viewport">
            <main className="year-library-page month-library-content">
              <div className="library-atmosphere" aria-hidden="true"><i/><i/><i/></div>
              <section className="library-room" aria-label="Twelve month books on a library shelf">
      <div className="library-wall-panel">
        <div className="library-crown"><span>✦</span><b>THE YEAR LIBRARY</b><span>✦</span></div>
        <div className="library-upper-trim"/>
        <div className="library-grid">
          {months.map((month, index) => {
            const books = shelfBooks[index] || shelfBooks[0];
            return <section className={`library-cubby cubby-${index + 1}`} key={month}>
              <div className="cubby-books">
                {books.map((book, j) => book.kind === 'month' ?
                  <button key={book.title} className={`library-volume month-volume ${opening === index ? 'is-selected' : ''}`} style={{'--book-colour':book.colour,'--book-width':book.width*2.2+'px','--book-height':book.height*1.35+'px','--book-order':j} as React.CSSProperties} onClick={() => selectBook(index)} aria-label={`Open ${month}`}>
                    <span className="volume-top-gilt"/><span className="volume-title">{month}</span><span className="volume-rule"/><span className="volume-number">{String(index + 1).padStart(2,'0')}</span><span className="volume-bottom-gilt"/>
                  </button> :
                  <div key={book.title+j} className="library-volume decorative-volume" style={{'--book-colour':book.colour,'--book-width':book.width+'px','--book-height':book.height+'px','--book-order':j} as React.CSSProperties} aria-hidden="true">
                    <span className="volume-top-gilt"/><span className="volume-title">{book.title}</span><span className="volume-rule"/><span className="volume-bottom-gilt"/>
                  </div>
                )}
              </div>
              <div className="cubby-shelf-edge"><span/><span/></div>
            </section>;
          })}
        </div>
        <div className="library-base"><span>THE ARCHIVE OF A YEAR IN PROGRESS</span><i>✦</i><span>TWELVE VOLUMES · ONE STORY</span></div>
      </div>
              <div className="library-floor-reflection"/>
              </section>
            </main>
          </div>
          <div className="board-stage-caption month-library-caption">SELECT A VOLUME TO OPEN ITS MONTHLY ARCHIVE</div>
        </div>
      </div>
    </section>
    {opening !== null && <div className="book-opening-stage" aria-hidden="true">
      <div className="book-opening-glow"/>
      <div className="opening-book">
        <div className="opening-back-cover"/>
        <div className="opening-spine"/>
        <div className="opening-left-page"><span>MISSION 2027</span><b>THE YEAR<br/>IN REVIEW</b><i>✦</i></div>
        <div className="opening-right-page"><span>CHAPTER {String(opening+1).padStart(2,'0')}</span><b>{months[opening]}</b><small>A CHAPTER OF YOUR STORY</small></div>
        <div className="opening-page-stack">
          <div className="turning-sheet sheet-one"><span>{months[opening]}</span><b>Little moments<br/>become a year.</b></div>
          <div className="turning-sheet sheet-two"><span>THE YEAR LIBRARY</span><b>Collected memories</b></div>
          <div className="turning-sheet sheet-three"><span>VOLUME {String(opening+1).padStart(2,'0')}</span><b>Every chapter counts.</b></div>
        </div>
        <div className="opening-front-cover" style={{'--book-colour':monthColours[opening]} as React.CSSProperties}>
          <span className="opening-cover-frame"/><span className="opening-cover-kicker">MISSION 2027</span><b>{months[opening]}</b><span className="opening-cover-rule"/><small>VOLUME {String(opening+1).padStart(2,'0')}</small><i>✦</i>
        </div>
      </div>
      <p className="opening-caption">OPENING VOLUME {String(opening+1).padStart(2,'0')}</p>
    </div>}
  </>;
}
