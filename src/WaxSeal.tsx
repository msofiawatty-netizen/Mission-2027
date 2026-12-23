import { useId } from 'react';

type Kind = 'leaf' | 'crown' | 'seven';
const N = 96;
// A slightly irregular, hand-pressed blob edge.
const edge = (() => {
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 45 + 2.1 * Math.sin(7 * a + 0.6) + 1.2 * Math.sin(3 * a + 1.4) + 0.7 * Math.sin(11 * a);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return 'M' + pts.join('L') + 'Z';
})();

const LEAF = 'M0 0C7-6 7-17 0-24C-7-17-7-6 0 0Z';
function Motif({ kind }: { kind: Kind }) {
  if (kind === 'leaf') return (
    <g>
      <path d="M50 73C49 62 51 50 50 30" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d={LEAF} transform="translate(50 66) rotate(-58)" />
      <path d={LEAF} transform="translate(50 58) rotate(58)" />
      <path d={LEAF} transform="translate(50 49) rotate(-42)" />
      <path d={LEAF} transform="translate(50 44) rotate(42)" />
      <path d={LEAF} transform="translate(50 36) rotate(0) scale(.9)" />
    </g>
  );
  if (kind === 'crown') return (
    <g>
      <path d="M29 63L27 38l12 11 11-17 11 17 12-11-2 25z" />
      <rect x="29" y="65" width="42" height="6" rx="1.5" />
      <circle cx="27" cy="36" r="3" /><circle cx="50" cy="30" r="3" /><circle cx="73" cy="36" r="3" />
    </g>
  );
  return <text x="50" y="64" textAnchor="middle" fontFamily="'Playfair Display',Georgia,serif" fontWeight="700" fontSize="46" fill="currentColor">7</text>;
}

export default function WaxSeal({ kind = 'leaf', gold = false, size = 40, tilt = 0, delay = 0, label }: { kind?: Kind; gold?: boolean; size?: number; tilt?: number; delay?: number; label?: string }) {
  const id = useId().replace(/:/g, '');
  const c = gold
    ? { hi: '#f6dd8d', mid: '#d9a640', lo: '#8f6419', ink: '#a8771f', light: '#fbe9a8', dark: '#6b4610' }
    : { hi: '#a62a30', mid: '#7a161d', lo: '#3f0a0f', ink: '#6b1218', light: '#b8454a', dark: '#2a0508' };
  return (
    <svg className="wx-seal" viewBox="0 0 100 100" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={{ '--r': `${tilt}deg`, '--d': `${delay}ms` } as React.CSSProperties}>
      <defs>
        <radialGradient id={`b${id}`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor={c.hi} /><stop offset=".55" stopColor={c.mid} /><stop offset="1" stopColor={c.lo} /></radialGradient>
        <radialGradient id={`i${id}`} cx="60%" cy="65%" r="75%"><stop offset="0" stopColor={c.hi} stopOpacity=".55" /><stop offset="1" stopColor={c.mid} /></radialGradient>
      </defs>
      <path d={edge} fill={`url(#b${id})`} />
      <path d={edge} fill="none" stroke={c.light} strokeOpacity=".5" strokeWidth="1.2" transform="translate(-.6 -.6)" />
      <circle cx="50" cy="50" r="34" fill={`url(#i${id})`} />
      <circle cx="50" cy="50" r="34" fill="none" stroke={c.dark} strokeOpacity=".55" strokeWidth="1.4" transform="translate(-.7 -.7)" />
      <circle cx="50" cy="50" r="34" fill="none" stroke={c.light} strokeOpacity=".55" strokeWidth="1.2" transform="translate(.8 .8)" />
      {/* embossed motif: shadow, highlight, then body */}
      <g style={{ color: c.dark }} fill={c.dark} opacity=".7" transform="translate(-1 -1)"><Motif kind={kind} /></g>
      <g style={{ color: c.light }} fill={c.light} opacity=".8" transform="translate(1 1)"><Motif kind={kind} /></g>
      <g style={{ color: c.ink }} fill={c.ink}><Motif kind={kind} /></g>
    </svg>
  );
}
