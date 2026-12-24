import { useRef, useState } from 'react';
import { REFLECT } from './reflectQuestions';

export type ReflectValue = { cat: string; q: string; a: string } | undefined;
const COLORS = ['#4D0E12', '#3a2420', '#5a1c20', '#4A2E27'];
const N = REFLECT.length, STEP = 360 / N;
const pt = (r: number, deg: number) => { const a = (deg - 90) * Math.PI / 180; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
const slice = (i: number) => { const [x1, y1] = pt(140, i * STEP), [x2, y2] = pt(140, (i + 1) * STEP); return `M150 150 L${x1} ${y1} A140 140 0 0 1 ${x2} ${y2} Z`; };

export default function Reflect({ value, onChange }: { value: ReflectValue; onChange: (v: ReflectValue) => void }) {
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<number>(0);
  const answered = !!value?.a.trim();
  const spin = () => {
    if (spinning || answered) return;
    const i = Math.floor(Math.random() * N);
    const target = 360 * 5 + (360 - (i * STEP + STEP / 2));
    setSpinning(true);
    setRot(r => r + target - (r % 360));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const c = REFLECT[i], q = c.qs[Math.floor(Math.random() * c.qs.length)];
      onChange({ cat: c.cat, q, a: '' });
      setSpinning(false);
    }, 3300);
  };
  return <section className="reflect">
    <div className="reflect-wheelbox">
      <div className="reflect-dial"><div className="reflect-pointer" aria-hidden="true" />
      <svg viewBox="0 0 300 300" className="reflect-wheel" style={{ transform: `rotate(${rot}deg)`, transition: spinning ? 'transform 3.2s cubic-bezier(.12,.7,.1,1)' : 'none' }} aria-hidden="true">
        {REFLECT.map((c, i) => <g key={c.cat}>
          <path d={slice(i)} fill={value?.cat === c.cat && !spinning ? '#D9694F' : COLORS[i % COLORS.length]} stroke="#E3B04B" strokeOpacity=".45" strokeWidth="1" />
          <text transform={`rotate(${i * STEP + STEP / 2} 150 150)`} x="150" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="#F5EFC6" fontFamily="DM Sans, sans-serif">{c.cat}</text>
        </g>)}
        <circle cx="150" cy="150" r="30" fill="#231815" stroke="#E3B04B" strokeOpacity=".6" strokeWidth="1.5" />
      </svg></div>
      <button className="reflect-spin" onClick={spin} disabled={spinning || answered}>{spinning ? 'Spinning…' : value ? (answered ? 'Answered' : 'Spin again') : 'Spin'}</button>
      {answered && <p className="reflect-note">One question a day. Come back tomorrow for a new one.</p>}
    </div>
    <div className="reflect-card">
      {value ? <>
        <span className="reflect-cat">{value.cat.toUpperCase()}</span>
        <h3>{value.q}</h3>
        <textarea value={value.a} onChange={e => onChange({ ...value, a: e.target.value })} placeholder="Answer here…" />
        <div className="reflect-foot">{value.a.trim() ? value.a.trim().split(/\s+/).length + ' words' : ''}</div>
      </> : <div className="reflect-empty"><span>WHEN YOU DON'T KNOW WHAT TO WRITE</span><p>Spin the wheel and it will hand you a question.</p></div>}
    </div>
  </section>;
}
