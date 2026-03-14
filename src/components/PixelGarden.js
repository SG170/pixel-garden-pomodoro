import React, { useEffect, useRef } from 'react';

/* ─────────────────────────────────────────────────────────
   PixelGarden — drawn entirely on <canvas> with hard-pixel
   sprites. Every element is painted as coloured rect blocks
   so it looks like a real retro tile-map, not CSS div soup.
   ───────────────────────────────────────────────────────── */

const W = 620, H = 432;
const S = 4; // 1 "pixel" = 4 real pixels

function px(ctx, col, x, y, w, h) {
  ctx.fillStyle = col;
  ctx.fillRect(x * S, y * S, w * S, h * S);
}

function sprite(ctx, grid, ox, oy) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c]) {
        ctx.fillStyle = grid[r][c];
        ctx.fillRect((ox + c) * S, (oy + r) * S, S, S);
      }
    }
  }
}

/* ── Sprite sheets ── */
const BIG_TREE = [
  [null,null,null,null,'#1A6B1A','#228B22','#1A6B1A',null,null,null],
  [null,null,null,'#228B22','#2EA82E','#3CC83C','#2EA82E','#228B22',null,null],
  [null,null,'#1A6B1A','#2EA82E','#3CC83C','#4DE04D','#3CC83C','#2EA82E','#1A6B1A',null],
  [null,'#1A6B1A','#228B22','#3CC83C','#4DE04D','#4DE04D','#4DE04D','#3CC83C','#228B22','#1A6B1A'],
  [null,'#1A6B1A','#228B22','#2EA82E','#3CC83C','#4DE04D','#3CC83C','#2EA82E','#228B22','#1A6B1A'],
  [null,null,'#1A6B1A','#228B22','#2EA82E','#3CC83C','#2EA82E','#228B22','#1A6B1A',null],
  [null,null,null,null,null,'#6B3A1A',null,null,null,null],
  [null,null,null,null,null,'#8B4513',null,null,null,null],
  [null,null,null,null,null,'#8B4513',null,null,null,null],
];

const SMALL_TREE = [
  [null,null,'#228B22','#228B22','#228B22',null,null],
  [null,'#228B22','#2EA82E','#3CC83C','#2EA82E','#228B22',null],
  ['#1A6B1A','#228B22','#3CC83C','#4DE04D','#3CC83C','#228B22','#1A6B1A'],
  ['#1A6B1A','#228B22','#2EA82E','#3CC83C','#2EA82E','#228B22','#1A6B1A'],
  [null,'#1A6B1A','#228B22','#2EA82E','#228B22','#1A6B1A',null],
  [null,null,null,'#8B4513',null,null,null],
  [null,null,null,'#A0522D',null,null,null],
];

const MUSHROOM_R = [
  [null,'#CC0000','#CC0000','#CC0000',null],
  ['#CC0000','#FF2020','#FF2020','#FF2020','#CC0000'],
  ['#CC0000','#FF2020','#FFFFFF','#FF2020','#CC0000'],
  ['#CC0000','#FF2020','#FF2020','#FF2020','#CC0000'],
  [null,'#EFE8D0','#EFE8D0','#EFE8D0',null],
  [null,'#D4C090','#D4C090','#D4C090',null],
];

const MUSHROOM_W = [
  [null,'#888888','#AAAAAA','#888888',null],
  ['#AAAAAA','#DDDDDD','#FFFFFF','#DDDDDD','#AAAAAA'],
  ['#AAAAAA','#DDDDDD','#FFFFFF','#DDDDDD','#AAAAAA'],
  ['#AAAAAA','#CCCCCC','#DDDDDD','#CCCCCC','#AAAAAA'],
  [null,'#EFE8D0','#EFE8D0','#EFE8D0',null],
  [null,'#D4C090','#D4C090','#D4C090',null],
];

const FLOWER = (petCol, ctrCol) => [
  [null,petCol,null],
  [petCol,ctrCol,petCol],
  [null,petCol,null],
  [null,'#16A34A',null],
  [null,'#16A34A',null],
  [null,'#16A34A',null],
];

const BIRD = (wing) => wing ? [
  ['#1A1A2E','#1A1A2E',null,null],
  [null,null,'#1A1A2E','#1A1A2E'],
] : [
  [null,'#1A1A2E','#1A1A2E',null],
  ['#1A1A2E',null,null,'#1A1A2E'],
];

