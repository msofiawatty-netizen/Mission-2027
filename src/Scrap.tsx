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
export const STICKERS = ['heart', 'star', 'bow', 'flower', 'leaf', 'sun', 'tag', 'seal', 'butterfly', 'moon', 'cloud', 'rainbow', 'sparkle', 'cherry', 'strawberry', 'lemon', 'mushroom', 'coffee', 'camera', 'plane', 'book', 'envelope', 'music', 'shell', 'balloon', 'pin', 'clip', 'scissors'] as const;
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
      {name === 'butterfly' && <><path d="M30 30C20 6 2 10 7 26c2 8 12 10 23 8z" fill="#D9694F" {...W} /><path d="M34 30C44 6 62 10 57 26c-2 8-12 10-23 8z" fill="#D9694F" {...W} /><path d="M30 35C16 34 10 48 19 53c7 4 11-6 11-15z" fill="#E3B04B" {...W} /><path d="M34 35c14-1 20 13 11 18-7 4-11-6-11-15z" fill="#E3B04B" {...W} /><path d="M32 22v30M32 22l-6-10M32 22l6-10" stroke="#4A2E27" strokeWidth="3" strokeLinecap="round" fill="none" /></>}
      {name === 'moon' && <><path d="M42 6C24 6 12 18 12 33c0 15 13 26 27 26 8 0 15-4 19-9-20 3-33-9-33-23 0-9 6-17 17-21z" fill="#E3B04B" {...W} /><circle cx="22" cy="36" r="3" fill="#f6dd8d" /></>}
      {name === 'cloud' && <><path d="M17 49C4 49 3 31 17 31c0-16 24-20 29-5 17-3 20 23 3 23z" fill="#A5BCD6" {...W} /><path d="M18 39c2-4 6-5 9-3" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" /></>}
      {name === 'rainbow' && <><path d="M6 48a26 26 0 0 1 52 0" fill="none" stroke="#fff" strokeWidth="24" strokeLinecap="round" /><g fill="none" strokeWidth="6"><path d="M6 48a26 26 0 0 1 52 0" stroke="#D9694F" /><path d="M12 48a20 20 0 0 1 40 0" stroke="#E3B04B" /><path d="M18 48a14 14 0 0 1 28 0" stroke="#9DB38A" /><path d="M24 48a8 8 0 0 1 16 0" stroke="#A5BCD6" /></g></>}
      {name === 'sparkle' && <><path d="M28 6c3 16 8 21 24 24-16 3-21 8-24 24-3-16-8-21-24-24C20 27 25 22 28 6z" fill="#E3B04B" {...W} /><path d="M50 40c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" fill="#A5BCD6" {...W} strokeWidth={4} /></>}
      {name === 'cherry' && <><path d="M20 42C24 24 32 14 44 8M44 44C42 28 42 18 44 8" fill="none" stroke="#6f8a5c" strokeWidth="3.4" strokeLinecap="round" /><path d="M44 8c8-4 14 0 16 6-8 3-13 1-16-6z" fill="#9DB38A" {...W} strokeWidth={4} /><circle cx="19" cy="47" r="12" fill="#7a161d" {...W} /><circle cx="44" cy="49" r="12" fill="#9b2c23" {...W} /><circle cx="15" cy="43" r="3" fill="#fff" opacity=".6" /><circle cx="40" cy="45" r="3" fill="#fff" opacity=".6" /></>}
      {name === 'strawberry' && <><path d="M32 60C15 50 7 35 9 26c2-10 15-10 23-5 8-5 21-5 23 5 2 9-6 24-23 34z" fill="#c9463a" {...W} /><path d="M32 22c-6-1-12-5-14-11 6 0 10 1 14 4 4-3 8-4 14-4-2 6-8 10-14 11z" fill="#9DB38A" {...W} strokeWidth={4} />{[[20, 31], [32, 35], [44, 31], [25, 43], [39, 43], [32, 51]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="1.8" fill="#f6dd8d" />)}</>}
      {name === 'lemon' && <><path d="M8 40C6 24 22 10 40 13c7-3 13 1 13 8 7 10 3 24-9 31-10 6-19 6-25 2-7 3-13-2-11-14z" fill="#f0cd4f" {...W} /><path d="M40 13c4-8 12-9 17-6-3 7-9 9-17 6z" fill="#9DB38A" {...W} strokeWidth={4} /><path d="M18 34c2-6 7-10 13-12" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity=".7" /></>}
      {name === 'mushroom' && <><path d="M23 34h18l3 20c0 7-24 7-24 0z" fill="#F5EFC6" {...W} /><path d="M6 33C6 18 18 8 32 8s26 10 26 25c0 5-52 5-52 0z" fill="#c9463a" {...W} /><circle cx="20" cy="22" r="4" fill="#fff" /><circle cx="36" cy="17" r="3.4" fill="#fff" /><circle cx="46" cy="27" r="3.4" fill="#fff" /></>}
      {name === 'coffee' && <><path d="M46 30h3c12 0 11 18-3 17" fill="none" stroke="#fff" strokeWidth="11" /><path d="M46 30h3c12 0 11 18-3 17" fill="none" stroke="#7a161d" strokeWidth="5" /><path d="M10 26h38v18c0 10-8 16-19 16s-19-6-19-16z" fill="#7a161d" {...W} /><ellipse cx="29" cy="27" rx="17" ry="4" fill="#4A2E27" /><path d="M22 18c-4-5 4-7 0-13M35 18c-4-5 4-7 0-13" fill="none" stroke="#A5BCD6" strokeWidth="3" strokeLinecap="round" /></>}
      {name === 'camera' && <><path d="M8 20h11l5-8h16l5 8h11v36H8z" fill="#4A2E27" {...W} /><rect x="8" y="27" width="48" height="8" fill="#A5BCD6" /><circle cx="32" cy="39" r="13" fill="#F5EFC6" /><circle cx="32" cy="39" r="8" fill="#231815" /><circle cx="29" cy="36" r="2.6" fill="#fff" /><circle cx="49" cy="23" r="2.6" fill="#D9694F" /></>}
      {name === 'plane' && <><path d="M4 30L60 6 46 56 30 43 22 55l-2-18z" fill="#F5EFC6" {...W} /><path d="M20 37L60 6 30 43l-8 12z" fill="#A5BCD6" /></>}
      {name === 'book' && <><path d="M6 13c10-5 19-3 26 3 7-6 16-8 26-3v40c-10-4-19-3-26 3-7-6-16-7-26-3z" fill="#F5EFC6" {...W} /><path d="M32 16v40" stroke="#7a161d" strokeWidth="3" /><path d="M12 22q7-2 14 2M12 31q7-2 14 2M38 24q7-4 14-2M38 33q7-4 14-2" fill="none" stroke="#7f9ec2" strokeWidth="2.4" strokeLinecap="round" /></>}
      {name === 'envelope' && <><rect x="5" y="15" width="54" height="36" rx="3" fill="#F5EFC6" {...W} /><path d="M6 17l26 21 26-21" fill="none" stroke="#c9b98c" strokeWidth="2.6" /><circle cx="32" cy="38" r="7" fill="#7a161d" /></>}
      {name === 'music' && <><path d="M25 46V14l28-7v32" fill="none" stroke="#fff" strokeWidth="11" strokeLinejoin="round" /><path d="M25 46V14l28-7v32" fill="none" stroke="#7a161d" strokeWidth="5" strokeLinejoin="round" /><ellipse cx="17" cy="48" rx="10" ry="8" fill="#7a161d" {...W} /><ellipse cx="45" cy="41" rx="10" ry="8" fill="#7a161d" {...W} /></>}
      {name === 'shell' && <><path d="M32 57L22 52C8 42 4 30 8 23c3-1 6-1 8 0 1-7 6-11 10-10 3-3 9-3 12 0 4-1 9 3 10 10 2-1 5-1 8 0 4 7 0 19-14 29z" fill="#eaa892" {...W} /><path d="M32 54L16 25M32 54L26 16M32 54L38 16M32 54l16-29" stroke="#c9735a" strokeWidth="2.2" strokeLinecap="round" /></>}
      {name === 'balloon' && <><path d="M32 43c-4 6 4 10 0 18" fill="none" stroke="#4A2E27" strokeWidth="2.4" strokeLinecap="round" /><ellipse cx="32" cy="23" rx="18" ry="20" fill="#D9694F" {...W} /><path d="M28 42h8l-4 5z" fill="#D9694F" /><ellipse cx="25" cy="15" rx="4" ry="7" fill="#fff" opacity=".5" transform="rotate(35 25 15)" /></>}
      {name === 'pin' && <><path d="M32 60C18 42 11 33 11 24a21 21 0 0 1 42 0c0 9-7 18-21 36z" fill="#c9463a" {...W} /><circle cx="32" cy="24" r="8" fill="#F5EFC6" /></>}
      {name === 'clip' && <><path d="M22 40V17a10 10 0 0 1 20 0v30a7 7 0 0 1-14 0V20" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" /><path d="M22 40V17a10 10 0 0 1 20 0v30a7 7 0 0 1-14 0V20" fill="none" stroke="#9aa3ad" strokeWidth="4.5" strokeLinecap="round" /></>}
      {name === 'scissors' && <><path d="M19 43L48 6M45 43L16 6" stroke="#fff" strokeWidth="10" strokeLinecap="round" /><path d="M19 43L48 6M45 43L16 6" stroke="#9aa3ad" strokeWidth="4.5" strokeLinecap="round" /><g fill="none" stroke="#7a161d" strokeWidth="5"><circle cx="15" cy="50" r="8" /><circle cx="49" cy="50" r="8" /></g></>}
      {name === 'tag' && <><path d="M12 10h30l12 12v32a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="#F5EFC6" {...W} /><circle cx="44" cy="20" r="3.5" fill="#231815" opacity=".8" /><text x="31" y="44" textAnchor="middle" fontFamily="'Playfair Display',serif" fontWeight="700" fontStyle="italic" fontSize="15" fill="#7a161d">2027</text><line x1="16" y1="50" x2="46" y2="50" stroke="#D9694F" strokeWidth="2" strokeDasharray="3 3" /></>}
    </svg>
  );
}

export const Clip = () => (
  <svg className="sb-clip" viewBox="0 0 24 64" width="24" height="64" aria-hidden="true"><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#9aa3ad" strokeWidth="2.6" strokeLinecap="round" /><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" transform="translate(.6 -.6)" /></svg>
);
