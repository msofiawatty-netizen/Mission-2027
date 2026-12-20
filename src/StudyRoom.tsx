import {useState} from 'react';
import {ArrowLeft,BookOpen,Clock,Globe2,NotebookPen,X,ZoomIn} from 'lucide-react';

type Focus='books'|'desk'|'noticeboard'|'globe'|'clock'|'window';
const details:Record<Focus,{eyebrow:string;title:string;copy:string;items:string[]}> = {
 books:{eyebrow:'THE COLLECTION',title:'Choose a book',copy:'A shelf for every subject, curiosity and unfinished question.',items:['Mathematics · The language of patterns','Physics · How the world works','Chemistry · Matter & its mysteries','Literature · Stories worth keeping']},
 desk:{eyebrow:'YOUR WORKSPACE',title:'The writing desk',copy:'A quiet place to make a plan, open a notebook and get started.',items:['Today’s study plan','Quick notes','Saved resources']},
 noticeboard:{eyebrow:'PINNED FOR LATER',title:'The noticeboard',copy:'Keep important dates and little reminders where you can see them.',items:['Upcoming exams','Application deadlines','Weekly priorities']},
 globe:{eyebrow:'A LITTLE CURIOSITY',title:'The globe',copy:'Follow a question somewhere new. Learning can start anywhere.',items:['Places to explore','Universities to research','Ideas to investigate']},
 clock:{eyebrow:'TIME WELL SPENT',title:'The clock',copy:'A gentle reminder to focus, pause and return when you are ready.',items:['Start a focus session','Review today','Take a proper break']},
 window:{eyebrow:'A MOMENT OF CALM',title:'The window',copy:'Golden light, a little quiet, and room to think.',items:['A short reset','A thought to remember','Back to the books']}
};
export default function StudyRoom({onBack}:{onBack:()=>void}){
 const [focus,setFocus]=useState<Focus|null>(null);
 const [chosenBook,setChosenBook]=useState<string|null>(null);
 const close=()=>{setFocus(null);setChosenBook(null)};
 const choose=(f:Focus)=>{setFocus(f);setChosenBook(null)};
 return <section className={'study-shell '+(focus?'is-focused':'')+(focus?' focus-'+focus:'')}>
  <div className="study-heading"><button className="study-back" onClick={onBack}><ArrowLeft size={15}/> MISSION 2027</button><div><span>NERD ALERT! · YOUR STUDY SANCTUARY</span><h1>The Study</h1></div><p>Wander a little. Find your next idea.</p></div>
  <div className="study-scene" role="region" aria-label="Interactive vintage study room">
   <div className="study-photo" /><div className="study-vignette"/>
   <button className="study-hotspot hotspot-books" aria-label="Explore bookshelves" onClick={()=>choose('books')}><BookOpen size={17}/><span>BOOKSHELF</span></button>
   <button className="study-hotspot hotspot-desk" aria-label="Explore the desk" onClick={()=>choose('desk')}><NotebookPen size={17}/><span>DESK</span></button>
   <button className="study-hotspot hotspot-board" aria-label="Explore the noticeboard" onClick={()=>choose('noticeboard')}><span>NOTICEBOARD</span></button>
   <button className="study-hotspot hotspot-globe" aria-label="Explore the globe" onClick={()=>choose('globe')}><Globe2 size={17}/><span>GLOBE</span></button>
   <button className="study-hotspot hotspot-clock" aria-label="Explore the clock" onClick={()=>choose('clock')}><Clock size={17}/><span>CLOCK</span></button>
   <button className="study-hotspot hotspot-window" aria-label="Look out the window" onClick={()=>choose('window')}><ZoomIn size={17}/><span>WINDOW</span></button>
   <div className="study-scene-caption"><span>01 / THE QUIET WING</span><span>SELECT AN OBJECT TO EXPLORE</span></div>
   {focus&&<div className="study-focus-layer"><div className="study-focus-card">
    <button className="study-focus-close" onClick={close} aria-label="Close detail"><X size={18}/></button><span>{details[focus].eyebrow}</span><h2>{details[focus].title}</h2><p>{details[focus].copy}</p>
    {focus==='books'?<div className="study-book-list">{details.books.items.map((item,i)=><button className={chosenBook===item?'selected':''} key={item} onClick={()=>setChosenBook(item)}><i style={{backgroundColor:['#7b2728','#284b48','#a47b3e','#435a78'][i]}}/><span>{item}</span><BookOpen size={15}/></button>)}</div>:<div className="study-detail-list">{details[focus].items.map((item,i)=><button key={item} onClick={()=>setChosenBook(item)} className={chosenBook===item?'selected':''}><span>0{i+1}</span>{item}<ArrowLeft size={13}/></button>)}</div>}
    {chosenBook&&<div className="study-selection"><b>{focus==='books'?'BOOK SELECTED':'OPENED'}</b><p>{chosenBook}</p><small>This is a first-pass interaction. We’ll connect it to the real planner and notes later.</small></div>}
   </div></div>}
  </div>
  <div className="study-footer"><span>JAVA BROWN · WALNUT · AMBER LIGHT</span><span>FIRST PASS · INTERACTIONS WILL GROW WITH THE ROOM</span></div>
 </section>
}