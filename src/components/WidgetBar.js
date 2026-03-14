import React, { useRef, useEffect } from 'react';
import './WidgetBar.css';

const S = 3; // pixel scale for mini canvas

// tiny tomato sprite
const TOMATO = [
  [null,'#16A34A',null],
  ['#DC2626','#EF4444','#DC2626'],
  ['#EF4444','#FCA5A5','#EF4444'],
  ['#EF4444','#EF4444','#EF4444'],
  [null,'#DC2626',null],
];

function drawMini(ctx, secs, total, running) {
  const W = 300, H = 72;
  ctx.clearRect(0, 0, W, H);

  // background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);

  // border
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, W - 3, H - 3);

  // title bar stripe
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 0, W, 20);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '7px "Press Start 2P"';
  ctx.fillText('GARDEN.EXE', 10, 13);

  // tomato sprite
  for (let r = 0; r < TOMATO.length; r++) {
    for (let c = 0; c < TOMATO[r].length; c++) {
      if (TOMATO[r][c]) {
        ctx.fillStyle = TOMATO[r][c];
        ctx.fillRect((10 + c) * S, (7 + r) * S, S, S);
      }
    }
  }

  // time display
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const timeStr = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 22px "Press Start 2P"';
  ctx.fillText(timeStr, 64, 54);

  // progress bar
  const pct = total > 0 ? secs / total : 1;
  const barX = 64, barY = 58, barW = 170, barH = 6;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(barX, barY, Math.floor(barW * pct), barH);
  // notches
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (let i = 1; i < 10; i++) {
    ctx.fillRect(barX + Math.floor(barW * i / 10), barY, 2, barH);
  }

  // running dot
  if (running) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(248, 38, 6, 6);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(249, 39, 4, 4);
  } else {
    ctx.fillStyle = '#334155';
    ctx.fillRect(248, 38, 6, 6);
  }

  // expand button hint
  ctx.fillStyle = '#334155';
  ctx.font = '5px "Press Start 2P"';
  ctx.fillText('CLICK TO EXPAND', 64, 71);
}

export default function WidgetBar({ secs, total, running, onExpand }) {
  const canvasRef = useRef(null);
  const dragRef   = useRef({ dragging: false, startX: 0, startY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawMini(ctx, secs, total, running);
  }, [secs, total, running]);

  /* drag-to-move */
  const onMouseDown = (e) => {
    if (e.button !== 0) return;
    dragRef.current = { dragging: true, startX: e.screenX, startY: e.screenY };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };
  const onMouseMove = (e) => {
    const d = dragRef.current;
    if (!d.dragging) return;
    const dx = e.screenX - d.startX;
    const dy = e.screenY - d.startY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      window.electronAPI?.moveWindow(dx, dy);
      d.startX = e.screenX;
      d.startY = e.screenY;
    }
  };
  const onMouseUp = () => {
    dragRef.current.dragging = false;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="widget-wrap" onMouseDown={onMouseDown} onDoubleClick={onExpand}>
      <canvas
        ref={canvasRef}
        width={300}
        height={72}
        style={{ imageRendering: 'pixelated', display: 'block', cursor: 'move' }}
      />
      <button className="widget-expand-btn" onClick={onExpand} title="Expand">▲</button>
    </div>
  );
}
