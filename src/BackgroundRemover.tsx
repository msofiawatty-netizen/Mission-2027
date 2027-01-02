import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Download, RotateCcw, Scissors, Upload, Eraser, Undo2, Paintbrush } from 'lucide-react';
import './BackgroundRemover.css';

type BackgroundRemovalModule = { default?: (image: File, options?: Record<string, unknown>) => Promise<Blob>; removeBackground?: (image: File, options?: Record<string, unknown>) => Promise<Blob> };
type Mode = 'erase' | 'restore';

export default function BackgroundRemover({ onApply, compact = false }: { onApply?: (file: File) => void; compact?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalRef = useRef<HTMLImageElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const previousRef = useRef<ImageData[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [resultReady, setResultReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<Mode>('erase');
  const [brushSize, setBrushSize] = useState(32);
  const [undoCount, setUndoCount] = useState(0);
  const [edited, setEdited] = useState(false);

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = Array.from(event.clipboardData?.items ?? []);
      const imageItem = items.find(item => item.kind === 'file' && item.type.startsWith('image/'));
      const pastedFile = imageItem?.getAsFile();
      if (pastedFile) {
        event.preventDefault();
        const namedFile = pastedFile.name ? pastedFile : new File([pastedFile], 'pasted-image.png', { type: pastedFile.type || 'image/png' });
        chooseFile(namedFile);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  useEffect(() => () => { if (sourceUrl) URL.revokeObjectURL(sourceUrl); }, [sourceUrl]);

  const chooseFile = (next?: File) => {
    if (!next) return;
    if (!next.type.startsWith('image/')) { setError('Choose an image file to get started.'); return; }
    if (next.size > 20 * 1024 * 1024) { setError('Choose an image smaller than 20 MB.'); return; }
    setFile(next); setSourceUrl(URL.createObjectURL(next)); setResultReady(false);
    setError(''); setStatus(''); setEdited(false); previousRef.current = []; setUndoCount(0);
  };

  const remove = async () => {
    if (!file || busy) return;
    setBusy(true); setError('');
    try {
      setStatus('Loading the background-removal model…');
      const moduleUrl = 'https://esm.sh/@imgly/background-removal@1.7.0?bundle';
      const module = await import(/* @vite-ignore */ moduleUrl) as BackgroundRemovalModule;
      const removeBackground = module.removeBackground ?? module.default;
      if (typeof removeBackground !== 'function') throw new Error('The background-removal engine did not load correctly. Please refresh and try again.');
      setStatus('Loading the AI model (first use can take a few minutes)…');
      const blob = await removeBackground(file, {
        device: 'cpu',
        model: 'isnet_fp16',
        publicPath: 'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/',
        debug: true,
        output: { format: 'image/png', type: 'foreground' },
        progress: (key: string, current: number, total: number) => {
          const percent = total > 0 ? Math.round(current / total * 100) : 0;
          setStatus(`Loading AI model: ${percent}%`);
        }
      });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        const original = new Image();
        original.onload = () => {
          originalRef.current = original;
          setResultReady(true);
          setStatus('Automatic removal complete. Refine the edges if needed.');
          previousRef.current = []; setUndoCount(0);
        };
        original.onerror = () => {
          setError('The cutout loaded, but the original image could not be prepared for Restore. Erase is still available.');
          setResultReady(true);
        };
        original.src = sourceUrl;
      };
      img.onerror = () => { URL.revokeObjectURL(url); setError('Could not open the cutout. Please try another image.'); setStatus(''); };
      img.src = url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The background could not be removed. Please try another image.');
      setStatus('');
    } finally { setBusy(false); }
  };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
  };
  const begin = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d'); const p = point(e);
    if (!canvas || !ctx || !p) return;
    previousRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (previousRef.current.length > 12) previousRef.current.shift();
    setUndoCount(previousRef.current.length); drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const scale = canvas.width / canvas.getBoundingClientRect().width;
    const width = brushSize * scale;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width;
    ctx.beginPath(); ctx.arc(p.x, p.y, width / 2, 0, Math.PI * 2);
    if (mode === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.fill(); }
    else if (originalRef.current) { ctx.clip(); ctx.drawImage(originalRef.current, 0, 0, canvas.width, canvas.height); }
    ctx.restore(); lastPointRef.current = p; setEdited(true);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d'); const p = point(e);
    if (!canvas || !ctx || !p) return;
    const scale = canvas.width / canvas.getBoundingClientRect().width;
    const width = brushSize * scale;
    const from = lastPointRef.current ?? p;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width;
    if (mode === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    } else if (originalRef.current) {
      // Build a real circular brush-area clip; clipping to a stroked line path
      // produces an empty region in Canvas 2D.
      const dx = p.x - from.x; const dy = p.y - from.y;
      const distance = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(distance / Math.max(2, width / 3)));
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        ctx.moveTo(from.x + dx * t + width / 2, from.y + dy * t);
        ctx.arc(from.x + dx * t, from.y + dy * t, width / 2, 0, Math.PI * 2);
      }
      ctx.clip();
      ctx.drawImage(originalRef.current, 0, 0, canvas.width, canvas.height);
    }
    ctx.restore(); lastPointRef.current = p;
  };
  const end = () => { drawingRef.current = false; lastPointRef.current = null; };
  const undo = () => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d'); const snapshot = previousRef.current.pop();
    if (!canvas || !ctx || !snapshot) return;
    ctx.putImageData(snapshot, 0, 0); setUndoCount(previousRef.current.length); setEdited(true);
  };
  const reset = () => {
    setFile(null); setSourceUrl(''); setResultReady(false); setStatus(''); setError(''); setEdited(false);
    originalRef.current = null; previousRef.current = []; setUndoCount(0);
    if (inputRef.current) inputRef.current.value = '';
  };
  const download = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = url; a.download = (file?.name.replace(/\.[^.]+$/, '') || 'mission-cutout') + '-no-background.png';
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const applyToEditor = () => {
    const canvas = canvasRef.current; if (!canvas || !onApply) return;
    canvas.toBlob(blob => { if (!blob) return; const name = (file?.name.replace(/\.[^.]+$/, '') || 'mission-cutout') + '-no-background.png'; onApply(new File([blob], name, { type: 'image/png' })); }, 'image/png');
  };

  return <main className={`bg-remover-page${compact ? ' bg-remover-compact' : ''}`}>
    <div className="bg-remover-heading"><div><p className="eyebrow">MISSION 2027 · CREATIVE TOOLS</p><h1>Background Remover</h1><p className="bg-remover-intro">Keep the subject. Lose the background.</p></div><span className="bg-remover-mark"><Scissors size={25}/></span></div>
    {!file ? <button className="bg-upload-zone" onClick={() => inputRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); chooseFile(e.dataTransfer.files[0]); }}>
      <span className="bg-upload-icon"><ImagePlus size={25}/></span><strong>Drop an image here</strong><span>or browse your device</span><small>PNG, JPG or WEBP · Up to 20 MB</small><span className="bg-upload-button"><Upload size={15}/> Choose image</span>
    </button> : <section className="bg-workspace">
      <div className="bg-preview-grid">
        <div className="bg-preview-panel"><div className="bg-preview-label">ORIGINAL</div><div className="bg-preview-image"><img src={sourceUrl} alt="Original upload"/></div></div>
        <div className="bg-preview-panel"><div className="bg-preview-label">CUTOUT · TRANSPARENT</div><div className="bg-preview-image bg-checker"><><canvas ref={canvasRef} className="bg-edit-canvas" style={{display:resultReady?'block':'none'}} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onPointerLeave={end}/>{!resultReady && <div className="bg-empty-result">{busy ? <div className="bg-spinner"/> : <Scissors size={30}/>}<span>{busy ? status : 'Your cutout will appear here'}</span></div>}</></div></div>
      </div>
      {status && <p className="bg-status" aria-live="polite">{status}</p>}{error && <p className="bg-error" role="alert">{error}</p>}
      {resultReady && <div className="bg-refine">
        <div className="bg-refine-heading"><strong>Refine your cutout</strong><span>Brush over the areas you want to change.</span></div>
        <div className="bg-brush-tools"><button className={mode === 'erase' ? 'selected' : ''} onClick={() => setMode('erase')}><Eraser size={15}/> Erase background</button><button className={mode === 'restore' ? 'selected' : ''} onClick={() => setMode('restore')}><Paintbrush size={15}/> Restore subject</button><button onClick={undo} disabled={!undoCount}><Undo2 size={15}/> Undo</button></div>
        <label className="bg-brush-size">Brush size <input type="range" min="6" max="100" value={brushSize} onChange={e => setBrushSize(Number(e.target.value))}/><span>{brushSize}px</span></label>
        <p className="bg-hint">{mode === 'erase' ? 'Paint over leftover background to make it transparent.' : 'Paint back parts of the original photo that were removed by mistake.'}</p>
      </div>}
      <div className="bg-actions"><button className="bg-secondary-button" onClick={reset} disabled={busy}><RotateCcw size={15}/> Start over</button>{resultReady ? <><button className="bg-secondary-button" onClick={download}><Download size={16}/> Download PNG</button>{onApply && <button className="bg-primary-button" onClick={applyToEditor}><ImagePlus size={16}/> Add to page</button>}</> : <button className="bg-primary-button" onClick={remove} disabled={busy}>{busy ? 'Working…' : 'Remove background'}</button>}</div>
    </section>}
    <input ref={inputRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e => chooseFile(e.target.files?.[0])}/>
    <p className="bg-privacy-note">Your image is processed in this browser. The first use downloads the removal model and may take a little while.</p>
  </main>;
}