const BUTTERFLY = (open) => open ? [
  ['#E879F9',null,null,'#E879F9'],
  ['#E879F9','#A21CAF',null,'#A21CAF'],
  ['#E879F9','#E879F9','#E879F9','#E879F9'],
  [null,'#A21CAF','#A21CAF',null],
] : [
  [null,'#E879F9','#E879F9',null],
  ['#E879F9','#A21CAF','#A21CAF','#E879F9'],
  ['#E879F9','#E879F9','#E879F9','#E879F9'],
  [null,'#A21CAF','#A21CAF',null],
];

/* ── Drawing helpers ── */
function drawCloud(ctx, x, y, w, h) {
  px(ctx,'#C8ECFF', x,       y+h-2, w,   2);
  px(ctx,'#C8ECFF', x+2,     y+h-4, w-4, 2);
  px(ctx,'#D8F4FF', x+1,     y+h-5, Math.floor(w*0.4), 3);
  px(ctx,'#C8ECFF', x+Math.floor(w*0.5), y+h-5, Math.floor(w*0.4), 3);
  px(ctx,'#C8ECFF', x+Math.floor(w*0.25),y+h-7, Math.floor(w*0.5), 2);
  px(ctx,'#E8F9FF', x+2,     y+h-4, 3,   1); // shine
}

function drawFence(ctx, x1, x2, y) {
  const CW = W/S;
  // rails
  px(ctx,'#FEF3C7', x1, y,   x2-x1, 1);
  px(ctx,'#D97706', x1, y+1, x2-x1, 1);
  px(ctx,'#FEF3C7', x1, y+3, x2-x1, 1);
  px(ctx,'#D97706', x1, y+4, x2-x1, 1);
  // posts
  for (let fx = x1; fx < x2; fx += 9) {
    px(ctx,'#A0522D', fx,   y-4, 1, 9);
    px(ctx,'#FEF3C7', fx+1, y-4, 1, 9);
    px(ctx,'#D97706', fx+2, y-4, 1, 9);
    px(ctx,'#FEF3C7', fx+1, y-5, 1, 1); // pointed tip
  }
}

function drawPond(ctx, x, y) {
  px(ctx,'#1D4ED8', x,   y,   22, 6);
  px(ctx,'#2563EB', x,   y,   22, 4);
  px(ctx,'#3B82F6', x+1, y+1, 7,  1);
  px(ctx,'#93C5FD', x+1, y+1, 3,  1);
  // lily pads
  px(ctx,'#16A34A', x+3, y,   4, 1);
  px(ctx,'#16A34A', x+15,y,   4, 1);
  px(ctx,'#4ADE80', x+4, y,   2, 1);
}

function drawPlanter(ctx, x, y) {
  px(ctx,'#431407', x,   y,   14, 1);
  px(ctx,'#6B3A1A', x,   y+1, 14, 3);
  px(ctx,'#8B4513', x+1, y+1, 12, 2);
  px(ctx,'#A0522D', x+1, y+1, 4,  1);
  px(ctx,'#431407', x,   y+4, 14, 1);
}

