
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

/* ---------- stickers (cut from the sticker sheet in public/stickers) ---------- */
export const STICKERS = ['bow', 'flower', 'star', 'heart', 'floralbow', 'leaf', 'daisy', 'bloom', 'camera', 'stamp', 'ginghambow', 'cherry', 'bluestar', 'envelope', 'sparkle', 'tag', 'book', 'blueflower', 'plane', 'headphones', 'coffee', 'film', 'startape', 'gridtape', 'label', 'bouquet', 'crown', 'shootingstar', 'ginghamheart', 'clock', 'babybreath', 'seal', 'butterfly', 'viewstamp', 'socks', 'cat'] as const;
export type StickerName = typeof STICKERS[number];
// Names saved by the earlier drawn stickers, pointed at the closest picture.
const OLD: Record<string, StickerName> = { olive: 'leaf', twinkle: 'sparkle', sun: 'daisy', moon: 'bluestar', cloud: 'label', rainbow: 'shootingstar', strawberry: 'cherry', lemon: 'bloom', mushroom: 'flower', music: 'headphones', shell: 'butterfly', balloon: 'ginghamheart', pin: 'heart', clip: 'startape', paperclip: 'startape', scissors: 'gridtape', botanical: 'leaf', cherries: 'cherry' };
export function Sticker({ name, size = 64 }: { name: string; size?: number }) {
  const file = OLD[name] || ((STICKERS as readonly string[]).includes(name) ? name : 'star');
  return <img src={`${import.meta.env.BASE_URL}stickers/${file}.webp`} alt="" width={size} height={size} draggable={false} style={{ objectFit: 'contain', pointerEvents: 'none', display: 'block' }} />;
}

export const Clip = () => (
  <svg className="sb-clip" viewBox="0 0 24 64" width="24" height="64" aria-hidden="true"><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#9aa3ad" strokeWidth="2.6" strokeLinecap="round" /><path d="M7 40V14a5 5 0 0 1 10 0v36a8 8 0 0 1-16 0V18" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" transform="translate(.6 -.6)" /></svg>
);
