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
export const STICKERS = ['heart', 'star', 'bow', 'flower', 'leaf', 'sun', 'tag', 'seal'] as const;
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
    </svg>
  );
}

export const Clip = () => (
  <svg className="sb-clip" viewBox="0 0 24 64" width="24" height="64" aria-hidden="true"><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#9aa3ad" strokeWidth="2.6" strokeLinecap="round" /><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" transform="translate(.6 -.6)" /></svg>
);
