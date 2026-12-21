// Line-art watermarks that sit behind each page. Purely decorative (hidden from screen readers).
import type { ReactNode } from 'react';
type P = { page: string };
const ticks = (n: number, r1: number, r2: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `M${100 + Math.sin(a) * r1} ${100 - Math.cos(a) * r1}L${100 + Math.sin(a) * r2} ${100 - Math.cos(a) * r2}`; }).join('');
const gear = (() => { const pts: string[] = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, w = 0.2; [[-w, 60], [-w * 0.6, 80], [w * 0.6, 80], [w, 60]].forEach(([d, r]) => pts.push(`${100 + Math.sin(a + d) * r},${100 - Math.cos(a + d) * r}`)); } return pts.join(' '); })();

const art: Record<string, ReactNode> = {
  home: <g><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="6"/><path d={ticks(32, 80, 88)}/><path d="M100 12L112 88L188 100L112 112L100 188L88 112L12 100L88 88Z"/><path transform="rotate(45 100 100)" d="M100 40L108 92L160 100L108 108L100 160L92 108L40 100L92 92Z"/><path d="M100 4v10M96 22l4-8 4 8"/></g>,
  board: <g><g transform="rotate(-9 100 100)"><rect x="34" y="28" width="104" height="128" rx="3"/><rect x="44" y="38" width="84" height="80"/><path d="M44 118L74 82L94 104L110 88L128 118"/><circle cx="108" cy="56" r="8"/><path d="M72 28h28l-3-12H75z"/></g><g transform="rotate(10 140 130)"><rect x="112" y="92" width="70" height="86" rx="3"/><rect x="120" y="100" width="54" height="52"/><path d="M147 140c-14-10-16-20-8-24 6-3 8 2 8 2s2-5 8-2c8 4 6 14-8 24z"/></g></g>,
  journal: <g><path d="M154 22C112 34 72 78 60 140L54 176L72 152C114 142 144 100 154 22Z"/><path d="M60 152L132 60M84 118l24 4M96 96l22 2M110 76l18 2"/><path d="M30 182q22-12 44 0t44 0t44 0"/></g>,
  study: <g><ellipse cx="100" cy="100" rx="86" ry="30"/><ellipse cx="100" cy="100" rx="86" ry="30" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="86" ry="30" transform="rotate(120 100 100)"/><circle cx="100" cy="100" r="7"/><circle cx="186" cy="100" r="5"/><circle cx="57" cy="25" r="5"/><circle cx="57" cy="175" r="5"/></g>,
  xp: <g>{[0, 1, 2].map(k => { const y = 160 - k * 30; return <g key={k}><path d={`M48 ${y}v-14a52 16 0 0 1 104 0v14a52 16 0 0 1-104 0z`}/><ellipse cx="100" cy={y - 14} rx="52" ry="16"/></g>; })}<path d="M164 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z"/><path d="M40 52l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>,
  fitness: <g><path d="M14 170L70 70L102 118L130 84L186 170Z"/><path d="M70 70L82 92L62 98M130 84l10 14-14 4"/><circle cx="150" cy="38" r="16"/><path d="M150 14v-8M150 70v-8M126 38h-8M182 38h-8"/><path d="M104 118v-30M104 88h22l-6 8 6 8h-22"/></g>,
  skills: <g><polygon points={gear}/><circle cx="100" cy="100" r="26"/><circle cx="100" cy="100" r="8"/><path d="M100 74v-12M100 138v-12M74 100H62M138 100h-12"/></g>,
  languages: <g><path d="M24 36h100a10 10 0 0 1 10 10v50a10 10 0 0 1-10 10H70l-24 22v-22H24a10 10 0 0 1-10-10V46a10 10 0 0 1 10-10z"/><path d="M96 112h80a10 10 0 0 1 10 10v44a10 10 0 0 1-10 10h-14v20l-22-20H96a10 10 0 0 1-10-10v-44a10 10 0 0 1 10-10z" transform="translate(0 -22)"/><text x="62" y="82" fontSize="44" fontFamily="serif" fill="currentColor" stroke="none" textAnchor="middle">あ</text><text x="136" y="152" fontSize="40" fontFamily="serif" fill="currentColor" stroke="none" textAnchor="middle">Ñ</text></g>,
  discoveries: <g><circle cx="86" cy="86" r="58"/><circle cx="86" cy="86" r="48"/><path d="M128 128L184 184M120 120l16-16 22 22-16 16z"/><path d="M86 62a16 16 0 0 1 16 16c0 12-16 30-16 30S70 90 70 78a16 16 0 0 1 16-16z"/><circle cx="86" cy="78" r="5"/></g>,
};

export function PageArt({ page }: P) {
  const a = art[page];
  if (!a) return null;
  return <svg className="page-art" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{a}</svg>;
}
