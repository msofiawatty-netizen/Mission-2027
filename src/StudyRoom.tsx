import {useState} from 'react';
import {ArrowLeft,BookOpen,X} from 'lucide-react';

type Focus='books';
const details:Record<Focus,{eyebrow:string;title:string;copy:string;items:string[]}> = {
 books:{eyebrow:'THE COLLECTION',title:'Choose a book',copy:'A shelf for every subject, curiosity and unfinished question.',items:['Mathematics · The language of patterns','Physics · How the world works','Chemistry · Matter & its mysteries','Literature · Stories worth keeping']}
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
   <div className="study-scene-caption"><span>01 / THE QUIET WING</span><span>SELECT THE BOOKSHELF TO EXPLORE</span></div>
   {focus&&<div className="study-focus-layer"><div className="study-focus-card">
    <button className="study-focus-close" onClick={close} aria-label="Close detail"><X size={18}/></button><span>{details[focus].eyebrow}</span><h2>{details[focus].title}</h2><p>{details[focus].copy}</p>
    {focus==='books'?<div className="study-book-list">{details.books.items.map((item,i)=><button className={chosenBook===item?'selected':''} key={item} onClick={()=>setChosenBook(item)}><i style={{backgroundColor:['#7b2728','#284b48','#a47b3e','#435a78'][i]}}/><span>{item}</span><BookOpen size={15}/></button>)}</div>:<div className="study-detail-list">{details[focus].items.map((item,i)=><button key={item} onClick={()=>setChosenBook(item)} className={chosenBook===item?'selected':''}><span>0{i+1}</span>{item}<ArrowLeft size={13}/></button>)}</div>}
    {chosenBook&&<div className="study-selection"><b>{focus==='books'?'BOOK SELECTED':'OPENED'}</b><p>{chosenBook}</p><small>This is a first-pass interaction. We’ll connect it to the real planner and notes later.</small></div>}
   </div></div>}
  </div>
  <div className="study-footer"><span>JAVA BROWN · WALNUT · AMBER LIGHT</span><span>FIRST PASS · INTERACTIONS WILL GROW WITH THE ROOM</span></div>
 </section>
}