import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GradientBackground } from '../components/ui/Aceternity';
import { Header } from '../components/layout/Header';
import { RoomBar } from '../components/ui/RoomBar';
import { useCollaborativeRoom } from '../hooks/useCollaborativeRoom';
import type { WhiteboardDrawEvent } from '../hooks/useCollaborativeRoom';
import {
  IconPencil, IconEraser, IconMinus, IconSquare,
  IconCircle, IconArrowRight, IconLetterT, IconTrash,
  IconDownload, IconArrowBackUp, IconArrowForwardUp,
  IconBrush, IconChevronDown,
} from '@tabler/icons-react';

type Tool = 'pen' | 'eraser' | 'line' | 'rect' | 'circle' | 'arrow' | 'text';
interface Point { x: number; y: number; }

const COLORS = [
  '#ffffff', '#94a3b8', '#f87171', '#fb923c',
  '#fbbf24', '#4ade80', '#60a5fa', '#a78bfa',
  '#f472b6', '#000000',
];
const MAX_HISTORY = 50;

// ── Draw helpers (pure, work on any ctx) ─────────────────────────────────────
function applySetup(ctx: CanvasRenderingContext2D, color: string, width: number, erase = false) {
  ctx.strokeStyle = erase ? 'rgba(0,0,0,1)' : color;
  ctx.lineWidth = erase ? width * 4 : width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
}

function drawShapeOnCtx(ctx: CanvasRenderingContext2D, shape: string, sx: number, sy: number, ex: number, ey: number, color: string, width: number) {
  applySetup(ctx, color, width);
  ctx.beginPath();
  if (shape === 'line') {
    ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
  } else if (shape === 'rect') {
    ctx.rect(sx, sy, ex - sx, ey - sy);
  } else if (shape === 'circle') {
    const rx = (ex - sx) / 2, ry = (ey - sy) / 2;
    ctx.ellipse(sx + rx, sy + ry, Math.abs(rx), Math.abs(ry), 0, 0, 2 * Math.PI);
  } else if (shape === 'arrow') {
    ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
    const angle = Math.atan2(ey - sy, ex - sx);
    const len = 16;
    ctx.moveTo(ex - len * Math.cos(angle - 0.4), ey - len * Math.sin(angle - 0.4));
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex - len * Math.cos(angle + 0.4), ey - len * Math.sin(angle + 0.4));
  }
  ctx.stroke();
}

