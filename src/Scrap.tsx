import WaxSeal from './WaxSeal';

/* ---------- patterned papers (one per month, any can be picked on the scrapbook page) ---------- */
const CREAM = '#f6efd6';
type Paper = { name: string; css: string };
const mk = (name: string, css: string): Paper => ({ name, css });
export const PAPERS: Paper[] = [
  mk('Red gingham', `linear-gradient(90deg,rgba(155,44,35,.38) 50%,transparent 50%) 0 0/26px 26px,linear-gradient(rgba(155,44,35,.38) 50%,transparent 50%) 0 0/26px 26px,${CREAM}`),
  mk('Blue dots', `radial-gradient(circle,#6f93bd 22%,transparent 24%) 0 0/20px 20px,${CREAM}`),
  mk('Sage stripes', `repeating-linear-gradient(90deg,#9DB38A 0 11px,${CREAM} 11px 22px)`),
  mk('Coral grid', `linear-gradient(rgba(217,105,79,.5) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(217,105,79,.5) 1px,transparent 1px) 0 0/18px 18px,${CREAM}`),
  mk('Kraft', `radial-gradient(rgba(74,46,39,.18) .8px,transparent 1px) 0 0/5px 5px,#c9a679`),
  mk('Mustard dots', `radial-gradient(circle,#E3B04B 24%,transparent 26%) 0 0/18px 18px,${CREAM}`),
  mk('Blue stripes', `repeating-linear-gradient(45deg,#A5BCD6 0 9px,${CREAM} 9px 18px)`),
  mk('Red pinstripe', `repeating-linear-gradient(90deg,#7a161d 0 7px,${CREAM} 7px 16px)`),
  mk('Brown plaid', `linear-gradient(90deg,rgba(74,46,39,.45) 18%,transparent 18% 50%,rgba(74,46,39,.2) 50% 64%,transparent 64%) 0 0/34px 34px,linear-gradient(rgba(74,46,39,.45) 18%,transparent 18% 50%,rgba(74,46,39,.2) 50% 64%,transparent 64%) 0 0/34px 34px,${CREAM}`),
  mk('Coral gingham', `linear-gradient(90deg,rgba(217,105,79,.4) 50%,transparent 50%) 0 0/22px 22px,linear-gradient(rgba(217,105,79,.4) 50%,transparent 50%) 0 0/22px 22px,${CREAM}`),
  mk('Sage lines', `repeating-linear-gradient(transparent 0 21px,rgba(125,150,108,.7) 21px 22px),${CREAM}`),
  mk('Red dots', `radial-gradient(circle,rgba(122,22,29,.85) 20%,transparent 22%) 0 0/22px 22px,${CREAM}`),
];
export const paperFor = (i: number) => PAPERS[((i % PAPERS.length) + PAPERS.length) % PAPERS.length];

/* ---------- cut-out lettering ---------- */
const TILES: [string, string][] = [['#D9694F', '#F5EFC6'], ['#E3B04B', '#231815'], ['#A5BCD6', '#231815'], ['#9DB38A', '#231815'], ['#7a161d', '#F5EFC6'], ['#F5EFC6', '#4D0E12']];
const ROT = [-4, 3, -2, 5, -3, 2, -5, 4, -1];
const FONT = ["'Playfair Display',serif", "'DM Mono',monospace", "'Playfair Display',serif"];
export function CutoutTitle({ text }: { text: string }) {
  return (
    <h2 className="sb-cut" aria-label={text}>
      {text.split('').map((ch, i) => {
        const [bg, fg] = TILES[(i + text.length) % TILES.length];
        return <span key={i} aria-hidden="true" style={{ background: bg, color: fg, transform: `rotate(${ROT[i % ROT.length]}deg) translateY(${i % 2 ? 3 : -3}px)`, fontFamily: FONT[i % FONT.length], fontStyle: i % 3 === 0 ? 'italic' : 'normal', fontWeight: i % 3 === 1 ? 500 : 800 }}>{ch.toLowerCase()}</span>;
      })}
    </h2>
  );
}

