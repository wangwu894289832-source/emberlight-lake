// Scene rendering: sunset sky, mountains, lake water, dock, angler and rod.
// Painterly layered gradients and rim light throughout — all art is code.

import { VIEW } from './config.js';
import { drawFishShadow } from './fish-art.js';
import { drawSprite, getSprite } from './sprites.js';

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColor(c1, c2, t) {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
}

// dayT: 0 = late afternoon, 1 = dusk.
export function drawSky(ctx, dayT, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterline);
  sky.addColorStop(0, mixColor([43, 48, 102], [24, 20, 64], dayT));
  sky.addColorStop(0.30, mixColor([112, 78, 138], [76, 52, 112], dayT));
  sky.addColorStop(0.55, mixColor([204, 110, 128], [164, 80, 108], dayT));
  sky.addColorStop(0.78, mixColor([248, 152, 104], [226, 112, 92], dayT));
  sky.addColorStop(1, mixColor([255, 206, 150], [255, 170, 118], dayT));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterline + 2);

  // Sun sinking toward the ridge: layered halo, graded disc, bright core.
  const sunX = 905, sunY = lerp(185, 372, dayT), sunR = 52;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 300);
  halo.addColorStop(0, 'rgba(255,232,170,0.9)');
  halo.addColorStop(0.3, 'rgba(255,186,110,0.42)');
  halo.addColorStop(0.65, 'rgba(255,150,105,0.16)');
  halo.addColorStop(1, 'rgba(255,150,100,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 310, sunY - 310, 620, 620);
  const disc = ctx.createRadialGradient(sunX - 14, sunY - 16, 6, sunX, sunY, sunR);
  disc.addColorStop(0, '#fff8dc');
  disc.addColorStop(0.55, mixColor([255, 238, 178], [255, 206, 128], dayT));
  disc.addColorStop(1, mixColor([255, 196, 110], [255, 152, 92], dayT));
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();

  // Early stars as dusk falls.
  if (dayT > 0.45) {
    for (let i = 0; i < 80; i++) {
      const sx = (i * 173) % VIEW.width, sy = (i * 97) % 205;
      const tw = 0.5 + 0.5 * Math.sin(time * 2 + i * 1.7);
      ctx.fillStyle = `rgba(255,255,255,${(dayT - 0.45) * 1.5 * tw})`;
      ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Long sunset cloud bands, lit pink underneath, drifting slowly.
  drawCloudBand(ctx, 210 + Math.sin(time * 0.05) * 14, 122, 380, dayT, 0.34);
  drawCloudBand(ctx, 1010 + Math.sin(time * 0.04 + 2) * 18, 100, 440, dayT, 0.3);
  drawCloudBand(ctx, 600 + Math.sin(time * 0.06 + 4) * 12, 176, 330, dayT, 0.27);
  drawCloudBand(ctx, 1140 + Math.sin(time * 0.05 + 1) * 10, 202, 280, dayT, 0.26);
  drawCloudBand(ctx, 130 + Math.sin(time * 0.045 + 3) * 10, 220, 270, dayT, 0.24);

  // Painterly brush dabs: hundreds of soft translucent strokes break the
  // flat vector sky into a painted one (deterministic, no flicker).
  for (let i = 0; i < 150; i++) {
    const bx = (i * 173 + 41) % 1300 - 10;
    const by = 84 + ((i * 97) % 330);
    const bw = 46 + ((i * 53) % 90);
    const warm = by > 250;
    ctx.fillStyle = warm
      ? `rgba(255,${168 + (i % 4) * 14},${118 + (i % 3) * 12},${0.05 + (i % 3) * 0.02})`
      : `rgba(${150 + (i % 4) * 16},${116 + (i % 3) * 14},${186 + (i % 3) * 12},${0.045 + (i % 3) * 0.018})`;
    ctx.beginPath();
    ctx.ellipse(bx, by, bw, 5 + (i % 4) * 2.2, -0.04 + (i % 5) * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds heading home across the glow.
  ctx.strokeStyle = 'rgba(46,32,66,0.75)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 408 + i * 42 + Math.sin(time * 0.35 + i) * 6;
    const by = 196 + (i % 3) * 18 + Math.sin(time * 2.2 + i * 1.4) * 3;
    const flap = Math.sin(time * 7 + i * 1.9) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + flap);
    ctx.stroke();
  }

  drawMountains(ctx, dayT);

  // Mist settling over the far shore.
  const mist = ctx.createLinearGradient(0, VIEW.waterline - 46, 0, VIEW.waterline + 6);
  mist.addColorStop(0, 'rgba(255,205,170,0)');
  mist.addColorStop(1, 'rgba(255,205,170,0.34)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, VIEW.waterline - 46, VIEW.width, 52);
}

function drawCloudBand(ctx, x, y, w, dayT, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // Shadowed violet top.
  ctx.fillStyle = mixColor([146, 104, 152], [92, 66, 118], dayT);
  for (const [ox, oy, ow, oh] of [[0, 0, 0.5, 9], [-0.28, 4, 0.3, 7], [0.3, 3, 0.32, 7.5], [-0.1, -4, 0.34, 7], [0.16, -3, 0.3, 6.5]]) {
    ctx.beginPath();
    ctx.ellipse(x + ox * w, y + oy, w * ow, oh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm lit underside.
  ctx.fillStyle = mixColor([250, 186, 152], [238, 146, 128], dayT);
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 7, w * 0.46, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.24, y + 9, w * 0.26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bright rim where the sun catches the edge.
  ctx.fillStyle = 'rgba(255,240,210,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.12, y + 15, w * 0.3, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMountains(ctx, dayT) {
  const ridge = (base, amp, seed, top, bottom, rim) => {
    const pts = [];
    for (let x = 0; x <= VIEW.width; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp
        - Math.sin(x * 0.011 + seed * 2) * amp * 0.35
        - Math.sin(x * 0.023 + seed * 5) * amp * 0.12;
      pts.push([x, y]);
    }
    const g = ctx.createLinearGradient(0, base - amp, 0, VIEW.waterline);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.waterline);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineTo(VIEW.width, VIEW.waterline);
    ctx.closePath();
    ctx.fill();
    // Last light catching the ridge line.
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  };
  ridge(430, 158, 1.7, mixColor([150, 116, 166], [98, 76, 132], dayT),
    mixColor([118, 92, 150], [72, 58, 110], dayT), 'rgba(255,204,164,0.55)');
  ridge(434, 98, 4.2, mixColor([84, 80, 132], [52, 50, 98], dayT),
    mixColor([52, 56, 102], [34, 36, 76], dayT), 'rgba(255,190,150,0.42)');
  // Mist band between the ridges and the pine shore.
  const ridgeMist = ctx.createLinearGradient(0, 386, 0, VIEW.waterline);
  ridgeMist.addColorStop(0, 'rgba(255,214,180,0)');
  ridgeMist.addColorStop(1, 'rgba(255,214,180,0.30)');
  ctx.fillStyle = ridgeMist;
  ctx.fillRect(0, 386, VIEW.width, VIEW.waterline - 386);

  // Pine forest along the near shore, two depths for parallax.
  ctx.fillStyle = mixColor([58, 84, 96], [38, 56, 78], dayT);
  for (let i = 0; i < 34; i++) {
    const x = 318 + i * 29 + Math.sin(i * 7.3) * 7;
    drawPine(ctx, x, VIEW.waterline + 3, 34 + ((i * 29) % 30));
  }
  ctx.fillStyle = mixColor([34, 58, 72], [22, 36, 56], dayT);
  for (let i = 0; i < 26; i++) {
    const x = 336 + i * 38 + Math.sin(i * 5.1) * 8;
    drawPine(ctx, x, VIEW.waterline + 5, 46 + ((i * 37) % 40));
  }
  for (let i = 0; i < 7; i++) drawPine(ctx, 10 + i * 34, VIEW.waterline + 7, 62 + (i % 3) * 18);
}

function drawPine(ctx, x, baseY, h) {
  ctx.fillRect(x - 1.6, baseY - h * 0.2, 3.2, h * 0.2);
  for (let tier = 0; tier < 4; tier++) {
    const w = h * (0.46 - tier * 0.10);
    const y = baseY - h * 0.12 - tier * h * 0.22;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x - w * 0.18, y - h * 0.2, x, y - h * 0.36);
    ctx.quadraticCurveTo(x + w * 0.18, y - h * 0.2, x + w / 2, y);
    ctx.quadraticCurveTo(x, y + h * 0.05, x - w / 2, y);
    ctx.fill();
  }
}

export function drawWater(ctx, state, time) {
  const dayT = state.dayT;
  const grad = ctx.createLinearGradient(0, VIEW.waterline, 0, VIEW.height);
  grad.addColorStop(0, mixColor([250, 182, 128], [218, 126, 112], dayT));
  grad.addColorStop(0.10, mixColor([178, 132, 166], [124, 96, 148], dayT));
  grad.addColorStop(0.26, mixColor([84, 110, 168], [62, 84, 140], dayT));
  grad.addColorStop(0.55, mixColor([40, 92, 146], [32, 66, 122], dayT));
  grad.addColorStop(1, mixColor([18, 54, 96], [14, 38, 78], dayT));
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);
  ctx.fillStyle = state.spot.depthTint;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);

  // Mountain reflections: soft vertical smears under the ridges.
  for (let i = 0; i < 46; i++) {
    const x = 330 + i * 21 + Math.sin(i * 9.7 + time * 0.8) * 5;
    const len = 18 + ((i * 53) % 44);
    ctx.fillStyle = `rgba(70,64,128,${0.055 + (i % 3) * 0.02})`;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterline + 8 + len / 2, 9 + (i % 4) * 3, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pine reflections near the shore.
  ctx.fillStyle = 'rgba(24,48,66,0.20)';
  for (let i = 0; i < 26; i++) {
    const x = 336 + i * 38 + Math.sin(i * 5.1) * 8;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterline + 20, 7, 20 + (i % 3) * 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun glitter path: a bright broken column under the sun.
  const sunX = 905;
  for (let i = 0; i < 110; i++) {
    const row = i / 110;
    const y = VIEW.waterline + 7 + row * 278;
    const spread = 24 + row * 138;
    const x = sunX + Math.sin(i * 12.9898) * spread + Math.sin(time * 1.7 + i) * 8;
    const w = 16 + row * 64 * (0.45 + 0.55 * Math.abs(Math.sin(i * 3.7 + time * 2.3)));
    ctx.fillStyle = `rgba(255,${214 - Math.floor(row * 62)},${140 - Math.floor(row * 30)},${0.62 - row * 0.34})`;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(4, w / 2), 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lantern reflection shimmering by the dock.
  for (let i = 0; i < 16; i++) {
    const y = 540 + i * 10;
    const w = 14 + i * 2.6 * (0.6 + 0.4 * Math.sin(time * 3 + i * 1.8));
    ctx.fillStyle = `rgba(255,204,130,${0.30 - i * 0.016})`;
    ctx.beginPath();
    ctx.ellipse(66 + Math.sin(time * 2.4 + i) * 5, y, w / 2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moving ripple strokes in two depths.
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 76; i++) {
    const y = VIEW.waterline + 14 + ((i * 47) % 274);
    const depthScale = 0.55 + (y - VIEW.waterline) / 300;
    const x = ((i * 211 + time * (9 + (i % 5) * 4)) % 1440) - 80;
    const w = (22 + (i % 4) * 15) * depthScale;
    ctx.strokeStyle = `rgba(214,242,255,${0.08 + (i % 3) * 0.05})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3.4, x + w, y);
    ctx.stroke();
  }

  // Painted water: layered translucent dabs in sky colours.
  for (let i = 0; i < 170; i++) {
    const wx = (i * 211 + 67) % 1320 - 20;
    const wy = VIEW.waterline + 12 + ((i * 83) % 272);
    const depth = (wy - VIEW.waterline) / 292;
    const ww = 30 + ((i * 47) % 80) * (0.5 + depth);
    ctx.fillStyle = depth < 0.3
      ? `rgba(255,${176 + (i % 3) * 16},${130 + (i % 4) * 10},${0.055 + (i % 3) * 0.02})`
      : `rgba(${90 + (i % 4) * 18},${150 + (i % 3) * 16},${205 + (i % 3) * 12},${0.04 + (i % 3) * 0.016})`;
    ctx.beginPath();
    ctx.ellipse(wx, wy, ww, 3.2 + depth * 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fish shadows cruising under the surface.
  for (const s of state.shadows) {
    drawFishShadow(ctx, s.x, s.y, s.len, s.dir > 0 ? 0.06 : Math.PI - 0.06, 0.30);
  }

  // Lily pads with veins and a lotus in bloom.
  const pads = [[520, 648, 36], [588, 670, 27], [1085, 656, 40], [1162, 628, 28], [762, 684, 31], [452, 686, 24]];
  for (const [x, y, r] of pads) {
    ctx.fillStyle = 'rgba(10,40,50,0.30)';
    ctx.beginPath(); ctx.ellipse(x + 3, y + 5, r, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    const pg = ctx.createRadialGradient(x - r * 0.3, y - 4, 4, x, y, r);
    pg.addColorStop(0, '#5d9a76');
    pg.addColorStop(1, '#2e6b52');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.38, Math.PI * 2 - 0.38); ctx.lineTo(x, y); ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,230,0.35)';
    ctx.lineWidth = 1.3;
    for (let v = -2; v <= 2; v++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(v * 0.62) * r * 0.92, y + Math.sin(v * 0.62) * r * 0.32);
      ctx.stroke();
    }
  }
  for (let i = -2; i <= 2; i++) {
    const pg = ctx.createLinearGradient(1085, 622, 1085, 652);
    pg.addColorStop(0, '#ffd3e8');
    pg.addColorStop(1, '#f28bbd');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(1085 + i * 10, 640 + Math.abs(i) * 2.5, 8.5, 16 - Math.abs(i) * 2, i * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath(); ctx.arc(1085, 644, 6, 0, Math.PI * 2); ctx.fill();

  // Reeds at the right bank and near the dock, with long leaves.
  drawReeds(ctx, 1218, 700, time, 10);
  drawReeds(ctx, 348, 708, time, 7);

  // Foreground reed silhouettes framing the bottom corners (depth cue).
  ctx.save();
  ctx.globalAlpha = 0.55;
  drawReeds(ctx, 26, 736, time, 6);
  ctx.globalAlpha = 0.45;
  drawReeds(ctx, 1258, 738, time, 6);
  ctx.restore();

  // Foreground vignette to seat the scene.
  const vg = ctx.createRadialGradient(640, 380, 400, 640, 420, 920);
  vg.addColorStop(0, 'rgba(16,10,38,0)');
  vg.addColorStop(0.72, 'rgba(16,10,38,0.10)');
  vg.addColorStop(1, 'rgba(16,10,38,0.38)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawReeds(ctx, baseX, baseY, time, count) {
  for (let i = 0; i < count; i++) {
    const x = baseX + (i - count / 2) * 13 + Math.sin(i * 5.1) * 5;
    const h = 100 + ((i * 37) % 76);
    const sway = Math.sin(time * 1.1 + i * 1.7) * 7;
    // Leaf blade curving away from the stem.
    ctx.strokeStyle = i % 2 ? 'rgba(38,92,70,0.85)' : 'rgba(52,116,84,0.85)';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + (i % 2 ? 26 : -24), baseY - h * 0.55, x + (i % 2 ? 44 : -40) + sway, baseY - h * 0.78);
    ctx.stroke();
    // Stem.
    ctx.strokeStyle = i % 2 ? '#35755a' : '#478a68';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (i % 3 === 0) {
      const cg = ctx.createLinearGradient(x + sway - 6, 0, x + sway + 6, 0);
      cg.addColorStop(0, '#9a622e');
      cg.addColorStop(0.5, '#7a4a22');
      cg.addColorStop(1, '#5c3618');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(x + sway, baseY - h - 13, 6, 21, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + sway, baseY - h - 32);
      ctx.lineTo(x + sway + 2, baseY - h - 44);
      ctx.stroke();
    }
  }
}

export function rodTip(state) {
  const bend = state.rodBend || 0;
  return { x: 394 - bend * 30, y: 302 + bend * 62 };
}

export function drawDockAndAngler(ctx, state, time) {
  // Post reflections and ripples first, so the dock sits in the water.
  ctx.fillStyle = 'rgba(40,26,16,0.35)';
  ctx.beginPath(); ctx.ellipse(61, 646, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(277, 658, 28, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Dock posts with wet bands.
  for (const px of [52, 268]) {
    const pg = ctx.createLinearGradient(px, 0, px + 18, 0);
    pg.addColorStop(0, '#5d3d24');
    pg.addColorStop(0.5, '#4a3018');
    pg.addColorStop(1, '#38240f');
    ctx.fillStyle = pg;
    ctx.fillRect(px, 528, 18, 122);
    ctx.fillStyle = 'rgba(30,60,80,0.55)';
    ctx.fillRect(px, 612, 18, 38);
    ctx.fillStyle = 'rgba(255,190,120,0.28)';
    ctx.fillRect(px, 608, 18, 4);
  }

  // Dock deck: planks with grain, gaps and a warm top edge.
  const deck = ctx.createLinearGradient(0, 502, 0, 534);
  deck.addColorStop(0, '#8a5f36');
  deck.addColorStop(0.35, '#75502c');
  deck.addColorStop(1, '#54381d');
  ctx.fillStyle = deck;
  ctx.fillRect(0, 504, 332, 28);
  ctx.fillStyle = 'rgba(255,205,150,0.55)';
  ctx.fillRect(0, 504, 332, 3);
  ctx.strokeStyle = 'rgba(42,24,10,0.65)';
  ctx.lineWidth = 2;
  for (let x = 42; x < 332; x += 42) { ctx.beginPath(); ctx.moveTo(x, 505); ctx.lineTo(x, 532); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(60,36,16,0.4)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const y = 511 + (i % 3) * 7;
    ctx.beginPath();
    ctx.moveTo(6 + (i % 4) * 80, y);
    ctx.quadraticCurveTo(60 + (i % 4) * 80, y + 2, 116 + (i % 4) * 80, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e1c0c';
  for (let x = 20; x < 332; x += 42) { ctx.beginPath(); ctx.arc(x, 518, 2.2, 0, Math.PI * 2); ctx.fill(); }

  // Lantern on a post, glowing as dusk falls.
  const glow = 0.4 + state.dayT * 0.6;
  const lg = ctx.createRadialGradient(66, 452, 4, 66, 452, 110);
  lg.addColorStop(0, `rgba(255,220,150,${0.8 * glow})`);
  lg.addColorStop(0.5, `rgba(255,196,120,${0.32 * glow})`);
  lg.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-50, 340, 240, 230);
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(62, 464, 8, 42);
  ctx.fillStyle = '#2c1c0c';
  ctx.beginPath();
  ctx.moveTo(46, 432); ctx.lineTo(66, 416); ctx.lineTo(86, 432); ctx.closePath(); ctx.fill();
  const flame = ctx.createRadialGradient(66, 450, 2, 66, 450, 18);
  flame.addColorStop(0, '#fff6d8');
  flame.addColorStop(0.55, `rgba(255,${212 + Math.floor(Math.sin(time * 9) * 16)},130,1)`);
  flame.addColorStop(1, '#e8862e');
  ctx.fillStyle = flame;
  ctx.fillRect(54, 434, 24, 30);
  ctx.strokeStyle = '#2c1c0c';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 434, 24, 30);
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(66, 434); ctx.lineTo(66, 464); ctx.stroke();

  // Bucket with a water surface and highlight.
  const bg = ctx.createLinearGradient(118, 0, 158, 0);
  bg.addColorStop(0, '#4d93ad');
  bg.addColorStop(0.5, '#3f7f9a');
  bg.addColorStop(1, '#2b5a6e');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(117, 476); ctx.lineTo(159, 476); ctx.lineTo(152, 508); ctx.lineTo(124, 508); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2b5a6e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(138, 476, 20, Math.PI, Math.PI * 2); ctx.stroke();
  const bw = ctx.createRadialGradient(132, 474, 2, 138, 476, 20);
  bw.addColorStop(0, '#e8f8ff');
  bw.addColorStop(1, '#8fc8dd');
  ctx.fillStyle = bw;
  ctx.beginPath(); ctx.ellipse(138, 476, 20, 5, 0, 0, Math.PI * 2); ctx.fill();

  // Tackle box with lid, latch and handle.
  const tg = ctx.createLinearGradient(0, 484, 0, 510);
  tg.addColorStop(0, '#c65a3a');
  tg.addColorStop(1, '#93331f');
  ctx.fillStyle = tg;
  ctx.fillRect(238, 484, 58, 26);
  ctx.fillStyle = '#d9754e';
  ctx.fillRect(238, 484, 58, 8);
  ctx.strokeStyle = 'rgba(70,26,14,0.6)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(238, 484, 58, 26);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(261, 493, 12, 9);
  ctx.strokeStyle = '#7a4a16';
  ctx.strokeRect(261, 493, 12, 9);

  drawAngler(ctx, state, time);
}

function drawRod(ctx, state, gripX, gripY, bend) {
  // Rod: tapered blank bending under load, guides, cork grip, reel.
  const tip = rodTip(state);
  const ctrlX = lerp(gripX, tip.x, 0.52), ctrlY = lerp(gripY, tip.y, 0.52) - 30 + bend * 34;
  const rodPoint = (t) => {
    const a = [gripX - 38, gripY + 34], b = [ctrlX, ctrlY], c = [tip.x, tip.y];
    return [
      (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
      (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
    ];
  };
  for (let i = 0; i < 14; i++) {
    const [x1, y1] = rodPoint(i / 14);
    const [x2, y2] = rodPoint((i + 1) / 14);
    ctx.strokeStyle = i < 3 ? '#8a5a30' : '#4a2f18';
    ctx.lineWidth = 7 - i * 0.38;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,210,160,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gripX - 38, gripY + 31);
  ctx.quadraticCurveTo(ctrlX, ctrlY - 3, tip.x, tip.y - 1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,226,236,0.8)';
  ctx.lineWidth = 1.4;
  for (const t of [0.45, 0.65, 0.83, 0.97]) {
    const [gx, gy] = rodPoint(t);
    ctx.beginPath(); ctx.arc(gx, gy + 4, 3.2 - t * 1.1, 0, Math.PI * 2); ctx.stroke();
  }
  const reelX = gripX - 14, reelY = gripY + 22;
  ctx.fillStyle = '#39485c';
  ctx.beginPath(); ctx.ellipse(reelX, reelY, 11, 9.4, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d4e0';
  ctx.beginPath(); ctx.ellipse(reelX + 2, reelY - 2, 7.4, 6, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a7a94';
  ctx.beginPath(); ctx.ellipse(reelX + 2, reelY - 2, 4.2, 3.3, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#39485c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(reelX - 4, reelY + 8); ctx.lineTo(reelX - 14, reelY + 18); ctx.stroke();
  ctx.fillStyle = '#e8763f';
  ctx.beginPath(); ctx.arc(reelX - 15, reelY + 19, 4.6, 0, Math.PI * 2); ctx.fill();
  state.grip = { x: gripX, y: gripY };
}

// The angler, cartoon edition: big head, small body, bright orange hoodie,
// backwards teal cap with a fish patch, yellow rain boots. One glance and
// you know whose dock this is. Expressions follow the game: grin, scared
// (danger fish), happy (caught), soaked (dragged in by Old Mossback).
function drawAngler(ctx, state, time) {
  const bend = state.rodBend || 0;
  const bob = Math.sin(time * 1.6) * 1.6;
  const drag = state.drag || 0;
  const slide = drag * 66;                       // hauled toward the edge
  const hop = state.dodgeT > 0
    ? -Math.sin((0.45 - state.dodgeT) / 0.45 * Math.PI) * 48 : 0;
  const scared = state.mode === 'chase' || state.mode === 'brawl' ||
    (state.mode === 'reeling' && state.hooked && state.hooked.species.danger);
  const expr = state.expression || ((state.dizzyTimer || 0) > 0 ? 'dizzy' : scared ? 'scared'
    : state.mode === 'caught' ? 'happy' : 'grin');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (state.mode === 'soaked') { drawSoaked(ctx, state, time); return; }

  const hipX = 204 + slide, hipY = 462 + bob * 0.4 + hop;
  const lean = bend * 10 - drag * 26;            // digs heels in, leans back
  const shoulderX = 224 + slide + lean * 0.6, shoulderY = 404 + bob + hop;
  const headX = shoulderX + 16, headY = shoulderY - 48, headR = 37;

  // Soft shadow on the deck (shrinks while hopping).
  ctx.fillStyle = 'rgba(30,16,8,0.35)';
  ctx.beginPath();
  ctx.ellipse(216 + slide, 508, 72 + hop * 0.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Heel skid marks while being dragged.
  if (drag > 0.15) {
    ctx.strokeStyle = 'rgba(46,28,12,0.55)';
    ctx.lineWidth = 4;
    for (const oy of [0, 9]) {
      ctx.beginPath();
      ctx.moveTo(238, 520 + oy);
      ctx.lineTo(238 + slide * 0.92, 520 + oy);
      ctx.stroke();
    }
  }

  // Crate seat with slats (stays put while the angler slides off it).
  const cg = ctx.createLinearGradient(0, 468, 0, 510);
  cg.addColorStop(0, '#9a6a38');
  cg.addColorStop(1, '#71491f');
  ctx.fillStyle = cg;
  ctx.fillRect(172, 468, 64, 42);
  ctx.strokeStyle = 'rgba(58,34,12,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(172, 468, 64, 42);
  ctx.beginPath(); ctx.moveTo(172, 482); ctx.lineTo(236, 482); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(172, 496); ctx.lineTo(236, 496); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(204, 468); ctx.lineTo(204, 510); ctx.stroke();

  // Painted sprite when available: hands sit at the grip, rod drawn over.
  if (getSprite('angler')) {
    const gripX = 302 + slide * 0.62 + lean * 0.4;
    const gripY = 406 + bob + bend * 24 + hop;
    const h = 212;
    const w = h * (363 / 560);
    drawSprite(ctx, 'angler', gripX - w * 0.42, 514 + hop + bob * 0.5, h,
      { rot: -drag * 0.1 + bend * 0.03 });
    drawRod(ctx, state, gripX, gripY, bend);
    return;
  }

  // Short cartoon legs, yellow rain boots dangling off the dock edge.
  const leg = (kneeX, kneeY, bootX, bootY, pants) => {
    ctx.strokeStyle = pants;
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.stroke();
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(bootX, bootY - 16); ctx.stroke();
    // Rain boot: tall shaft, chunky toe, pale sole.
    const bg2 = ctx.createLinearGradient(bootX - 12, 0, bootX + 26, 0);
    bg2.addColorStop(0, '#e8a81c');
    bg2.addColorStop(0.55, '#ffc93e');
    bg2.addColorStop(1, '#f2b01e');
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.moveTo(bootX - 11, bootY - 30);
    ctx.lineTo(bootX + 10, bootY - 30);
    ctx.lineTo(bootX + 11, bootY - 4);
    ctx.quadraticCurveTo(bootX + 30, bootY - 2, bootX + 30, bootY + 6);
    ctx.lineTo(bootX - 11, bootY + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.fillRect(bootX - 11, bootY + 3, 41, 4);
    ctx.fillStyle = 'rgba(160,100,10,0.5)';
    ctx.fillRect(bootX - 11, bootY - 30, 21, 5);
  };
  const kick = state.mode === 'chase' ? Math.sin(time * 16) * 7 : Math.sin(time * 1.6) * 2;
  leg(hipX + 38, hipY + 22, hipX + 34, 526 + kick + hop, '#2c4662');
  leg(hipX + 56, hipY + 16, hipX + 60, 520 - kick + hop, '#3a5a7c');

  // Hoodie body: round, bright orange, hood lumped behind the neck.
  ctx.fillStyle = '#c25a2c';
  ctx.beginPath();
  ctx.ellipse(shoulderX - 26, shoulderY - 8, 20, 26, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dd7c42';
  ctx.beginPath();
  ctx.ellipse(shoulderX - 30, shoulderY - 12, 15, 20, 0.5, 0, Math.PI * 2);
  ctx.fill();
  const hoodie = ctx.createLinearGradient(hipX - 34, 0, shoulderX + 34, 0);
  hoodie.addColorStop(0, '#cf6230');
  hoodie.addColorStop(0.55, '#e8834a');
  hoodie.addColorStop(1, '#f2a05e');
  ctx.fillStyle = hoodie;
  ctx.beginPath();
  ctx.moveTo(hipX - 30, hipY + 12);
  ctx.bezierCurveTo(hipX - 38, hipY - 30, shoulderX - 30, shoulderY - 6, shoulderX - 14, shoulderY - 16);
  ctx.bezierCurveTo(shoulderX + 16, shoulderY - 24, shoulderX + 32, shoulderY - 6, shoulderX + 30, shoulderY + 18);
  ctx.bezierCurveTo(shoulderX + 28, hipY - 18, hipX + 26, hipY + 2, hipX + 24, hipY + 14);
  ctx.quadraticCurveTo(hipX - 4, hipY + 24, hipX - 30, hipY + 12);
  ctx.closePath(); ctx.fill();
  // Soft shadow side + cloth folds (storybook volume, no hard edges).
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(hipX - 30, hipY + 12);
  ctx.bezierCurveTo(hipX - 38, hipY - 30, shoulderX - 30, shoulderY - 6, shoulderX - 14, shoulderY - 16);
  ctx.bezierCurveTo(shoulderX + 16, shoulderY - 24, shoulderX + 32, shoulderY - 6, shoulderX + 30, shoulderY + 18);
  ctx.bezierCurveTo(shoulderX + 28, hipY - 18, hipX + 26, hipY + 2, hipX + 24, hipY + 14);
  ctx.quadraticCurveTo(hipX - 4, hipY + 24, hipX - 30, hipY + 12);
  ctx.closePath(); ctx.clip();
  const bodyShade = ctx.createLinearGradient(hipX - 40, 0, shoulderX + 36, 0);
  bodyShade.addColorStop(0, 'rgba(64,36,84,0.34)');
  bodyShade.addColorStop(0.45, 'rgba(64,36,84,0)');
  bodyShade.addColorStop(1, 'rgba(255,214,160,0.20)');
  ctx.fillStyle = bodyShade;
  ctx.fillRect(hipX - 44, shoulderY - 30, 110, 120);
  ctx.strokeStyle = 'rgba(146,64,26,0.45)';
  ctx.lineWidth = 2.4;
  for (const fx of [-18, -2, 14]) {
    ctx.beginPath();
    ctx.moveTo(shoulderX + fx, shoulderY + 16);
    ctx.quadraticCurveTo(shoulderX + fx - 5, hipY - 22, hipX + fx - 2, hipY + 2);
    ctx.stroke();
  }
  ctx.restore();
  // Warm storybook outline around the body.
  ctx.strokeStyle = 'rgba(96,44,20,0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(hipX - 30, hipY + 12);
  ctx.bezierCurveTo(hipX - 38, hipY - 30, shoulderX - 30, shoulderY - 6, shoulderX - 14, shoulderY - 16);
  ctx.bezierCurveTo(shoulderX + 16, shoulderY - 24, shoulderX + 32, shoulderY - 6, shoulderX + 30, shoulderY + 18);
  ctx.bezierCurveTo(shoulderX + 28, hipY - 18, hipX + 26, hipY + 2, hipX + 24, hipY + 14);
  ctx.stroke();
  // Ribbed hem and kangaroo pocket.
  ctx.strokeStyle = 'rgba(150,64,10,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hipX - 28, hipY + 6);
  ctx.quadraticCurveTo(hipX - 2, hipY + 16, hipX + 23, hipY + 8);
  ctx.stroke();
  ctx.fillStyle = 'rgba(194,90,44,0.85)';
  ctx.beginPath();
  ctx.moveTo(hipX - 16, hipY - 16);
  ctx.lineTo(hipX + 18, hipY - 18);
  ctx.lineTo(hipX + 12, hipY + 4);
  ctx.lineTo(hipX - 10, hipY + 5);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(150,64,10,0.7)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // White drawstrings with aglets.
  ctx.strokeStyle = '#fff6e8';
  ctx.lineWidth = 3.4;
  for (const dx of [2, 14]) {
    const sway = Math.sin(time * 3 + dx) * 2.4;
    ctx.beginPath();
    ctx.moveTo(shoulderX + dx, shoulderY - 12);
    ctx.quadraticCurveTo(shoulderX + dx + sway, shoulderY + 6, shoulderX + dx + sway * 1.6, shoulderY + 20);
    ctx.stroke();
    ctx.fillStyle = '#e8b13e';
    ctx.beginPath();
    ctx.arc(shoulderX + dx + sway * 1.6, shoulderY + 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sunset rim light down the back.
  ctx.strokeStyle = 'rgba(255,214,150,0.9)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 15, shoulderY - 14);
  ctx.bezierCurveTo(shoulderX - 31, shoulderY, hipX - 37, hipY - 28, hipX - 29, hipY + 10);
  ctx.stroke();

  // Big cartoon head: round cheek, small nose, huge eye.
  const skin = ctx.createRadialGradient(headX + 12, headY - 14, 6, headX, headY, headR + 8);
  skin.addColorStop(0, '#ffd9ae');
  skin.addColorStop(1, '#f2ab74');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(headX, headY, headR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,80,44,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(headX, headY, headR - 1, 0, Math.PI * 2); ctx.stroke();
  // Cool shadow crescent on the left cheek, warm rim toward the sun.
  ctx.fillStyle = 'rgba(120,80,120,0.16)';
  ctx.beginPath(); ctx.ellipse(headX - 24, headY + 10, 13, 24, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(headX, headY, headR - 2, -0.9, 0.75); ctx.stroke();
  // Ear.
  ctx.fillStyle = '#f6ba86';
  ctx.beginPath(); ctx.ellipse(headX - 26, headY + 6, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170,95,50,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(headX - 26, headY + 6, 4.4, -1.2, 1.6); ctx.stroke();
  // Hair tuft poking out under the backwards cap.
  ctx.fillStyle = '#4a2e1a';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 32);
  ctx.quadraticCurveTo(headX + 22, headY - 40, headX + 30, headY - 28);
  ctx.quadraticCurveTo(headX + 20, headY - 26, headX + 16, headY - 20);
  ctx.quadraticCurveTo(headX + 12, headY - 27, headX + 8, headY - 32);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX - 30, headY - 8, 8, 17, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Nose: a round cartoon bump.
  ctx.fillStyle = '#f6ba86';
  ctx.beginPath(); ctx.ellipse(headX + 35, headY + 6, 7, 5.6, 0, 0, Math.PI * 2); ctx.fill();
  // Blush.
  ctx.fillStyle = 'rgba(245,120,90,0.55)';
  ctx.beginPath(); ctx.ellipse(headX + 20, headY + 15, 9, 5.6, 0, 0, Math.PI * 2); ctx.fill();

  // Eye and brow and mouth, by expression.
  const eyeX = headX + 17, eyeY = headY - 4;
  if (expr === 'dizzy') {
    ctx.strokeStyle = '#26303e';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.35) {
      const r = 1.4 + a * 1.05;
      const px = eyeX + Math.cos(a + time * 2.4) * r;
      const py = eyeY + Math.sin(a + time * 2.4) * r;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // Stars circling the bonked head.
    ctx.fillStyle = '#ffd23e';
    for (let i = 0; i < 3; i++) {
      const a = time * 3.4 + i * (Math.PI * 2 / 3);
      const sx = headX + Math.cos(a) * 40, sy = headY - 46 + Math.sin(a) * 9;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const rr = k % 2 ? 3.4 : 8;
        const aa = k * Math.PI / 5 - Math.PI / 2;
        const px = sx + Math.cos(aa) * rr, py = sy + Math.sin(aa) * rr;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
  } else if (expr === 'happy') {
    ctx.strokeStyle = '#26303e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(eyeX, eyeY + 2, 8, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  } else {
    const ew = expr === 'scared' ? 10.5 : 9, eh = expr === 'scared' ? 13 : 11.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(eyeX, eyeY, ew, eh, 0, 0, Math.PI * 2); ctx.fill();
    const look = state.mode === 'reeling' || state.mode === 'chase' ? 3.4 : 1.6;
    ctx.fillStyle = '#26303e';
    ctx.beginPath();
    ctx.ellipse(eyeX + look, eyeY + (expr === 'scared' ? 1 : 0.6),
      expr === 'scared' ? 3.6 : 4.8, expr === 'scared' ? 4.6 : 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(eyeX + look + 1.8, eyeY - 2.6, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(eyeX + look - 1.6, eyeY + 2.6, 1.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#4a2e1a';
  ctx.lineWidth = 4;
  if (expr === 'scared') {
    ctx.beginPath();
    ctx.moveTo(eyeX - 9, eyeY - 17);
    ctx.quadraticCurveTo(eyeX, eyeY - 22, eyeX + 10, eyeY - 15);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(eyeX - 8, eyeY - 14);
    ctx.quadraticCurveTo(eyeX + 1, eyeY - 17.5, eyeX + 10, eyeY - 13);
    ctx.stroke();
  }
  if (expr === 'scared' || expr === 'dizzy') {
    // Wobbly open "o" mouth.
    ctx.fillStyle = '#8a3a2a';
    ctx.beginPath();
    ctx.ellipse(headX + 24, headY + 22, 7.5, 9.5 + Math.sin(time * 18) * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e87a7a';
    ctx.beginPath(); ctx.ellipse(headX + 24, headY + 27, 4.6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    // Sweat drops flying.
    ctx.fillStyle = 'rgba(150,220,255,0.95)';
    for (let i = 0; i < 3; i++) {
      const sx = headX - 34 - i * 13 + Math.sin(time * 9 + i * 2) * 3;
      const sy = headY - 22 + i * 15 + Math.cos(time * 11 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8);
      ctx.quadraticCurveTo(sx + 5.5, sy + 2, sx, sy + 6);
      ctx.quadraticCurveTo(sx - 5.5, sy + 2, sx, sy - 8);
      ctx.fill();
    }
  } else {
    // Big open grin with a tooth.
    ctx.fillStyle = '#8a3a2a';
    ctx.beginPath();
    ctx.moveTo(headX + 12, headY + 16);
    ctx.quadraticCurveTo(headX + 26, headY + 30, headX + 36, headY + 15);
    ctx.quadraticCurveTo(headX + 24, headY + 21, headX + 12, headY + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(headX + 19, headY + 17.5, 8, 5);
    ctx.fillStyle = '#e87a7a';
    ctx.beginPath(); ctx.ellipse(headX + 25, headY + 24, 5.4, 3, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Backwards teal cap: dome, strap across the forehead, brim behind,
  // and the signature orange-fish patch.
  const capG = ctx.createLinearGradient(headX - 40, 0, headX + 40, 0);
  capG.addColorStop(0, '#14665a');
  capG.addColorStop(0.55, '#1d8a76');
  capG.addColorStop(1, '#27a88c');
  ctx.fillStyle = '#14665a';
  ctx.beginPath(); // brim sticking out the back
  ctx.moveTo(headX - 30, headY - 24);
  ctx.quadraticCurveTo(headX - 62, headY - 30, headX - 70, headY - 16);
  ctx.quadraticCurveTo(headX - 52, headY - 8, headX - 30, headY - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = capG;
  ctx.beginPath();
  ctx.moveTo(headX - 38, headY - 14);
  ctx.bezierCurveTo(headX - 36, headY - 44, headX - 12, headY - 56, headX + 8, headY - 54);
  ctx.bezierCurveTo(headX + 30, headY - 52, headX + 40, headY - 34, headX + 38, headY - 15);
  ctx.quadraticCurveTo(headX, headY - 26, headX - 38, headY - 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(8,52,44,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(headX + 2, headY - 55); ctx.quadraticCurveTo(headX - 6, headY - 38, headX - 9, headY - 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(headX + 2, headY - 55); ctx.quadraticCurveTo(headX + 14, headY - 40, headX + 19, headY - 23); ctx.stroke();
  ctx.fillStyle = '#0f4f44';
  ctx.beginPath(); ctx.arc(headX + 2, headY - 55, 4.6, 0, Math.PI * 2); ctx.fill();
  // Forehead strap (the giveaway it is on backwards).
  ctx.fillStyle = '#0f4f44';
  ctx.beginPath();
  ctx.moveTo(headX + 18, headY - 26);
  ctx.quadraticCurveTo(headX + 34, headY - 24, headX + 38, headY - 15);
  ctx.quadraticCurveTo(headX + 28, headY - 19, headX + 17, headY - 19);
  ctx.closePath(); ctx.fill();
  // Fish patch.
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(headX - 8, headY - 38, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8834a';
  ctx.beginPath();
  ctx.moveTo(headX - 15, headY - 38);
  ctx.quadraticCurveTo(headX - 8, headY - 44, headX - 1, headY - 38);
  ctx.quadraticCurveTo(headX - 8, headY - 32, headX - 15, headY - 38);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX - 14, headY - 38);
  ctx.lineTo(headX - 19, headY - 43);
  ctx.lineTo(headX - 19, headY - 33);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#26303e';
  ctx.beginPath(); ctx.arc(headX - 4.5, headY - 39.5, 1.5, 0, Math.PI * 2); ctx.fill();
  // Rim light on the cap.
  ctx.strokeStyle = 'rgba(255,220,170,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(headX - 35, headY - 22);
  ctx.bezierCurveTo(headX - 30, headY - 45, headX - 10, headY - 55, headX + 9, headY - 53);
  ctx.stroke();

  // Chubby arms in hoodie sleeves, hands wrapped on the grip.
  const gripX = 302 + slide * 0.62 + lean * 0.4, gripY = 406 + bob + bend * 24 + hop;
  const arm = (sx, sy, ex, ey, hx, hy, sleeve) => {
    ctx.strokeStyle = sleeve;
    ctx.lineWidth = 19;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 + 7, ex, ey); ctx.stroke();
    ctx.strokeStyle = '#f6ba86';
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.quadraticCurveTo((ex + hx) / 2, (ey + hy) / 2 + 4, hx, hy); ctx.stroke();
    ctx.strokeStyle = '#c25a2c';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(ex + (hx - ex) * 0.08, ey + (hy - ey) * 0.08);
    ctx.lineTo(ex + (hx - ex) * 0.28, ey + (hy - ey) * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#f8c491';
    ctx.beginPath(); ctx.ellipse(hx, hy, 10.5, 9, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(170,95,50,0.65)';
    ctx.lineWidth = 1.7;
    for (let f = 0; f < 3; f++) {
      ctx.beginPath();
      ctx.arc(hx - 4 + f * 4.6, hy + 3.6, 3.4, 0.2, 2.6);
      ctx.stroke();
    }
  };
  arm(shoulderX - 10, shoulderY + 14, 252 + slide * 0.8, 450 + hop, gripX - 32, gripY + 28, '#cf6230');
  arm(shoulderX + 10, shoulderY + 6, 270 + slide * 0.8, 432 + hop, gripX, gripY, '#e8834a');

  drawRod(ctx, state, gripX, gripY, bend);
}

// Dragged in by Old Mossback: just the big head, backwards cap and waving
// arms above the water, rod floating away.
function drawSoaked(ctx, state, time) {
  const x = 458, y = 548 + Math.sin(time * 2.6) * 5;
  ctx.lineCap = 'round';
  // Ripples around the swimmer.
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(230,250,255,${0.55 - i * 0.15})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 52 + i * 30 + Math.sin(time * 3 + i) * 5, 13 + i * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Floating rod.
  ctx.strokeStyle = '#4a2f18';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 34 + Math.sin(time * 2.2) * 3);
  ctx.quadraticCurveTo(x + 130, y + 22, x + 196, y + 36 + Math.cos(time * 2) * 3);
  ctx.stroke();
  // Waving arms in wet orange sleeves.
  for (const s of [-1, 1]) {
    const wave = Math.sin(time * 7 + (s > 0 ? 0 : Math.PI)) * 12;
    ctx.strokeStyle = '#cf6230';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(x + s * 26, y + 22);
    ctx.quadraticCurveTo(x + s * 52, y - 6, x + s * 58, y - 34 + wave);
    ctx.stroke();
    ctx.fillStyle = '#f8c491';
    ctx.beginPath(); ctx.arc(x + s * 58, y - 38 + wave, 10, 0, Math.PI * 2); ctx.fill();
  }
  // Head, dizzy spiral eye, water dripping off the cap brim.
  const skin = ctx.createRadialGradient(x + 12, y - 14, 6, x, y, 45);
  skin.addColorStop(0, '#ffd9ae');
  skin.addColorStop(1, '#f2ab74');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y, 37, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(245,120,90,0.55)';
  ctx.beginPath(); ctx.ellipse(x + 20, y + 15, 9, 5.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#26303e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 5; a += 0.35) {
    const r = 1.5 + a * 1.15;
    const px = x + 17 + Math.cos(a + time * 2) * r;
    const py = y - 4 + Math.sin(a + time * 2) * r;
    if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = '#8a3a2a';
  ctx.beginPath(); ctx.ellipse(x + 24, y + 22, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  const capG = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  capG.addColorStop(0, '#14665a');
  capG.addColorStop(1, '#27a88c');
  ctx.fillStyle = '#14665a';
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 24);
  ctx.quadraticCurveTo(x - 62, y - 30, x - 70, y - 16);
  ctx.quadraticCurveTo(x - 52, y - 8, x - 30, y - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = capG;
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 14);
  ctx.bezierCurveTo(x - 36, y - 44, x - 12, y - 56, x + 8, y - 54);
  ctx.bezierCurveTo(x + 30, y - 52, x + 40, y - 34, x + 38, y - 15);
  ctx.quadraticCurveTo(x, y - 26, x - 38, y - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(x - 8, y - 38, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8834a';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 38);
  ctx.quadraticCurveTo(x - 8, y - 44, x - 1, y - 38);
  ctx.quadraticCurveTo(x - 8, y - 32, x - 15, y - 38);
  ctx.fill();
  // Drips.
  ctx.fillStyle = 'rgba(170,228,255,0.95)';
  for (let i = 0; i < 4; i++) {
    const dx = x - 44 + i * 26;
    const dy = y - 6 + ((time * 90 + i * 17) % 30);
    ctx.beginPath();
    ctx.moveTo(dx, dy - 7);
    ctx.quadraticCurveTo(dx + 4.6, dy + 2, dx, dy + 5);
    ctx.quadraticCurveTo(dx - 4.6, dy + 2, dx, dy - 7);
    ctx.fill();
  }
  state.grip = { x, y };
}

// The Grumpy Diver: cartoon wetsuit, mask shoved up on his forehead,
// oxygen tank, yellow flippers, and a fist with your name on it.
// (x, feetY) is where his flippers stand; he faces left, toward the angler.
// opts: punch 0..1 (fist extension), windup 0..1 (fist pulled back),
// maskUp 0..1, mood 'angry'|'calm', thumbsUp, swim (horizontal, hooked).
export function drawDiver(ctx, x, feetY, time, opts = {}) {
  const s = opts.scale || 1;
  if (getSprite('diver')) {
    const punch = opts.punch || 0;
    const windup = opts.windup || 0;
    const bob = opts.swim ? Math.sin(time * 7) * 4 : Math.sin(time * 5.2) * 2;
    const shake = windup > 0 ? Math.sin(time * 40) * 3 * windup : 0;
    drawSprite(ctx, 'diver',
      x - punch * 22 * s + shake, feetY + bob * s, 208 * s,
      { rot: opts.swim ? -1.12 + Math.sin(time * 6) * 0.14 : -punch * 0.09 + windup * 0.05 });
    return;
  }
  const punch = opts.punch || 0;
  const windup = opts.windup || 0;
  const maskUp = opts.maskUp === undefined ? 1 : opts.maskUp;
  const angry = opts.mood !== 'calm';
  const bob = opts.swim ? Math.sin(time * 7) * 4 : Math.sin(time * 5.2) * 2;
  ctx.save();
  ctx.translate(x, feetY + bob * s);
  if (opts.swim) ctx.rotate(-1.12 + Math.sin(time * 6) * 0.14);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Oxygen tank on his back (right side, away from the angler).
  const tank = ctx.createLinearGradient(14, 0, 44, 0);
  tank.addColorStop(0, '#d7e2ec');
  tank.addColorStop(0.5, '#aebfcc');
  tank.addColorStop(1, '#7e93a6');
  ctx.fillStyle = tank;
  ctx.save();
  ctx.translate(30, -108);
  ctx.rotate(0.16);
  ctx.beginPath();
  ctx.moveTo(-13, -38);
  ctx.quadraticCurveTo(0, -50, 13, -38);
  ctx.lineTo(13, 34);
  ctx.quadraticCurveTo(0, 44, -13, 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-13, -6, 26, 13);
  ctx.fillStyle = '#5a6a78';
  ctx.fillRect(-4, -56, 8, 10);
  ctx.beginPath(); ctx.arc(0, -58, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Regulator hose looping from tank to mouth.
  ctx.strokeStyle = '#26303e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -162);
  ctx.quadraticCurveTo(6, -178, -26, -146);
  ctx.stroke();

  // Legs in a fighting stance, yellow flippers slapping the dock.
  const leg = (hipX, kneeX, kneeY, footX, suit) => {
    ctx.strokeStyle = suit;
    ctx.lineWidth = 19;
    ctx.beginPath(); ctx.moveTo(hipX, -76); ctx.lineTo(kneeX, kneeY); ctx.stroke();
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(footX, -10); ctx.stroke();
    const fg = ctx.createLinearGradient(footX - 34, 0, footX + 12, 0);
    fg.addColorStop(0, '#f2b01e');
    fg.addColorStop(1, '#ffd23e');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(footX + 10, -13);
    ctx.lineTo(footX - 36, -3);
    ctx.quadraticCurveTo(footX - 42, 1, footX - 34, 3);
    ctx.lineTo(footX + 12, 3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,100,10,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(footX - 30, -1); ctx.lineTo(footX + 8, -6); ctx.stroke();
  };
  const kick = opts.swim ? Math.sin(time * 11) * 9 : 0;
  leg(10, 34, -44 + kick, 38, '#0d4a42');
  leg(2, -26, -46 - kick, -30, '#14665a');

  // Torso: teal wetsuit leaning in, yellow chest stripe, weight belt.
  const suit = ctx.createLinearGradient(-34, 0, 30, 0);
  suit.addColorStop(0, '#1d8a76');
  suit.addColorStop(0.55, '#14665a');
  suit.addColorStop(1, '#0d4a42');
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.moveTo(-16, -66);
  ctx.bezierCurveTo(-26, -96, -28, -118, -20, -134);
  ctx.bezierCurveTo(-4, -144, 20, -140, 26, -126);
  ctx.bezierCurveTo(30, -102, 24, -80, 18, -64);
  ctx.quadraticCurveTo(0, -56, -16, -66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-24, -118);
  ctx.quadraticCurveTo(0, -108, 28, -116);
  ctx.lineTo(27, -104);
  ctx.quadraticCurveTo(0, -96, -23, -106);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-21, -132);
  ctx.bezierCurveTo(-27, -112, -24, -86, -16, -68);
  ctx.stroke();
  ctx.fillStyle = '#26303e';
  ctx.fillRect(-17, -72, 37, 10);
  ctx.fillStyle = '#8d99ae';
  for (const wx of [-12, 1, 13]) ctx.fillRect(wx, -71, 8, 8);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(1, -67, 4.6, 0, Math.PI * 2); ctx.fill();

  // Guard arm: fist up by the chin (or a thumbs-up when he is over it).
  ctx.strokeStyle = '#0d4a42';
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(16, -126); ctx.lineTo(34, -102); ctx.stroke();
  if (opts.thumbsUp) {
    ctx.strokeStyle = '#14665a';
    ctx.beginPath(); ctx.moveTo(34, -102); ctx.lineTo(44, -140); ctx.stroke();
    ctx.fillStyle = '#f8c491';
    ctx.beginPath(); ctx.ellipse(45, -146, 9.5, 10.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f8c491';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(42, -152); ctx.lineTo(40, -168); ctx.stroke();
  } else {
    ctx.strokeStyle = '#14665a';
    ctx.beginPath(); ctx.moveTo(34, -102); ctx.lineTo(8, -124); ctx.stroke();
    ctx.fillStyle = '#f8c491';
    ctx.beginPath(); ctx.ellipse(4, -127, 10, 9.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(170,95,50,0.65)';
    ctx.lineWidth = 1.7;
    for (let f = 0; f < 3; f++) {
      ctx.beginPath(); ctx.arc(-1 + f * 4.6, -123, 3.3, 0.2, 2.7); ctx.stroke();
    }
  }

  // Punching arm: guard -> wound back (shaking) -> full extension.
  const fistX = -36 - punch * 58 + windup * 30 + (windup ? Math.sin(time * 42) * 2.4 : 0);
  const fistY = -118 - punch * 4 - windup * 12;
  ctx.strokeStyle = '#1d8a76';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.quadraticCurveTo((-16 + fistX) / 2 - 4, -104 - punch * 8, fistX, fistY);
  ctx.stroke();
  // Speed lines on a thrown punch.
  if (punch > 0.45) {
    ctx.strokeStyle = 'rgba(255,244,214,0.8)';
    ctx.lineWidth = 3;
    for (const oy of [-13, 0, 13]) {
      ctx.beginPath();
      ctx.moveTo(fistX + 16, fistY + oy);
      ctx.lineTo(fistX + 52, fistY + oy * 1.25);
      ctx.stroke();
    }
  }
  const fistG = ctx.createRadialGradient(fistX - 4, fistY - 5, 2, fistX, fistY, 15);
  fistG.addColorStop(0, '#ffd9ae');
  fistG.addColorStop(1, '#f2ab74');
  ctx.fillStyle = fistG;
  ctx.beginPath(); ctx.ellipse(fistX, fistY, 13.5, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170,95,50,0.7)';
  ctx.lineWidth = 2;
  for (let f = 0; f < 3; f++) {
    ctx.beginPath(); ctx.arc(fistX - 7 + f * 6, fistY + 5, 4, 0.1, 2.8); ctx.stroke();
  }

  // Head: wet hair, furious brows, gritted teeth. Mask rides the forehead.
  const hx = -14, hy = -156, hr = 30;
  const skin = ctx.createRadialGradient(hx - 8, hy - 12, 5, hx, hy, hr + 7);
  skin.addColorStop(0, '#ffd9ae');
  skin.addColorStop(1, '#f2ab74');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f6ba86';
  ctx.beginPath(); ctx.ellipse(hx - 28, hy + 4, 6.5, 5.2, 0, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.fillStyle = 'rgba(245,120,90,0.6)';
  ctx.beginPath(); ctx.ellipse(hx - 16, hy + 13, 8.4, 5.2, 0, 0, Math.PI * 2); ctx.fill();
  // Stubble jaw.
  ctx.fillStyle = 'rgba(74,46,26,0.35)';
  ctx.beginPath();
  ctx.ellipse(hx - 4, hy + 20, 20, 11, 0, 0.15, Math.PI - 0.4);
  ctx.fill();
  // Wet hair plastered down.
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.moveTo(hx - 28, hy - 12);
  ctx.bezierCurveTo(hx - 26, hy - 34, hx + 18, hy - 38, hx + 28, hy - 18);
  ctx.bezierCurveTo(hx + 16, hy - 24, hx + 4, hy - 20, hx - 6, hy - 25);
  ctx.bezierCurveTo(hx - 16, hy - 29, hx - 24, hy - 22, hx - 28, hy - 12);
  ctx.closePath(); ctx.fill();
  // Eyes: angry slits aimed at the angler, or calm dots.
  if (angry) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(hx - 15, hy - 2, 8.6, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#26303e';
    ctx.beginPath(); ctx.ellipse(hx - 18.5, hy - 1.4, 3.8, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx - 19.6, hy - 3.4, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#33241a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(hx - 25, hy - 15);
    ctx.lineTo(hx - 6, hy - 8);
    ctx.stroke();
    // Shouting / gritted mouth.
    ctx.fillStyle = '#8a3a2a';
    ctx.beginPath();
    ctx.ellipse(hx - 17, hy + 17, 9.5, windup || punch > 0.3 ? 8.6 : 5.6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(hx - 25, hy + 11.5, 15, 4.6);
    ctx.strokeStyle = 'rgba(120,90,60,0.8)';
    ctx.lineWidth = 1.2;
    for (const tx of [-20, -15, -10]) {
      ctx.beginPath(); ctx.moveTo(hx + tx, hy + 11.5); ctx.lineTo(hx + tx, hy + 16); ctx.stroke();
    }
    // Anger vein.
    ctx.strokeStyle = '#e84a5f';
    ctx.lineWidth = 3;
    const vx = hx + 14, vy = hy - 16;
    ctx.beginPath();
    ctx.moveTo(vx - 6, vy); ctx.quadraticCurveTo(vx, vy - 6, vx + 6, vy);
    ctx.moveTo(vx, vy - 7); ctx.quadraticCurveTo(vx + 1, vy, vx, vy + 7);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#26303e';
    ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(hx - 15, hy - 1, 6.4, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx - 25, hy + 14);
    ctx.quadraticCurveTo(hx - 16, hy + 21, hx - 7, hy + 13);
    ctx.stroke();
  }
  // Dive mask: glass + strap, sliding between eyes and forehead.
  const maskY = hy - 4 - maskUp * 24;
  ctx.strokeStyle = '#26303e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hx - 26, maskY);
  ctx.quadraticCurveTo(hx + 6, maskY - 9, hx + 29, maskY + 2);
  ctx.stroke();
  const glass = ctx.createLinearGradient(hx - 30, maskY - 13, hx + 2, maskY + 13);
  glass.addColorStop(0, 'rgba(190,240,255,0.92)');
  glass.addColorStop(0.5, 'rgba(110,200,235,0.85)');
  glass.addColorStop(1, 'rgba(60,140,190,0.9)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(hx - 30, maskY - 9);
  ctx.quadraticCurveTo(hx - 14, maskY - 15, hx - 1, maskY - 10);
  ctx.quadraticCurveTo(hx + 3, maskY + 4, hx - 3, maskY + 11);
  ctx.quadraticCurveTo(hx - 17, maskY + 15, hx - 28, maskY + 8);
  ctx.quadraticCurveTo(hx - 33, maskY, hx - 30, maskY - 9);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 24, maskY + 6);
  ctx.lineTo(hx - 13, maskY - 8);
  ctx.stroke();
  // Snorkel up the side of the head.
  ctx.strokeStyle = '#e84a5f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hx + 24, hy + 8);
  ctx.quadraticCurveTo(hx + 34, hy - 22, hx + 31, hy - 48);
  ctx.stroke();
  ctx.fillStyle = '#c93324';
  ctx.fillRect(hx + 25, hy - 56, 12, 10);

  // Water dripping off him.
  ctx.fillStyle = 'rgba(170,228,255,0.9)';
  for (let i = 0; i < 4; i++) {
    const dx = -34 + i * 24 + Math.sin(time * 6 + i * 2) * 2;
    const dy = -52 + ((time * 110 + i * 23) % 44);
    ctx.beginPath();
    ctx.moveTo(dx, dy - 6);
    ctx.quadraticCurveTo(dx + 4, dy + 2, dx, dy + 5);
    ctx.quadraticCurveTo(dx - 4, dy + 2, dx, dy - 6);
    ctx.fill();
  }
  ctx.restore();
}

// The Alien Spy: huge green head, spy shades shoved up, trench coat,
// antenna with a blinking beacon, ray gun on his hip. (x, feetY) is
// where his boots stand; he faces left, toward the angler.
// opts: scale, swim (horizontal, hooked), mood 'caught'|'free', beam 0..1
export function drawAlien(ctx, x, feetY, time, opts = {}) {
  const s = opts.scale || 1;
  if (getSprite('alien')) {
    const bob = opts.swim ? Math.sin(time * 7) * 4 : Math.sin(time * 4.4) * 2.2;
    if (opts.beam) {
      const bg = ctx.createLinearGradient(0, feetY - 340 * s, 0, feetY);
      bg.addColorStop(0, `rgba(170,255,210,${0.5 * opts.beam})`);
      bg.addColorStop(1, `rgba(170,255,210,${0.08 * opts.beam})`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(x - 26 * s, feetY - 340 * s);
      ctx.lineTo(x + 26 * s, feetY - 340 * s);
      ctx.lineTo(x + 74 * s, feetY + 6);
      ctx.lineTo(x - 74 * s, feetY + 6);
      ctx.closePath(); ctx.fill();
    }
    drawSprite(ctx, 'alien', x, feetY + bob * s, 238 * s,
      { rot: opts.swim ? -1.05 + Math.sin(time * 6) * 0.16 : Math.sin(time * 2.2) * 0.02 });
    return;
  }
  const bob = opts.swim ? Math.sin(time * 7) * 4 : Math.sin(time * 4.4) * 2.2;
  ctx.save();
  ctx.translate(x, feetY + bob * s);
  if (opts.swim) ctx.rotate(-1.05 + Math.sin(time * 6) * 0.16);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Skinny legs in dark trousers, pointy spy boots.
  const leg = (hipX, footX, col) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(hipX, -62); ctx.lineTo(footX, -12); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(footX + 9, -14); ctx.lineTo(footX - 26, -2);
    ctx.quadraticCurveTo(footX - 30, 2, footX - 22, 3);
    ctx.lineTo(footX + 10, 3); ctx.closePath(); ctx.fill();
  };
  const kick = opts.swim ? Math.sin(time * 11) * 8 : 0;
  leg(9, 26, '#273549');
  leg(-4, -22 + kick * 0.4, '#334155');

  // Trench coat: long, belted, collar popped like a proper spy.
  const coat = ctx.createLinearGradient(-30, 0, 30, 0);
  coat.addColorStop(0, '#97835f');
  coat.addColorStop(0.55, '#7a6a4c');
  coat.addColorStop(1, '#5c4e36');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-23, -128);
  ctx.bezierCurveTo(-36, -96, -38, -58, -32, -24);
  ctx.quadraticCurveTo(0, -15, 32, -24);
  ctx.bezierCurveTo(38, -62, 36, -98, 23, -128);
  ctx.quadraticCurveTo(0, -138, -20, -128);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(62,48,28,0.6)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-20, -128);
  ctx.bezierCurveTo(-30, -96, -32, -58, -27, -26);
  ctx.quadraticCurveTo(0, -18, 27, -26);
  ctx.bezierCurveTo(32, -62, 30, -98, 20, -128);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(24, -120);
  ctx.bezierCurveTo(30, -92, 30, -58, 26, -30);
  ctx.stroke();
  // Coat opening, shirt and tie.
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath();
  ctx.moveTo(-7, -130); ctx.lineTo(7, -130); ctx.lineTo(3, -74); ctx.lineTo(-3, -74);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(-3.4, -128); ctx.lineTo(3.4, -128); ctx.lineTo(2, -92);
  ctx.lineTo(0, -84); ctx.lineTo(-2, -92); ctx.closePath(); ctx.fill();
  // Popped collar.
  ctx.fillStyle = '#54482f';
  ctx.beginPath();
  ctx.moveTo(-20, -128); ctx.lineTo(-30, -152); ctx.lineTo(-8, -140); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -128); ctx.lineTo(30, -152); ctx.lineTo(8, -140); ctx.closePath(); ctx.fill();
  // Belt with a chunky buckle, coat buttons.
  ctx.fillStyle = '#3f3423';
  ctx.fillRect(-33, -70, 66, 11);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-7, -69, 14, 9);
  ctx.fillStyle = '#2c2417';
  for (const by of [-112, -96]) { ctx.beginPath(); ctx.arc(-13, by, 3, 0, Math.PI * 2); ctx.fill(); }
  // Ray gun holstered on the hip.
  ctx.save();
  ctx.translate(26, -62); ctx.rotate(0.5);
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e84a5f';
  ctx.beginPath(); ctx.arc(12, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-4, 4, 7, 13);
  ctx.restore();

  // Long green arms: one raised in surrender, one clutching a briefcase.
  ctx.strokeStyle = '#5da864';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(-18, -120);
  ctx.quadraticCurveTo(-44, -140, -50, -172 + Math.sin(time * 5) * 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -120);
  ctx.quadraticCurveTo(42, -104, 46, -78);
  ctx.stroke();
  // Three-fingered hands.
  const hand = (hx, hy, spread) => {
    ctx.strokeStyle = '#6fb56e';
    ctx.lineWidth = 5.5;
    for (const a of [-spread, 0, spread]) {
      ctx.beginPath(); ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.sin(a) * 17, hy - Math.cos(a) * 17); ctx.stroke();
      ctx.fillStyle = '#9ad68f';
      ctx.beginPath();
      ctx.arc(hx + Math.sin(a) * 18, hy - Math.cos(a) * 18, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  };
  hand(-50, -174 + Math.sin(time * 5) * 3, 0.62);
  // Briefcase of secrets.
  ctx.fillStyle = '#5b4326';
  ctx.beginPath(); ctx.roundRect(28, -76, 42, 32, 5); ctx.fill();
  ctx.strokeStyle = '#3d2c17'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(28, -76, 42, 32, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -76); ctx.quadraticCurveTo(49, -88, 58, -76); ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(45, -64, 8, 7);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOP SECRET', 49, -50);

  // The head: enormous, green, unmistakably not from around here.
  const head = ctx.createRadialGradient(-16, -196, 8, 0, -176, 62);
  head.addColorStop(0, '#c2eab2');
  head.addColorStop(0.6, '#84c97e');
  head.addColorStop(1, '#4d9a5c');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(0, -132);
  ctx.bezierCurveTo(-30, -138, -46, -164, -44, -192);
  ctx.bezierCurveTo(-42, -226, -22, -244, 0, -244);
  ctx.bezierCurveTo(22, -244, 42, -226, 44, -192);
  ctx.bezierCurveTo(46, -164, 30, -138, 0, -132);
  ctx.closePath(); ctx.fill();
  // Storybook outline, cool shadow side, warm rim toward the sun, blush.
  ctx.strokeStyle = 'rgba(34,84,44,0.55)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -132);
  ctx.bezierCurveTo(-30, -138, -46, -164, -44, -192);
  ctx.bezierCurveTo(-42, -226, -22, -244, 0, -244);
  ctx.bezierCurveTo(22, -244, 42, -226, 44, -192);
  ctx.bezierCurveTo(46, -164, 30, -138, 0, -132);
  ctx.stroke();
  ctx.fillStyle = 'rgba(52,80,110,0.15)';
  ctx.beginPath(); ctx.ellipse(-30, -182, 15, 34, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,180,0.85)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(40, -214);
  ctx.bezierCurveTo(46, -190, 38, -156, 14, -138);
  ctx.stroke();
  ctx.fillStyle = 'rgba(244,150,130,0.4)';
  ctx.beginPath(); ctx.ellipse(-30, -168, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(30, -168, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Antenna with a blinking beacon.
  ctx.strokeStyle = '#4d9a5c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(6, -242);
  ctx.quadraticCurveTo(20, -262, 34, -266);
  ctx.stroke();
  const blink = Math.sin(time * 6) > 0;
  ctx.fillStyle = blink ? '#ff5a4a' : '#8a2a22';
  ctx.beginPath(); ctx.arc(36, -267, 7, 0, Math.PI * 2); ctx.fill();
  if (blink) {
    ctx.fillStyle = 'rgba(255,110,90,0.3)';
    ctx.beginPath(); ctx.arc(36, -267, 15, 0, Math.PI * 2); ctx.fill();
  }
  // Spy shades shoved up on the forehead.
  ctx.fillStyle = '#14181f';
  ctx.beginPath(); ctx.roundRect(-40, -238, 34, 17, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(6, -238, 34, 17, 7); ctx.fill();
  ctx.fillRect(-8, -232, 14, 5);
  ctx.fillStyle = 'rgba(160,220,255,0.55)';
  ctx.beginPath(); ctx.roundRect(-36, -235, 12, 5, 2.5); ctx.fill();
  ctx.beginPath(); ctx.roundRect(10, -235, 12, 5, 2.5); ctx.fill();
  // Huge almond eyes, looking very caught.
  const eye = (ex, ey, tilt) => {
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(tilt);
    const eg = ctx.createRadialGradient(-4, -6, 2, 0, 0, 19);
    eg.addColorStop(0, '#3a4a5a');
    eg.addColorStop(1, '#0b0f16');
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,220,200,0.5)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 1, 8.6, 13.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-4.5, -8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, 4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  eye(-19, -196, 0.42);
  eye(19, -196, -0.42);
  // Worried little mouth, sweat drop.
  ctx.strokeStyle = '#256b32';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  if (opts.mood === 'free') ctx.arc(0, -158, 9, 0.25, Math.PI - 0.25);
  else { ctx.moveTo(-8, -152); ctx.quadraticCurveTo(0, -159, 8, -152); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(170,228,255,0.95)';
  const sdy = -206 + ((time * 70) % 34);
  ctx.beginPath();
  ctx.moveTo(42, sdy - 8);
  ctx.quadraticCurveTo(47, sdy + 2, 42, sdy + 6);
  ctx.quadraticCurveTo(37, sdy + 2, 42, sdy - 8);
  ctx.fill();
  // Beam-up glow when he is let go.
  if (opts.beam > 0) {
    const bg = ctx.createLinearGradient(0, -320, 0, 0);
    bg.addColorStop(0, `rgba(150,255,200,${0.5 * opts.beam})`);
    bg.addColorStop(1, `rgba(150,255,200,${0.08 * opts.beam})`);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-26, -300); ctx.lineTo(26, -300); ctx.lineTo(64, 4); ctx.lineTo(-64, 4);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// The Mermaid of Emberlight: long teal hair, shell top, glittering tail.
// (x, waterY) is where she breaks the surface; she faces left, to the dock.
// opts: scale, mood 'offer'|'sly'|'kind', tailLift 0..1
export function drawMermaid(ctx, x, waterY, time, opts = {}) {
  const s = opts.scale || 1;
  if (getSprite('mermaid')) {
    const bob = Math.sin(time * 2.6) * 5;
    drawSprite(ctx, 'mermaid', x + 26 * s, waterY + 84 * s + bob * s, 292 * s,
      { rot: Math.sin(time * 1.8) * 0.03 });
    return;
  }
  const bob = Math.sin(time * 2.6) * 5;
  ctx.save();
  ctx.translate(x, waterY + bob * s);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tail sweeping out of the water behind her, fin fanned.
  const lift = opts.tailLift === undefined ? 0.6 : opts.tailLift;
  const tailG = ctx.createLinearGradient(0, -40, 130, 30);
  tailG.addColorStop(0, '#45b8a6');
  tailG.addColorStop(0.6, '#2a93a0');
  tailG.addColorStop(1, '#4a6fa5');
  ctx.fillStyle = tailG;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.bezierCurveTo(46, -26, 84, -6 - lift * 26, 112, -34 - lift * 44);
  ctx.bezierCurveTo(96, 2, 58, 22, 6, 16);
  ctx.quadraticCurveTo(-12, 2, -6, -34);
  ctx.closePath(); ctx.fill();
  // Tail fin: two translucent pink lobes.
  ctx.fillStyle = 'rgba(248,160,178,0.8)';
  const fx = 112, fy = -38 - lift * 44;
  ctx.beginPath();
  ctx.moveTo(fx, fy + 8);
  ctx.bezierCurveTo(fx + 34, fy - 30, fx + 52, fy - 34, fx + 58, fy - 22);
  ctx.bezierCurveTo(fx + 40, fy - 4, fx + 22, fy + 4, fx, fy + 8);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx, fy + 10);
  ctx.bezierCurveTo(fx + 36, fy + 22, fx + 50, fy + 36, fx + 44, fy + 46);
  ctx.bezierCurveTo(fx + 26, fy + 30, fx + 10, fy + 18, fx, fy + 10);
  ctx.closePath(); ctx.fill();
  // Tail outline + warm rim so she separates from the water.
  ctx.strokeStyle = 'rgba(16,70,84,0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.bezierCurveTo(46, -26, 84, -6 - lift * 26, 112, -34 - lift * 44);
  ctx.stroke();
  // Sparkles on the tail.
  ctx.fillStyle = 'rgba(255,240,200,0.85)';
  for (let i = 0; i < 7; i++) {
    const sx2 = 16 + i * 14, sy2 = -14 + Math.sin(i * 2.4 + time * 2) * 9 - i * lift * 3;
    ctx.beginPath(); ctx.arc(sx2, sy2, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // Scales: overlapping arcs with a sunset glint.
  ctx.strokeStyle = 'rgba(220,255,248,0.5)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 5; i++) {
      const sx = 14 + i * 19 + (r % 2) * 9;
      const sy = -16 + r * 13 - i * lift * 5;
      ctx.beginPath(); ctx.arc(sx, sy, 9, 0.15, Math.PI - 0.15); ctx.stroke();
    }
  }

  // Torso rising from the water.
  const skin = ctx.createLinearGradient(-24, 0, 24, 0);
  skin.addColorStop(0, '#ffd9c2');
  skin.addColorStop(0.6, '#ffc4a3');
  skin.addColorStop(1, '#f0a37e');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-16, 18);
  ctx.bezierCurveTo(-20, -18, -14, -38, -15, -58);
  ctx.bezierCurveTo(-16, -74, -13, -86, -6, -92);
  ctx.bezierCurveTo(4, -96, 14, -92, 17, -82);
  ctx.bezierCurveTo(20, -62, 13, -40, 14, -18);
  ctx.bezierCurveTo(15, -2, 15, 10, 14, 18);
  ctx.quadraticCurveTo(0, 26, -17, 18);
  ctx.closePath(); ctx.fill();
  // Shell top.
  for (const sx of [-11, 11]) {
    const sg = ctx.createRadialGradient(sx - 4, -76, 2, sx, -70, 14);
    sg.addColorStop(0, '#ffd6e8');
    sg.addColorStop(1, '#ff8fab');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, -70, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.strokeStyle = 'rgba(190,60,110,0.6)';
    ctx.lineWidth = 1.8;
    for (const a of [-0.7, -0.25, 0.25, 0.7]) {
      ctx.beginPath(); ctx.moveTo(sx, -70);
      ctx.lineTo(sx + Math.sin(a) * 12, -70 - Math.cos(a) * 12); ctx.stroke();
    }
  }
  ctx.strokeStyle = '#ff8fab';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-22, -72); ctx.quadraticCurveTo(0, -64, 22, -72); ctx.stroke();

  // Arms: one beckoning, one trailing in the water.
  ctx.strokeStyle = '#ffc4a3';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-14, -80);
  ctx.quadraticCurveTo(-44, -92, -56, -118 + Math.sin(time * 3.4) * 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -80);
  ctx.quadraticCurveTo(40, -58, 44, -26);
  ctx.stroke();
  ctx.fillStyle = '#ffd9c2';
  ctx.beginPath(); ctx.arc(-57, -120 + Math.sin(time * 3.4) * 5, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(45, -22, 8, 0, Math.PI * 2); ctx.fill();

  // Long flowing hair behind and over one shoulder.
  const hair = ctx.createLinearGradient(0, -168, 0, -30);
  hair.addColorStop(0, '#1d7f8f');
  hair.addColorStop(0.55, '#17657d');
  hair.addColorStop(1, '#124a68');
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(-30, -96);
  ctx.bezierCurveTo(-44, -140, -30, -172, -2, -176);
  ctx.bezierCurveTo(28, -180, 44, -150, 38, -112);
  ctx.bezierCurveTo(46, -72, 40, -40, 28, -18);
  ctx.bezierCurveTo(22, -52, 24, -84, 16, -104);
  ctx.bezierCurveTo(4, -116, -16, -114, -22, -100);
  ctx.bezierCurveTo(-26, -70, -24, -44, -30, -22);
  ctx.bezierCurveTo(-38, -52, -34, -76, -30, -96);
  ctx.closePath(); ctx.fill();
  // Hair strands catching the light.
  ctx.strokeStyle = 'rgba(140,230,240,0.65)';
  ctx.lineWidth = 2.6;
  for (const [hx, sway] of [[-26, 6], [30, -5], [12, 4]]) {
    ctx.beginPath();
    ctx.moveTo(hx, -160);
    ctx.bezierCurveTo(hx + sway, -120, hx - sway, -80, hx + sway * 0.6, -40);
    ctx.stroke();
  }
  // Starfish hair clip.
  ctx.fillStyle = '#ffb347';
  ctx.save(); ctx.translate(24, -158); ctx.rotate(0.4);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
    ctx.lineTo(Math.cos(a2) * 5, Math.sin(a2) * 5);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Face: big eyes, lashes, and a smile that depends on the mood.
  ctx.fillStyle = '#ffe0c8';
  ctx.beginPath(); ctx.ellipse(-2, -136, 27, 31, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,90,60,0.4)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(-2, -136, 26, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,180,0.8)';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(-2, -136, 25, 29, 0, -1.1, 0.7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,150,0.55)';
  ctx.beginPath(); ctx.ellipse(-20, -124, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16, -124, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  const eye = (ex) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ex, -140, 7.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e7c86';
    ctx.beginPath(); ctx.arc(ex - 1.5, -139, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10222e';
    ctx.beginPath(); ctx.arc(ex - 1.5, -139, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex - 3, -142, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a3428';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(ex, -141, 8, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    for (const la of [-0.9, -0.45, 0]) {
      ctx.beginPath();
      ctx.moveTo(ex + Math.sin(la) * 8, -141 - Math.cos(la) * 8);
      ctx.lineTo(ex + Math.sin(la) * 12, -141 - Math.cos(la) * 12);
      ctx.stroke();
    }
  };
  eye(-14); eye(11);
  ctx.strokeStyle = '#b3543f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (opts.mood === 'sly') { ctx.moveTo(-11, -117); ctx.quadraticCurveTo(0, -110, 13, -119); }
  else ctx.arc(-2, -120, 10, 0.3, Math.PI - 0.3);
  ctx.stroke();
  // Pearl necklace.
  ctx.fillStyle = '#fff6ec';
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.18 + i * 0.107);
    ctx.beginPath();
    ctx.arc(-2 + Math.cos(a) * 17, -108 + Math.sin(a) * 10, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFireflies(ctx, time, dayT) {
  if (dayT < 0.35) return;
  for (let i = 0; i < 26; i++) {
    const x = 320 + ((i * 137 + Math.sin(time * 0.7 + i * 2.1) * 40) % 900);
    const y = 430 + ((i * 61) % 190) + Math.sin(time * 1.3 + i) * 12;
    const a = (0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + i * 1.3))) * Math.min(1, (dayT - 0.35) * 2);
    ctx.fillStyle = `rgba(255,240,160,${a * 0.22})`;
    ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,244,180,${a})`;
    ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawGrade(ctx, state, time) {
  const dayT = state.dayT;
  // Warm wash from the sun (right) fading to cool shadow (left).
  const wash = ctx.createLinearGradient(1280, 0, 0, 720);
  wash.addColorStop(0, `rgba(255,176,110,${0.14 + dayT * 0.05})`);
  wash.addColorStop(0.45, 'rgba(255,170,120,0.03)');
  wash.addColorStop(1, `rgba(38,34,92,${0.10 + dayT * 0.08})`);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Soft top light so the sky glows rather than bands.
  const top = ctx.createLinearGradient(0, 0, 0, 300);
  top.addColorStop(0, 'rgba(30,26,80,0.16)');
  top.addColorStop(1, 'rgba(30,26,80,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, VIEW.width, 300);
  // Drifting light dust in the golden air.
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + time * (6 + (i % 4) * 3)) % 1320 - 20;
    const y = 150 + ((i * 89) % 430) + Math.sin(time * 0.9 + i * 1.7) * 14;
    const a = 0.10 + 0.16 * Math.abs(Math.sin(time * 1.4 + i * 2.3));
    ctx.fillStyle = `rgba(255,226,170,${a})`;
    ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 3) * 0.8, 0, Math.PI * 2); ctx.fill();
  }
}
