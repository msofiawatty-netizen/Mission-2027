import type { ReactNode } from 'react';

const gear=Array.from({length:8},(_,i)=><rect key={i} x="43" y="8" width="14" height="18" rx="2" transform={`rotate(${i*45} 50 50)`}/>);
const ART:Record<string,{label:string;words:string;g:ReactNode}>={
 palette:{label:'Palette',words:'draw paint art sketch design colo illustrat craft canvas',g:<><path d="M50 12C28 12 11 29 11 50c0 19 12 31 28 31 7 0 9-4 7-8-3-6 1-10 7-10h12c11 0 19-7 19-19C84 25 69 12 50 12z" className="f"/><circle cx="31" cy="46" r="5" fill="currentColor"/><circle cx="43" cy="30" r="5" fill="currentColor"/><circle cx="60" cy="29" r="5" fill="currentColor"/><circle cx="72" cy="44" r="5" fill="currentColor"/></>},
 code:{label:'Code',words:'cod program dev web app software python react site bot cli game script api html css',g:<><rect x="14" y="20" width="72" height="48" rx="5" className="f"/><path d="M6 78h88M14 78l4-10h64l4 10"/><path d="M40 36L28 44l12 8M60 36l12 8-12 8M54 32l-8 24"/></>},
 music:{label:'Music',words:'music guitar piano sing song drum violin dance beat band keyboard',g:<><path d="M36 72V26l38-10v46" className="f"/><path d="M36 38l38-10" strokeWidth="6"/><circle cx="28" cy="74" r="9" fill="currentColor"/><circle cx="66" cy="64" r="9" fill="currentColor"/></>},
 camera:{label:'Camera',words:'photo camera video film edit shoot reel',g:<><rect x="10" y="30" width="80" height="52" rx="8" className="f"/><path d="M33 30l5-11h24l5 11"/><circle cx="50" cy="56" r="17"/><circle cx="50" cy="56" r="8" fill="currentColor"/><circle cx="79" cy="42" r="3" fill="currentColor"/></>},
 book:{label:'Book',words:'read book study learn course class exam lesson',g:<><path d="M50 28C40 19 22 19 11 24v52c11-5 29-5 39 3 10-8 28-8 39-3V24C78 19 60 19 50 28z" className="f"/><path d="M50 28v51M21 37h19M21 48h19M60 37h19M60 48h19"/></>},
 pencil:{label:'Pencil',words:'writ blog poem journal essay story novel pen note',g:<><path d="M18 82l4-17L66 21l13 13L35 78z" className="f"/><path d="M60 27l13 13M22 65l13 13M18 82l17-4"/></>},
 dumbbell:{label:'Dumbbell',words:'gym fit workout strength run yoga exercise sport train',g:<><rect x="18" y="28" width="12" height="44" rx="3" className="f"/><rect x="70" y="28" width="12" height="44" rx="3" className="f"/><rect x="8" y="38" width="10" height="24" rx="3" fill="currentColor"/><rect x="82" y="38" width="10" height="24" rx="3" fill="currentColor"/><path d="M30 50h40" strokeWidth="6"/></>},
 waves:{label:'Waves',words:'swim water surf dive sail boat sea',g:<><circle cx="72" cy="24" r="10" className="f"/><path d="M6 46q11-13 22 0t22 0 22 0 22 0M6 64q11-13 22 0t22 0 22 0 22 0M6 82q11-13 22 0t22 0 22 0 22 0"/></>},
 plant:{label:'Plant',words:'garden plant nature farm grow tree flower seed',g:<><path d="M50 90V42"/><path d="M50 64C29 64 18 51 18 32c21 0 32 12 32 32z" className="f"/><path d="M50 52C71 52 82 40 82 20 61 20 50 32 50 52z" className="f"/><path d="M34 90h32"/></>},
 rocket:{label:'Rocket',words:'launch startup rocket space physics fly drone',g:<><path d="M50 8C69 22 71 52 63 70H37C29 52 31 22 50 8z" className="f"/><circle cx="50" cy="40" r="8"/><path d="M37 54L22 74l16-4M63 54l15 20-16-4M43 78q7 18 14 0"/></>},
 globe:{label:'Globe',words:'travel trip geo world map country language culture',g:<><circle cx="50" cy="50" r="38" className="f"/><ellipse cx="50" cy="50" rx="16" ry="38"/><path d="M12 50h76M18 30h64M18 70h64"/></>},
 gear:{label:'Gear',words:'build robot electronic mechan engineer diy fix arduino hardware 3d print',g:<><g className="f">{gear}</g><circle cx="50" cy="50" r="28" className="f"/><circle cx="50" cy="50" r="11"/></>},
 mic:{label:'Mic',words:'podcast speak talk debate public radio voice',g:<><rect x="36" y="10" width="28" height="48" rx="14" className="f"/><path d="M24 46c0 24 52 24 52 0M50 70v16M34 86h32"/></>},
 pot:{label:'Cooking',words:'cook bake food recipe chef kitchen meal',g:<><path d="M18 46h64v26c0 9-7 14-16 14H34c-9 0-16-5-16-14z" className="f"/><path d="M12 46h76M18 56H7M82 56h11M36 36q-7-9 0-17M50 36q-7-9 0-17M64 36q-7-9 0-17"/></>},
 mountain:{label:'Mountain',words:'hike trek climb mountain trail camp outdoor',g:<><circle cx="76" cy="22" r="8" className="f"/><path d="M6 82L36 30l18 28 12-16 28 40z" className="f"/><path d="M28 44l8-14 8 14-8-4z" fill="currentColor"/></>},
 bulb:{label:'Idea',words:'idea invent research science experiment think',g:<><path d="M50 10C32 10 21 24 21 38c0 12 6 18 12 26v10h34V64c6-8 12-14 12-26 0-14-11-28-29-28z" className="f"/><path d="M38 84h24M43 92h14M42 48l8 10 8-10"/></>},
 star:{label:'Star',words:'star favourite favorite special win award',g:<path d="M50 9l12 27 29 3-22 20 7 29-26-15-26 15 7-29L9 39l29-3z" className="f"/>},
};
export const ART_KEYS=Object.keys(ART);
export const artLabel=(k:string)=>ART[k]?.label||k;
const find=(text:string)=>{const ws=text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);for(const k of ART_KEYS){if(ART[k].words.split(' ').some(w=>w&&ws.some(x=>x.startsWith(w))))return k}return ''};
export function guess(title:string,skill:string):string{
 const k=find(title)||find(skill);if(k)return k;
 let h=0;for(const c of title)h=(h*31+c.charCodeAt(0))>>>0;return ART_KEYS[h%ART_KEYS.length];
}
export function Art({k,className}:{k:string;className?:string}){
 const a=ART[k]||ART.star;
 return <svg className={'stp-ico '+(className||'')} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{a.g}</svg>;
}