function replayEvent(ctx: CanvasRenderingContext2D, event: WhiteboardDrawEvent) {
  if (event.type === 'shape') {
    drawShapeOnCtx(ctx, event.shape, event.startX, event.startY, event.endX, event.endY, event.color, event.width);
  } else if (event.type === 'pen-stroke') {
    if (event.points.length < 2) return;
    applySetup(ctx, event.color, event.width);
    ctx.beginPath();
    ctx.moveTo(event.points[0].x, event.points[0].y);
    event.points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.stroke();
  } else if (event.type === 'text') {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = event.color;
    ctx.font = `${event.fontSize}px Inter, sans-serif`;
    ctx.fillText(event.text, event.x, event.y);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
export default function Whiteboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#ffffff');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [textPos, setTextPos] = useState<Point | null>(null);
  const [remoteCursors, setRemoteCursors] = useState<{ id: string; x: number; y: number }[]>([]);

  const penPoints = useRef<Point[]>([]);

  const collab = useCollaborativeRoom('whiteboard');

  const getCtx = () => canvasRef.current?.getContext('2d');
  const getOCtx = () => overlayRef.current?.getContext('2d');

  // Resize canvas
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current; const overlay = overlayRef.current;
      if (!canvas || !overlay) return;
      const parent = canvas.parentElement!;
      const ctx = canvas.getContext('2d')!;
      const saved = ctx.getImageData(0, 0, canvas.width, canvas.height);
      canvas.width = parent.clientWidth; canvas.height = parent.clientHeight;
      overlay.width = canvas.width; overlay.height = canvas.height;
      ctx.putImageData(saved, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory(prev => {
      const sliced = prev.slice(0, historyIndex + 1);
      const next = [...sliced, snap].slice(-MAX_HISTORY);
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [historyIndex]);

  const undo = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    if (historyIndex <= 0) { ctx.clearRect(0, 0, canvas.width, canvas.height); setHistoryIndex(-1); return; }
    const idx = historyIndex - 1;
    if (history[idx]) { ctx.putImageData(history[idx], 0, 0); setHistoryIndex(idx); }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    const idx = historyIndex + 1;
    if (idx >= history.length || !history[idx]) return;
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.getContext('2d')!.putImageData(history[idx], 0, 0);
    setHistoryIndex(idx);
  }, [history, historyIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.ctrlKey && (e.key === 'y')) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [undo, redo]);

  // ── Collaborative: receive remote draw events ───────────────────────────────
  useEffect(() => {
    collab.onDraw((event) => {
      const ctx = getCtx(); if (!ctx) return;
      replayEvent(ctx, event);
      saveToHistory();
    });
    collab.onClear(() => {
      const canvas = canvasRef.current; if (!canvas) return;
      canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
      setHistory([]); setHistoryIndex(-1);
    });
    collab.onInit(({ drawHistory }) => {
      const canvas = canvasRef.current; if (!canvas || !drawHistory.length) return;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawHistory.forEach(e => replayEvent(ctx, e));
      saveToHistory();
    });
    collab.onCursorsUpdate(setRemoteCursors);
  }, [collab, saveToHistory]);

  const getPos = (e: React.MouseEvent): Point => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onMouseDown = (e: React.MouseEvent) => {
    const p = getPos(e);
    if (tool === 'text') { setTextPos(p); setTextInput(''); return; }
    setIsDrawing(true); setStartPoint(p); penPoints.current = [p];
    const ctx = getCtx()!;
    applySetup(ctx, color, strokeWidth, tool === 'eraser');
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    const p = getPos(e);
    collab.emitCursor(p.x, p.y); // broadcast cursor position

    if (!isDrawing || !startPoint) return;
    if (tool === 'pen' || tool === 'eraser') {
      const ctx = getCtx()!;
      applySetup(ctx, color, strokeWidth, tool === 'eraser');
      ctx.lineTo(p.x, p.y); ctx.stroke();
      penPoints.current.push(p);
    } else {
      // Shape preview on overlay
      const octx = getOCtx()!;
      octx.clearRect(0, 0, overlayRef.current!.width, overlayRef.current!.height);
      drawShapeOnCtx(octx, tool, startPoint.x, startPoint.y, p.x, p.y, color, strokeWidth);
    }
  };

  const onMouseUp = (e: React.MouseEvent) => {
    if (!isDrawing || !startPoint) return;
    const p = getPos(e);

    if (tool === 'pen') {
      // Commit stroke locally + broadcast
      const event: WhiteboardDrawEvent = {
        type: 'pen-stroke', points: penPoints.current, color, width: strokeWidth,
      };
      collab.emitDraw(event);
    } else if (tool === 'eraser') {
      // Eraser currently local only (could be extended similarly)
    } else {
      // Shape: commit to main canvas + broadcast
      const ctx = getCtx()!;
      drawShapeOnCtx(ctx, tool, startPoint.x, startPoint.y, p.x, p.y, color, strokeWidth);
      getOCtx()!.clearRect(0, 0, overlayRef.current!.width, overlayRef.current!.height);
      const event: WhiteboardDrawEvent = {
        type: 'shape', shape: tool as 'line' | 'rect' | 'circle' | 'arrow',
        startX: startPoint.x, startY: startPoint.y, endX: p.x, endY: p.y,
        color, width: strokeWidth,
      };
      collab.emitDraw(event);
    }

    setIsDrawing(false); setStartPoint(null);
    saveToHistory();
  };

  const commitText = useCallback(() => {
    if (!textPos || !textInput.trim()) { setTextPos(null); setTextInput(''); return; }
    const ctx = getCtx()!;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = color;
    const fontSize = strokeWidth * 5 + 10;
    ctx.font = `${fontSize}px Inter, sans-serif`;
    // Draw at y = textPos.y (baseline), which matches the input positioned at top: textPos.y - 20
    ctx.fillText(textInput, textPos.x, textPos.y);
    const event: WhiteboardDrawEvent = {
      type: 'text', x: textPos.x, y: textPos.y, text: textInput, color, fontSize,
    };
    collab.emitDraw(event);
    setTextPos(null); setTextInput('');
    saveToHistory();
  }, [textPos, textInput, color, strokeWidth, collab, saveToHistory]);

  const clearCanvas = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
    setHistory([]); setHistoryIndex(-1);
    collab.emitClear();
  };

  const exportPNG = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    const temp = document.createElement('canvas');
    temp.width = canvas.width; temp.height = canvas.height;
    const tCtx = temp.getContext('2d')!;
    tCtx.fillStyle = '#0a0a18'; tCtx.fillRect(0, 0, temp.width, temp.height);
    tCtx.drawImage(canvas, 0, 0);
    const a = document.createElement('a');
    a.download = `whiteboard-${Date.now()}.png`; a.href = temp.toDataURL('image/png'); a.click();
  };

  const tools: { id: Tool; icon: React.ReactNode; label: string }[] = [
    { id: 'pen', icon: <IconPencil size={18} />, label: 'Pen' },
    { id: 'eraser', icon: <IconEraser size={18} />, label: 'Eraser' },
    { id: 'line', icon: <IconMinus size={18} />, label: 'Line' },
    { id: 'rect', icon: <IconSquare size={18} />, label: 'Rect' },
    { id: 'circle', icon: <IconCircle size={18} />, label: 'Circle' },
    { id: 'arrow', icon: <IconArrowRight size={18} />, label: 'Arrow' },
    { id: 'text', icon: <IconLetterT size={18} />, label: 'Text' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <GradientBackground />
      <Header />
      <main className="flex-1 flex flex-col p-4 gap-3 max-w-full">

        {/* Collaboration Room Bar */}
        <RoomBar
          roomId={collab.roomId} userCount={collab.userCount} connected={collab.connected}
          pendingInput={collab.pendingInput} setPendingInput={collab.setPendingInput}
          joinError={collab.joinError} onCreateRoom={collab.createRoom} onJoinRoom={collab.joinExistingRoom}
        />

        {/* Toolbar */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-2 px-4 py-3 rounded-2xl border border-border bg-surface/70 backdrop-blur-md">

          <div className="flex items-center gap-1 border-r border-border pr-3">
            {tools.map(t => (
              <button key={t.id} onClick={() => { setTool(t.id); setTextPos(null); }} title={t.label}
                className={`p-2 rounded-xl transition-all duration-150 ${tool === t.id
                  ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                  : 'text-muted hover:bg-white/5 hover:text-[var(--text)]'}`}>
                {t.icon}
              </button>
            ))}
          </div>

          <div className="relative border-r border-border pr-3">
            <button onClick={() => setShowColorPicker(p => !p)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border hover:border-brand-500/40 transition-all">
              <div className="w-4 h-4 rounded-full border border-white/20" style={{ background: color }} />
              <IconChevronDown size={12} className="text-muted" />
            </button>
            <AnimatePresence>
              {showColorPicker && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                  className="absolute top-full left-0 mt-2 z-50 p-3 rounded-xl border border-border bg-surface shadow-card-dark">
                  <div className="grid grid-cols-5 gap-2 mb-3">
                    {COLORS.map(c => (
                      <button key={c} onClick={() => { setColor(c); setShowColorPicker(false); }}
                        className={`w-7 h-7 rounded-full border-2 transition-all ${color === c ? 'border-brand-400 scale-110' : 'border-white/10 hover:scale-105'}`}
                        style={{ background: c }} />
                    ))}
                  </div>
                  <input type="color" value={color} onChange={e => setColor(e.target.value)}
                    className="w-full h-8 rounded cursor-pointer border border-border bg-transparent" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 border-r border-border pr-3">
            <IconBrush size={15} className="text-muted" />
            <input type="range" min={1} max={20} value={strokeWidth} onChange={e => setStrokeWidth(Number(e.target.value))}
              className="w-20 accent-brand-500" />
            <span className="text-xs text-muted w-5">{strokeWidth}</span>
          </div>

          <div className="flex items-center gap-1 border-r border-border pr-3">
            <button onClick={undo} disabled={historyIndex < 0} title="Undo (Ctrl+Z)"
              className="p-2 rounded-xl text-muted hover:text-[var(--text)] hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
              <IconArrowBackUp size={18} />
            </button>
            <button onClick={redo} disabled={historyIndex >= history.length - 1} title="Redo (Ctrl+Y)"
              className="p-2 rounded-xl text-muted hover:text-[var(--text)] hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
              <IconArrowForwardUp size={18} />
            </button>
          </div>

          <button onClick={clearCanvas}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-muted hover:text-rose-400 hover:bg-rose-500/10 transition-all">
            <IconTrash size={16} /> <span className="hidden sm:inline">Clear</span>
          </button>
          <button onClick={exportPNG}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-brand-400 border border-brand-500/30 hover:bg-brand-500/10 transition-all ml-auto">
            <IconDownload size={16} /> <span className="hidden sm:inline">Export PNG</span>
          </button>
          <div className="hidden sm:flex items-center gap-1 text-xs text-muted">
            <span>{historyIndex + 1}/{history.length}</span>
          </div>
        </motion.div>

        {/* Canvas Area */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="relative flex-1 rounded-2xl border border-border overflow-hidden"
          style={{ minHeight: '480px', cursor: tool === 'eraser' ? 'cell' : tool === 'text' ? 'text' : 'crosshair' }}>
          <div className="absolute inset-0 bg-[#0a0a18]" />
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(to right,rgba(255,255,255,1) 1px,transparent 1px)',
            backgroundSize: '40px 40px'
          }} />

          <canvas ref={canvasRef} className="absolute inset-0" style={{ touchAction: 'none' }}
            onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
            onMouseLeave={() => { if (isDrawing) { setIsDrawing(false); saveToHistory(); } }} />
          <canvas ref={overlayRef} className="absolute inset-0 pointer-events-none" />

          {/* Remote cursors */}
          {remoteCursors.map(c => (
            <div key={c.id} className="absolute pointer-events-none z-20 flex flex-col items-start" style={{ left: c.x, top: c.y, transform: 'translate(-2px, -2px)' }}>
              <div className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-white shadow-lg" />
              <div className="text-[10px] bg-emerald-500 text-white rounded px-1 py-0.5 mt-0.5 font-medium shadow-lg whitespace-nowrap">
                {c.id.slice(0, 4)}
              </div>
            </div>
          ))}

          {/* Text input overlay — positioned so canvas baseline (textPos.y) aligns with the visible text */}
          {textPos && (
            <div className="absolute" style={{ left: textPos.x, top: textPos.y - (strokeWidth * 5 + 10) - 4 }}>
              <input
                autoFocus
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') { e.preventDefault(); commitText(); }
                  if (e.key === 'Escape') { setTextPos(null); setTextInput(''); }
                }}
                className="bg-transparent outline-none border-b border-dashed border-brand-400"
                style={{
                  fontSize: strokeWidth * 5 + 10,
                  color,
                  caretColor: color,
                  minWidth: '120px',
                  width: `${Math.max(120, textInput.length * (strokeWidth * 3 + 6))}px`,
                }}
                placeholder="Type & press Enter"
              />
            </div>
          )}

          {history.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-muted text-sm opacity-40 select-none">
                {collab.roomId ? '🎨 Collaborative canvas — share your Room ID to draw together!' : 'Select a tool and start drawing, or create a room to collaborate.'}
              </p>
            </div>
          )}
        </motion.div>

        <div className="flex flex-wrap gap-3 text-xs text-muted">
          {[['Ctrl+Z', 'Undo'], ['Ctrl+Y', 'Redo'], ['Enter', 'Commit text']].map(([k, v]) => (
            <span key={k} className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-border font-mono">{k}</kbd>
              {v}
            </span>
          ))}
        </div>
      </main>
    </div>
  );
}