export default function PixelGarden({ phase }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const st = useRef({
    cx1: 5, cx2: 70, cx3: 130,
    bx: -15, by: 10, bwing: false, bframe: 0,
    bt1x: 25, bt1y: 22, bt2x: 85, bt2y: 18, btOpen: true, btframe: 0,
    fSway: 0, fFrame: 0,
    starA: [1,0.3,0.7,0.5], starF: 0,
    sunR: 0, sunF: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    let frame = 0;

    const draw = () => {
      const s = st.current;
      const CW = W / S;   // = 155
      const CH = H / S;   // = 108

      /* SKY */
      px(ctx,'#5BA3D9', 0, 0,  CW, 28);
      px(ctx,'#78BBE0', 0, 28, CW, 20);
      px(ctx,'#9ED0E8', 0, 48, CW, 12);
      px(ctx,'#BDE0F0', 0, 60, CW, 5);

      /* SUN */
      const sr = s.sunR;
      px(ctx,'#FDE68A', 140, 5, 10, 10);
      px(ctx,'#FEF9C3', 141, 6, 8,  8);
      px(ctx,'#FFFFFF',  142, 7, 3,  2);
      // rays
      px(ctx,'#FDE68A', 144, 2+(sr?1:0), 2, 3);
      px(ctx,'#FDE68A', 144,13-(sr?1:0), 2, 3);
      px(ctx,'#FDE68A', 136+(sr?-1:0), 9, 3, 2);
      px(ctx,'#FDE68A', 151+(sr?1:0),  9, 3, 2);
      // diag rays
      px(ctx,'#FDE68A', 138+(sr?-1:0), 4+(sr?-1:0), 2, 2);
      px(ctx,'#FDE68A', 148+(sr?1:0),  4+(sr?-1:0), 2, 2);

      /* CLOUDS */
      drawCloud(ctx, Math.floor(s.cx1) % (CW+32) - 5, 4, 28, 8);
      drawCloud(ctx, Math.floor(s.cx2) % (CW+32) - 5, 8, 22, 6);
      drawCloud(ctx, Math.floor(s.cx3) % (CW+32) - 5, 2, 36, 9);

      /* BACK HILLS */
      // left mound
      px(ctx,'#86EFAC', 0, 52, 42, 12);
      px(ctx,'#A7F3D0', 2, 50, 38,  2);
      px(ctx,'#A7F3D0', 6, 49, 30,  1);
      // right mound
      px(ctx,'#86EFAC', CW-44, 50, 44, 14);
      px(ctx,'#A7F3D0', CW-42, 48, 40,  2);
      px(ctx,'#A7F3D0', CW-38, 47, 32,  1);
      // mid dip fill
      px(ctx,'#9ED0E8', 40, 60, CW-80, 5);

      /* TREES */
      sprite(ctx, BIG_TREE,   3,  48);
      sprite(ctx, BIG_TREE,   CW-16, 46);
      sprite(ctx, SMALL_TREE, 25, 54);
      sprite(ctx, SMALL_TREE, CW-38, 52);
      sprite(ctx, SMALL_TREE, 50, 56);
      sprite(ctx, SMALL_TREE, CW-58, 55);

      /* GROUND */
      px(ctx,'#14532D', 0, 74, CW, CH-74);
      px(ctx,'#16A34A', 0, 72, CW, 4);
      px(ctx,'#4ADE80', 0, 72, CW, 2);
      px(ctx,'#86EFAC', 0, 72, CW, 1);
      px(ctx,'#166534', 0, 77, CW, 4);

      /* FENCE */
      drawFence(ctx, 0, CW, 67);

      /* SOIL PATCHES */
      px(ctx,'#4A2E10', 28, 73, 20, 1);
      px(ctx,'#7A4F28', 28, 74, 20, 3);
      px(ctx,'#8B5E35', 30, 75, 16, 1);
      px(ctx,'#4A2E10', CW-42, 73, 18, 1);
      px(ctx,'#7A4F28', CW-42, 74, 18, 3);

      /* PLANTERS */
      drawPlanter(ctx, 8,  80);
      drawPlanter(ctx, 52, 80);
      drawPlanter(ctx, CW-26, 80);
      drawPlanter(ctx, CW-58, 80);

      /* COLOURED PIXEL STAKES */
      const stakePositions = [4,14,24,36,48,66,82,98,114,128,138,148];
      const stakeColors = ['#F472B6','#FBBF24','#EF4444','#A78BFA','#34D399','#F472B6','#FBBF24','#EF4444','#A78BFA','#34D399','#F472B6','#FBBF24'];
      stakePositions.forEach((dx, i) => {
        px(ctx,'#15803D', dx+1, 73, 1, 8);
        px(ctx, stakeColors[i], dx, 79, 3, 3);
        px(ctx,'#000000', dx+2, 79, 1, 1); // shadow pixel
      });

      /* FLOWERS */
      const sw = s.fSway;
      const flowerDefs = [
        [2,  67, '#F472B6','#FFD700'],
        [12, 68, '#FFD700','#FF8C00'],
        [22, 67, '#EF4444','#FFD700'],
        [CW-18, 67, '#F472B6','#FFD700'],
        [CW-10, 68, '#FFD700','#FF8C00'],
        [CW-4,  67, '#EF4444','#FFD700'],
        [CW/2-16, 68,'#A78BFA','#FFD700'],
        [CW/2+9,  67,'#34D399','#FFD700'],
        [CW/2-2,  68,'#F472B6','#FFD700'],
      ];
      flowerDefs.forEach(([fx,fy,p,c], i) => {
        const off = (i%2===0 && sw>0.5) || (i%2===1 && sw<-0.5) ? -1 : 0;
        sprite(ctx, FLOWER(p,c), Math.floor(fx), fy+off);
      });

      /* MUSHROOMS */
      sprite(ctx, MUSHROOM_R, Math.floor(CW/2)-4, 75);
      sprite(ctx, MUSHROOM_W, Math.floor(CW/2)+4, 75);

      /* POND */
      drawPond(ctx, Math.floor(CW/2)-11, CH-16);

      /* SMALL DECORATIVE SQUARES */
      [
        [7,  82,'#FBBF24'],[19,83,'#F472B6'],[60,82,'#A78BFA'],
        [96, 83,'#34D399'],[118,82,'#FBBF24'],[136,83,'#F472B6'],
      ].forEach(([gx,gy,gc]) => {
        px(ctx,'#000',gx,gy,3,3);
        px(ctx,gc,gx,gy,2,2);
      });

      /* BIRD */
      sprite(ctx, BIRD(s.bwing), Math.floor(s.bx), Math.floor(s.by));

      /* BUTTERFLIES */
      if (phase === 'running') {
        sprite(ctx, BUTTERFLY(s.btOpen),  Math.floor(s.bt1x), Math.floor(s.bt1y));
        sprite(ctx, BUTTERFLY(!s.btOpen), Math.floor(s.bt2x), Math.floor(s.bt2y));
      }

      /* DONE SPARKLES */
      if (phase === 'done') {
        const sa = s.starA;
        [[18,6],[42,3],[75,8],[110,4]].forEach(([sx,sy],i)=>{
          ctx.globalAlpha = sa[i];
          px(ctx,'#FEF08A',sx,sy,1,3);
          px(ctx,'#FEF08A',sx-1,sy+1,3,1);
          px(ctx,'#FFFFFF',sx,sy+1,1,1);
          ctx.globalAlpha=1;
        });
        [[22,64,'#F472B6'],[55,60,'#A78BFA'],[90,66,'#34D399'],[125,61,'#FEF08A']].forEach(([sx,sy,sc],i)=>{
          ctx.globalAlpha = sa[i];
          px(ctx,sc,sx,sy,2,2);
          ctx.globalAlpha=1;
        });
      }

      /* ── UPDATE ANIMATION STATE ── */
      frame++;
      s.cx1 = (s.cx1 + 0.09) % (CW + 36);
      s.cx2 = (s.cx2 + 0.06) % (CW + 36);
      s.cx3 = (s.cx3 + 0.11) % (CW + 36);

      s.sunF++;
      if (s.sunF % 35 === 0) s.sunR ^= 1;

      s.bframe++;
      if (s.bframe % 8 === 0) s.bwing = !s.bwing;
      s.bx += 0.45;
      s.by = 10 + Math.sin(frame * 0.045) * 3;
      if (s.bx > CW + 12) s.bx = -15;

      if (phase === 'running') {
        s.btframe++;
        if (s.btframe % 6 === 0) s.btOpen = !s.btOpen;
        s.bt1x += Math.sin(frame * 0.04) * 0.25;
        s.bt1y = 22 + Math.sin(frame * 0.07) * 3;
        s.bt2x += Math.cos(frame * 0.035) * 0.2;
        s.bt2y = 18 + Math.cos(frame * 0.06) * 4;
        if (s.bt1x > CW) s.bt1x = 0;
        if (s.bt2x > CW) s.bt2x = 0;
      }

      s.fFrame++;
      s.fSway = Math.sin(s.fFrame * 0.055);

      s.starF++;
      if (s.starF % 10 === 0) {
        s.starA = s.starA.map((a,i) =>
          0.2 + 0.8 * Math.abs(Math.sin((s.starF/10 + i*0.9)))
        );
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      style={{
        position: 'absolute',
        top: 0, left: 0,
        width: '100%',
        height: '100%',
        imageRendering: 'pixelated',
        display: 'block',
      }}
    />
  );
}
