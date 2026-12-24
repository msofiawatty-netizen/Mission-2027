import { useEffect, useRef, useState } from 'react';
import { Check, Minus, MousePointer2, Palette, Plus, RotateCcw, RotateCw, StickyNote, Trash2, Type, Smile } from 'lucide-react';
import { safeSet } from './store';
import { Sticker, STICKERS, type StickerName } from './Scrap';
import './BeyondCanvas.css';

const KEY = 'mission-beyond-canvas-v1';
const VIEWS = [
  { id: 'favourites', label: 'Favourites', hint: 'Songs, films, places, people — whatever you keep coming back to.' },
  { id: 'bucket', label: 'Bucket list', hint: 'Things to do, see and try. Tick them off when they happen.' },
  { id: 'misc', label: 'Miscellaneous', hint: 'Everything else worth keeping.' },
] as const;
type ViewId = typeof VIEWS[number]['id'];

const NOTE_COLOURS = ['#F5EFC6', '#A5BCD6', '#E3B04B', '#D9694F', '#9DB38A', '#F0B58A'];
const TEXT_COLOURS = ['#F5EFC6', '#E3B04B', '#D9694F', '#A5BCD6', '#9DB38A'];

type Item = { id: string; type: 'note' | 'text' | 'sticker'; x: number; y: number; rot: number; scale: number; colour: number; text: string; sticker?: StickerName; done?: boolean; date: string };
type Store = Record<ViewId, Item[]>;
const empty = (): Store => ({ favourites: [], bucket: [], misc: [] });
const load = (): Store => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v ? { ...empty(), ...v } : empty(); } catch { return empty(); } };
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export default function BeyondCanvas() {
  const [store, setStore] = useState<Store>(load);
  const [view, setView] = useState<ViewId>(() => { try { return (localStorage.getItem(KEY + '-view') as ViewId) || 'favourites'; } catch { return 'favourites'; } });
  const [sel, setSel] = useState<string | null>(null);
  const [panel, setPanel] = useState<'select' | 'note' | 'text' | 'stickers'>('select');
  const ref = useRef(store); ref.current = store;
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const items = store[view];
  const save = (next: Store) => { ref.current = next; setStore(next); safeSet(KEY, JSON.stringify(next)); };
  const setItems = (list: Item[]) => save({ ...ref.current, [view]: list });
  const patch = (id: string, f: (i: Item) => Item) => setItems(items.map(i => (i.id === id ? f(i) : i)));
  const pickView = (v: ViewId) => { setView(v); setSel(null); setPanel('select'); try { localStorage.setItem(KEY + '-view', v); } catch { /* ignore */ } };

  const add = (it: Partial<Item> & { type: Item['type'] }) => {
    const r = canvas.current?.getBoundingClientRect();
    const top = r ? Math.max(0, -r.top) : 0;
    const id = crypto.randomUUID();
    const item: Item = { id, x: 18 + Math.random() * 50, y: top + 70 + Math.random() * 140, rot: Math.round((Math.random() - 0.5) * 8), scale: 1, colour: Math.floor(Math.random() * 5), text: '', date: today(), ...it };
    setItems([...items, item]); setSel(id);
  };

  const grab = (e: React.PointerEvent<HTMLDivElement>, it: Item) => {
    const t = e.target as HTMLElement;
    setSel(it.id);
    if (t.tagName === 'TEXTAREA' || t.closest('.bc-ctl')) return;
    const r = canvas.current!.getBoundingClientRect();
    drag.current = { id: it.id, dx: ((e.clientX - r.left) / r.width) * 100 - it.x, dy: e.clientY - r.top - it.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d || !canvas.current) return;
    const r = canvas.current.getBoundingClientRect();
    const x = clamp(((e.clientX - r.left) / r.width) * 100 - d.dx, -3, 88), y = Math.max(-10, e.clientY - r.top - d.dy);
    const next = { ...ref.current, [view]: ref.current[view].map(i => (i.id === d.id ? { ...i, x, y } : i)) };
    ref.current = next; setStore(next);
  };
  const drop = () => { if (drag.current) { drag.current = null; save(ref.current); } };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!sel) return;
      const tag = (e.target as HTMLElement).tagName;
      if ((e.key === 'Delete' || e.key === 'Backspace') && tag !== 'TEXTAREA' && tag !== 'INPUT') { e.preventDefault(); setItems(items.filter(i => i.id !== sel)); setSel(null); }
      if (e.key === 'Escape') setSel(null);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });

  const height = Math.max(0, ...items.map(i => i.y + 260 * i.scale));
  const meta = VIEWS.find(v => v.id === view)!;
  const selected = items.find(i => i.id === sel);

  return (
    <section className={`bc bc-${view}`}>
      <div className="board-header"><div><h1>Beyond the Books</h1><p>Everything I find and want to keep.</p></div></div>

      <div className="bc-bar">
        <div className="bc-tabs" role="tablist" aria-label="Views">
          {VIEWS.map(v => <button key={v.id} role="tab" aria-selected={view === v.id} className={view === v.id ? 'active' : ''} onClick={() => pickView(v.id)}>{v.label}<em>{store[v.id].length || ''}</em></button>)}
        </div>
      </div>

      <div className="bc-layout">
      <div className="bc-canvas" ref={canvas} style={{ '--h': `${height}px` } as React.CSSProperties} onPointerDown={e => { if (e.target === e.currentTarget) { setSel(null); setPanel('select'); } }}>
        {!items.length && <p className="bc-empty"><b>{meta.label}</b>{meta.hint}<span>Add a note, a line of text or a sticker, then drag it anywhere.</span></p>}
        {items.map(it => {
          const on = sel === it.id;
          const lines = it.text.split('\n');
          return (
            <div key={it.id} className={`bc-item bc-${it.type}${on ? ' sel' : ''}${it.done ? ' done' : ''}`} style={{ left: `${it.x}%`, top: it.y, zIndex: on ? 20 : 1 }}
              onPointerDown={e => grab(e, it)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
              <div className="bc-body" style={{ transform: `rotate(${it.rot}deg) scale(${it.scale})` }}>
                {it.type === 'sticker' && it.sticker && <Sticker name={it.sticker} size={84} />}
                {it.type === 'note' && (
                  <div className="bc-paper" style={{ background: NOTE_COLOURS[it.colour % NOTE_COLOURS.length] }}>
                    <i className="bc-tape" aria-hidden="true" />
                    <textarea value={it.text} placeholder="Write something…" aria-label="Note" rows={Math.max(3, lines.length)}
                      onChange={e => patch(it.id, i => ({ ...i, text: e.target.value }))} />
                    {it.done && <span className="bc-stamp">DONE</span>}
                  </div>
                )}
                {it.type === 'text' && (
                  <textarea className="bc-line" value={it.text} placeholder="Type here…" aria-label="Text" rows={lines.length}
                    cols={Math.max(9, ...lines.map(l => l.length + 1))} style={{ color: TEXT_COLOURS[it.colour % TEXT_COLOURS.length], textDecoration: it.done ? 'line-through' : 'none' }}
                    onChange={e => patch(it.id, i => ({ ...i, text: e.target.value }))} />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="bc-dock">
        <nav className="bc-rail" aria-label="Canvas tools">
          <button type="button" aria-label="Select" title="Select" className={panel === 'select' ? 'active' : ''} onClick={() => setPanel('select')}><MousePointer2 size={18} /></button>
          <button type="button" aria-label="Add a note" title="Note" className={panel === 'note' ? 'active' : ''} onClick={() => { setPanel('note'); add({ type: 'note' }); }}><StickyNote size={18} /></button>
          <button type="button" aria-label="Add text" title="Text" className={panel === 'text' ? 'active' : ''} onClick={() => { setPanel('text'); add({ type: 'text' }); }}><Type size={18} /></button>
          <button type="button" aria-label="Stickers" title="Stickers" aria-expanded={panel === 'stickers'} className={panel === 'stickers' ? 'active' : ''} onClick={() => setPanel(p => (p === 'stickers' ? 'select' : 'stickers'))}><Smile size={18} /></button>
          {selected && <>
            <i className="bc-rail-sep" aria-hidden="true" />
            <button type="button" aria-label="Rotate left" title="Rotate left" onClick={() => patch(selected.id, i => ({ ...i, rot: i.rot - 6 }))}><RotateCcw size={18} /></button>
            <button type="button" aria-label="Rotate right" title="Rotate right" onClick={() => patch(selected.id, i => ({ ...i, rot: i.rot + 6 }))}><RotateCw size={18} /></button>
            <button type="button" aria-label="Smaller" title="Smaller" onClick={() => patch(selected.id, i => ({ ...i, scale: clamp(i.scale - 0.15, 0.5, 2.4) }))}><Minus size={18} /></button>
            <button type="button" aria-label="Bigger" title="Bigger" onClick={() => patch(selected.id, i => ({ ...i, scale: clamp(i.scale + 0.15, 0.5, 2.4) }))}><Plus size={18} /></button>
            {selected.type !== 'sticker' && <button type="button" aria-label="Change colour" title="Colour" onClick={() => patch(selected.id, i => ({ ...i, colour: (i.colour + 1) % (selected.type === 'note' ? NOTE_COLOURS.length : TEXT_COLOURS.length) }))}><Palette size={18} /></button>}
            {view === 'bucket' && selected.type !== 'sticker' && <button type="button" aria-label={selected.done ? 'Mark not done' : 'Mark done'} title={selected.done ? 'Not done' : 'Mark done'} className={selected.done ? 'active' : ''} onClick={() => patch(selected.id, i => ({ ...i, done: !i.done }))}><Check size={18} /></button>}
            <button type="button" aria-label="Delete" title="Delete" className="bc-rail-del" onClick={() => { setItems(items.filter(i => i.id !== selected.id)); setSel(null); }}><Trash2 size={18} /></button>
          </>}
        </nav>
        <div className={'bc-panel' + (panel === 'stickers' ? ' open' : '')} aria-live="polite">
          <span className="bc-panel-k">{panel === 'stickers' ? 'STICKERS' : panel === 'note' ? 'NOTE' : panel === 'text' ? 'TEXT' : 'SELECT'}</span>
          {panel === 'stickers' ? <>
            <b>Pick a sticker</b>
            <div className="bc-stickers" role="group" aria-label="Pick a sticker">
              {STICKERS.map(st => <button key={st} type="button" aria-label={st} onClick={() => add({ type: 'sticker', sticker: st })}><Sticker name={st} size={38} /></button>)}
            </div>
          </> : panel === 'note' ? <><b>A note was added</b><p>Type on it, and drag it by its tape. Use the tools below the divider to rotate, resize or recolour it.</p></>
            : panel === 'text' ? <><b>A line of text was added</b><p>Type straight onto the canvas. Drag it anywhere and change its colour from the rail.</p></>
            : selected ? <><b>Editing {selected.type === 'sticker' ? 'a sticker' : selected.type === 'note' ? 'a note' : 'text'}</b><p>Use the tools under the divider to rotate, resize, recolour{view === 'bucket' ? ', tick off' : ''} or delete it.</p></>
            : <><b>Choose an element on your canvas</b><p>Tap an item to move or edit it, or add a note, text or sticker from the rail.</p></>}
        </div>
      </div>
      </div>
    </section>
  );
}