/* ---------- stickers ---------- */
export const STICKERS = ['heart', 'star', 'bow', 'flower', 'leaf', 'sun', 'tag', 'seal', 'gingham-bow', 'tulip-bouquet', 'postcard', 'headphones', 'globe', 'envelope', 'cherries', 'ribbon-notes', 'baby-breath', 'paper-bow'] as const;
export type StickerName = typeof STICKERS[number];
const W = { stroke: '#fff', strokeWidth: 6, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const };
const LEAF = 'M0 0C7-6 7-17 0-24C-7-17-7-6 0 0Z';
export function Sticker({ name, size = 64 }: { name: StickerName; size?: number }) {
  if (name === 'seal') return <WaxSeal kind="leaf" size={size} />;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ overflow: 'visible' }}>
      {name === 'heart' && <><path d="M32 56C10 40 6 28 6 20 6 12 12 7 19 7c6 0 10 3 13 8 3-5 7-8 13-8 7 0 13 5 13 13 0 8-4 20-26 36z" fill="#D9694F" {...W} /><ellipse cx="19" cy="20" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-35 19 20)" /></>}
      {name === 'star' && <><polygon points="32,5 39,24 59,24 43,36 49,56 32,44 15,56 21,36 5,24 25,24" fill="#E3B04B" {...W} /><polygon points="32,15 36,26 46,26 38,32 41,43 32,36 23,43 26,32 18,26 28,26" fill="#f2cf7a" /></>}
      {name === 'bow' && <><path d="M29 36L21 58l10-6z" fill="#7f9ec2" {...W} /><path d="M35 36l8 22-10-6z" fill="#7f9ec2" {...W} /><path d="M30 32C18 19 5 18 6 31c1 12 15 13 24 1z" fill="#A5BCD6" {...W} /><path d="M34 32C46 19 59 18 58 31c-1 12-15 13-24 1z" fill="#A5BCD6" {...W} /><ellipse cx="32" cy="33" rx="6" ry="7" fill="#7f9ec2" {...W} /></>}
      {name === 'flower' && <><g transform="translate(32 32)">{[0, 60, 120, 180, 240, 300].map(r => <ellipse key={r} cx="0" cy="-15" rx="9" ry="14" fill="#A5BCD6" {...W} strokeWidth={4} transform={`rotate(${r})`} />)}</g><circle cx="32" cy="32" r="9" fill="#E3B04B" stroke="#fff" strokeWidth="3" /><circle cx="29" cy="29" r="2.5" fill="#f6dd8d" /></>}
      {name === 'leaf' && <g fill="#9DB38A"><path d="M32 60C31 46 33 34 32 14" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><path d="M32 60C31 46 33 34 32 14" fill="none" stroke="#6f8a5c" strokeWidth="2.6" strokeLinecap="round" />{[['translate(32 50) rotate(-58)'], ['translate(32 42) rotate(58)'], ['translate(32 33) rotate(-42)'], ['translate(32 28) rotate(42)'], ['translate(32 18) scale(.9)']].map(([t], i) => <path key={i} d={LEAF} transform={t} {...W} strokeWidth={5} />)}</g>}
      {name === 'sun' && <><g stroke="#E3B04B" strokeWidth="5" strokeLinecap="round">{Array.from({ length: 8 }, (_, i) => <line key={i} x1="32" y1="6" x2="32" y2="14" transform={`rotate(${i * 45} 32 32)`} />)}</g><circle cx="32" cy="32" r="14" fill="#E3B04B" {...W} strokeWidth={5} /><circle cx="27" cy="27" r="4" fill="#f6dd8d" /></>}
      {name === 'tag' && <><path d="M12 10h30l12 12v32a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="#F5EFC6" {...W} /><circle cx="44" cy="20" r="3.5" fill="#231815" opacity=".8" /><text x="31" y="44" textAnchor="middle" fontFamily="'Playfair Display',serif" fontWeight="700" fontStyle="italic" fontSize="15" fill="#7a161d">2027</text><line x1="16" y1="50" x2="46" y2="50" stroke="#D9694F" strokeWidth="2" strokeDasharray="3 3" /></>}
      {name === 'gingham-bow' && <g stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke"><path d="M45 47L30 88l18-12 8 9 1-36z" fill="#b84d4b"/><path d="M55 47l15 41-18-12-8 9-1-36z" fill="#b84d4b"/><path d="M48 42C27 13 5 21 12 43c5 16 24 16 36 7z" fill="#d97872"/><path d="M52 42c21-29 43-21 36 1-5 16-24 16-36 7z" fill="#d97872"/><path d="M13 34h30M17 44h25M24 25l12 28M87 34H57M83 44H58M76 25L64 53" stroke="#f4d4c5" strokeWidth="3"/><ellipse cx="50" cy="45" rx="8" ry="9" fill="#8d3035"/></g>}
      {name === 'tulip-bouquet' && <g stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke"><path d="M50 86L35 43M50 86L54 35M50 86L68 47" stroke="#71865c" strokeWidth="5" fill="none"/><path d="M35 62q-20-17-22 2 15 14 22-2M56 66q19-19 25-2-11 17-25 2" fill="#8fa078"/><path d="M25 42q-2-22 10-27 12 9 5 27-7 8-15 0M45 34q-2-25 11-30 13 10 5 30-8 8-16 0M64 47q-1-22 12-26 12 10 5 26-8 8-17 0" fill="#c96d70"/><path d="M35 89q15 8 30 0l-4-22H39z" fill="#c9a679"/><path d="M34 73q16 9 32 0M50 77l-2 10" stroke="#8b5a3e" fill="none"/><path d="M36 79q14 10 29 0" stroke="#7a161d" strokeWidth="4" fill="none"/></g>}
      {name === 'postcard' && <g stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke"><path d="M10 18q0-7 8-7h64q8 0 8 8v62q0 8-8 8H18q-8 0-8-8z" fill="#f6e8ca"/><path d="M17 54q18-22 33-5 14-20 34-2v29H17z" fill="#8b9c80"/><path d="M17 66q22-15 39 1 12-13 28-7v16H17z" fill="#647d69"/><path d="M19 18h34" stroke="#9b7655" strokeWidth="2"/><path d="M67 18h17v21H67z" fill="#d7c9a5" stroke="#b28b65" strokeWidth="2"/><path d="M70 32q6-12 11 0" fill="none" stroke="#7a8b73" strokeWidth="2"/><text x="20" y="36" fontSize="9" fontFamily="Georgia,serif" fill="#7a3f32" stroke="none">POST CARD</text><path d="M57 43q10-5 23 0M57 48q10-5 23 0" fill="none" stroke="#9b7655" strokeWidth="1.5"/></g>}
      {name === 'headphones' && <g stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke"><path d="M17 55V45a33 33 0 0 1 66 0v10" fill="none" stroke="#8e454c" strokeWidth="10"/><rect x="10" y="48" width="23" height="38" rx="10" fill="#b86b73"/><rect x="67" y="48" width="23" height="38" rx="10" fill="#b86b73"/><rect x="15" y="55" width="12" height="23" rx="6" fill="#d99a9b" stroke="none"/><rect x="73" y="55" width="12" height="23" rx="6" fill="#d99a9b" stroke="none"/></g>}
      {name === 'globe' && <g stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke"><path d="M50 12a35 35 0 1 0 0 70 35 35 0 0 0 0-70" fill="#9eb7bd"/><path d="M35 20l8 7-4 9 8 7-7 10-10-2-5 12-8-4-4-14 7-15zM60 20l9 7-4 9 9 4-5 12-10-3-7 8-8-8 5-13-4-9z" fill="#d9c59b" stroke="none"/><path d="M50 12q-20 35 0 70M50 12q20 35 0 70M17 38h66M17 57h66" fill="none" stroke="#f1e4c9" strokeWidth="2"/><path d="M50 82v8M34 91h32" stroke="#8b6748" strokeWidth="5" strokeLinecap="round"/></g>}
      {name === 'envelope' && <g stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke"><rect x="9" y="23" width="82" height="57" rx="5" fill="#f1dfbd"/><path d="M12 29l38 29 38-29M12 76l27-24M88 76L61 52" fill="none" stroke="#b58d65" strokeWidth="3"/><path d="M50 43l12 9-12 14-12-14z" fill="#7a161d"/><circle cx="50" cy="54" r="9" fill="#a33b43"/><path d="M46 54q4-7 8 0-4 7-8 0" fill="none" stroke="#f5d8c5" strokeWidth="2"/></g>}
      {name === 'cherries' && <g stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke"><path d="M50 40Q40 12 25 17M50 40Q62 10 78 19" fill="none" stroke="#71865c" strokeWidth="4"/><path d="M50 40Q35 34 28 48M50 40Q68 33 75 48" fill="none" stroke="#71865c" strokeWidth="4"/><circle cx="27" cy="65" r="20" fill="#9d2834"/><circle cx="75" cy="65" r="20" fill="#9d2834"/><ellipse cx="20" cy="57" rx="5" ry="8" fill="#e9a0a0" stroke="none" transform="rotate(-25 20 57)"/><ellipse cx="68" cy="57" rx="5" ry="8" fill="#e9a0a0" stroke="none" transform="rotate(-25 68 57)"/></g>}
      {name === 'ribbon-notes' && <g stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke"><path d="M8 18q0-7 8-7h68q8 0 8 7v48q0 8-8 8H16q-8 0-8-8z" fill="#f4e4c4"/><path d="M15 29h70M15 41h70M15 53h70" stroke="#d5b98d" strokeWidth="1.5"/><path d="M9 17q12 6 25 0t25 0 25 0" fill="none" stroke="#a77a54" strokeWidth="3"/><path d="M34 74l-7 14 17-9M66 74l7 14-17-9" fill="#b84d4b"/><path d="M34 70q-15-13-22-2-5 11 18 12M66 70q15-13 22-2 5 11-18 12" fill="#d97872"/><ellipse cx="50" cy="72" rx="7" ry="8" fill="#8d3035"/><path d="M20 34h60M20 46h60M20 58h60" stroke="#b9a17d" strokeWidth="1.5" strokeDasharray="2 3"/></g>}
      {name === 'baby-breath' && <g stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke"><path d="M50 87Q45 55 20 20M50 87Q53 50 78 18M50 87Q48 48 51 12" fill="none" stroke="#7f9367" strokeWidth="3"/>{[[20,20],[29,31],[38,43],[78,18],[68,32],[60,46],[51,12],[47,28],[53,40],[30,50],[70,54]].map(([x,y],i)=><g key={i}><path d={`M${x-5} ${y}q5-9 10 0-5 9-10 0`} fill="#fff8e9" stroke="#d7c39b" strokeWidth="2"/><circle cx={x} cy={y} r="2" fill="#d7a85d" stroke="none"/></g>)}<path d="M36 83q14 8 28 0" fill="none" stroke="#7a161d" strokeWidth="4"/></g>}
      {name === 'paper-bow' && <g stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke"><path d="M10 25q0-8 8-8h64q8 0 8 8v47q0 8-8 8H18q-8 0-8-8z" fill="#ead7b5"/><path d="M12 31h76M12 43h76M12 55h76M12 67h76" stroke="#c7a77d" strokeWidth="2" strokeDasharray="4 3"/><path d="M50 30Q22 4 14 26q-5 17 31 18M50 30Q78 4 86 26q5 17-31 18" fill="#d97872"/><path d="M43 42l-8 24 15-10 15 10-8-24" fill="#b84d4b"/><ellipse cx="50" cy="34" rx="8" ry="9" fill="#8d3035"/></g>}
    </svg>
  );
}

export const Clip = () => (
  <svg className="sb-clip" viewBox="0 0 24 64" width="24" height="64" aria-hidden="true"><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#9aa3ad" strokeWidth="2.6" strokeLinecap="round" /><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" transform="translate(.6 -.6)" /></svg>
);
