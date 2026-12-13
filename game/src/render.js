// Scene rendering: sunset sky, mountains, lake water, dock, angler and rod.

import { VIEW } from './config.js';
import { drawFishShadow } from './fish-art.js';

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColor(c1, c2, t) {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
}

// dayT: 0 = late afternoon, 1 = dusk.
export function drawSky(ctx, dayT, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterline);
  sky.addColorStop(0, mixColor([70, 90, 180], [38, 28, 84], dayT));
  sky.addColorStop(0.45, mixColor([240, 140, 110], [150, 70, 110], dayT));
  sky.addColorStop(0.78, mixColor([255, 190, 110], [240, 120, 90], dayT));
  sky.addColorStop(1, mixColor([255, 220, 160], [255, 170, 120], dayT));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterline + 2);

  // Sun sinking toward the ridge, with a warm halo.
  const sunX = 905, sunY = lerp(185, 372, dayT), sunR = 52;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,225,160,0.85)');
  halo.addColorStop(0.35, 'rgba(255,180,110,0.35)');
  halo.addColorStop(1, 'rgba(255,160,100,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = mixColor([255, 240, 190], [255, 190, 120], dayT);
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();

  // Early stars as dusk falls.
  if (dayT > 0.45) {
    ctx.fillStyle = `rgba(255,255,255,${(dayT - 0.45) * 1.4})`;
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % VIEW.width, sy = (i * 97) % 210;
      const tw = 0.6 + 0.4 * Math.sin(time * 2 + i);
      ctx.globalAlpha = tw;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Drifting clouds lit from below.
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + time * (4 + i)) % 1500) - 120;
    const cy = 58 + (i % 3) * 52;
    drawCloud(ctx, cx, cy, 0.8 + (i % 3) * 0.35, dayT);
  }
  drawMountains(ctx, dayT);
}

function drawCloud(ctx, x, y, scale, dayT) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * 0.55);
  ctx.fillStyle = mixColor([255, 205, 180], [150, 105, 150], dayT);
  ctx.globalAlpha = 0.85;
  for (const [ox, oy, r] of [[0, 0, 46], [42, 6, 36], [-44, 8, 34], [14, -16, 34]]) {
    ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fff2df';
  ctx.beginPath(); ctx.ellipse(4, -14, 52, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawMountains(ctx, dayT) {
  const ridge = (base, amp, seed, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.waterline);
    for (let x = 0; x <= VIEW.width; x += 40) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, VIEW.waterline);
    ctx.closePath();
    ctx.fill();
  };
  ridge(428, 150, 1.7, mixColor([120, 95, 150], [70, 55, 110], dayT));
  ridge(432, 95, 4.2, mixColor([74, 74, 120], [42, 40, 84], dayT));
  // Pine silhouettes along the near shore.
  ctx.fillStyle = mixColor([38, 62, 78], [22, 34, 58], dayT);
  for (let i = 0; i < 26; i++) {
    const x = 330 + i * 38 + Math.sin(i * 7.3) * 8;
    const h = 42 + ((i * 29) % 38);
    drawPine(ctx, x, VIEW.waterline + 4, h);
  }
  for (let i = 0; i < 7; i++) drawPine(ctx, 12 + i * 34, VIEW.waterline + 6, 58 + (i % 3) * 16);
}

function drawPine(ctx, x, baseY, h) {
  ctx.fillRect(x - 2, baseY - h * 0.22, 4, h * 0.22);
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.42 - tier * 0.10);
    const y = baseY - h * 0.16 - tier * h * 0.26;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h * 0.38);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawWater(ctx, state, time) {
  const dayT = state.dayT;
  const grad = ctx.createLinearGradient(0, VIEW.waterline, 0, VIEW.height);
  grad.addColorStop(0, mixColor([250, 170, 115], [205, 110, 105], dayT));
  grad.addColorStop(0.18, mixColor([90, 130, 180], [60, 70, 140], dayT));
  grad.addColorStop(0.55, mixColor([35, 95, 150], [28, 55, 115], dayT));
  grad.addColorStop(1, mixColor([18, 60, 105], [14, 36, 82], dayT));
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);
  ctx.fillStyle = state.spot.depthTint;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);

  // Sun glitter path.
  const sunX = 905;
  for (let i = 0; i < 90; i++) {
    const row = i / 90;
    const y = VIEW.waterline + 8 + row * 270;
    const spread = 26 + row * 150;
    const x = sunX + Math.sin(i * 12.9898) * spread + Math.sin(time * 1.6 + i) * 7;
    const w = 14 + row * 52 * (0.5 + 0.5 * Math.sin(i * 3.7 + time * 2.2));
    ctx.fillStyle = `rgba(255,${205 - Math.floor(row * 60)},130,${0.55 - row * 0.30})`;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(4, w / 2), 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moving ripple strokes.
  ctx.lineWidth = 2;
  for (let i = 0; i < 64; i++) {
    const y = VIEW.waterline + 14 + ((i * 47) % 272);
    const x = ((i * 211 + time * (10 + (i % 5) * 4)) % 1420) - 70;
    const w = 22 + (i % 4) * 14;
    ctx.strokeStyle = `rgba(210,240,255,${0.10 + (i % 3) * 0.05})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
    ctx.stroke();
  }

  // Fish shadows cruising under the surface.
  for (const s of state.shadows) {
    drawFishShadow(ctx, s.x, s.y, s.len, s.dir > 0 ? 0.06 : Math.PI - 0.06, 0.30);
  }

  // Lily pads and a lotus.
  const pads = [[520, 648, 34], [585, 668, 26], [1085, 655, 38], [1160, 628, 27], [760, 682, 30]];
  for (const [x, y, r] of pads) {
    ctx.fillStyle = '#2e7d5b';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - 3, r * 0.45, r * 0.15, -0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb7d5';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(1085 + i * 9, 640 - Math.abs(i) * -2, 8, 15, i * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath(); ctx.arc(1085, 642, 6, 0, Math.PI * 2); ctx.fill();

  // Reeds at the right bank and near the dock.
  drawReeds(ctx, 1215, 690, time, 9);
  drawReeds(ctx, 345, 700, time, 6);
}

function drawReeds(ctx, baseX, baseY, time, count) {
  for (let i = 0; i < count; i++) {
    const x = baseX + (i - count / 2) * 13 + Math.sin(i * 5.1) * 5;
    const h = 95 + ((i * 37) % 70);
    const sway = Math.sin(time * 1.1 + i * 1.7) * 7;
    ctx.strokeStyle = i % 2 ? '#2f7a52' : '#3f9a63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#7a4a22';
      ctx.beginPath();
      ctx.ellipse(x + sway, baseY - h - 12, 6, 20, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function rodTip(state) {
  const bend = state.rodBend || 0;
  return { x: 372 - bend * 26, y: 318 + bend * 58 };
}

export function drawDockAndAngler(ctx, state, time) {
  // Dock planks.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(0, 512, 330, 20);
  ctx.fillStyle = '#7a5230';
  for (let x = 4; x < 326; x += 42) ctx.fillRect(x, 508, 38, 12);
  ctx.strokeStyle = 'rgba(40,22,10,0.55)';
  ctx.lineWidth = 2;
  for (let x = 42; x < 330; x += 42) { ctx.beginPath(); ctx.moveTo(x, 508); ctx.lineTo(x, 532); ctx.stroke(); }
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(52, 532, 18, 120);
  ctx.fillRect(268, 532, 18, 132);
  ctx.fillStyle = 'rgba(255,190,120,0.25)';
  ctx.fillRect(52, 640, 18, 5);
  ctx.fillRect(268, 652, 18, 5);

  // Lantern on a post, glowing as dusk falls.
  const glow = 0.35 + state.dayT * 0.65;
  const lg = ctx.createRadialGradient(66, 452, 4, 66, 452, 95);
  lg.addColorStop(0, `rgba(255,214,140,${0.75 * glow})`);
  lg.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-40, 350, 220, 210);
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(62, 462, 8, 50);
  ctx.fillStyle = '#2c1c0c';
  ctx.fillRect(50, 428, 32, 8);
  ctx.fillStyle = `rgba(255,${205 + Math.floor(Math.sin(time * 9) * 18)},130,1)`;
  ctx.fillRect(54, 436, 24, 28);
  ctx.strokeStyle = '#2c1c0c';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 436, 24, 28);

  // Bucket and tackle box.
  ctx.fillStyle = '#3f7f9a';
  ctx.beginPath();
  ctx.moveTo(118, 478); ctx.lineTo(158, 478); ctx.lineTo(152, 510); ctx.lineTo(124, 510); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2b5a6e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(138, 478, 20, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#b8e6f2';
  ctx.beginPath(); ctx.ellipse(138, 478, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a63d2a';
  ctx.fillRect(238, 486, 56, 24);
  ctx.fillStyle = '#c65a3a';
  ctx.fillRect(238, 486, 56, 8);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(260, 494, 12, 8);

  drawAngler(ctx, state, time);
}

function drawAngler(ctx, state, time) {
  const bob = Math.sin(time * 1.6) * 2;
  const lean = (state.rodBend || 0) * 10;
  const hipX = 205 + lean * 0.4, hipY = 468 + bob * 0.4;
  const shoulderX = 218 + lean, shoulderY = 402 + bob;
  ctx.lineCap = 'round';

  // Legs and boots, seated on a crate.
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(176, 472, 58, 38);
  ctx.strokeStyle = 'rgba(60,35,15,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(176, 472, 58, 38);
  ctx.beginPath(); ctx.moveTo(176, 491); ctx.lineTo(234, 491); ctx.stroke();
  ctx.strokeStyle = '#33526e';
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(252, 486); ctx.lineTo(258, 522); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX - 8, hipY + 4); ctx.lineTo(228, 494); ctx.lineTo(226, 524); ctx.stroke();
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(246, 518, 30, 11);
  ctx.fillRect(214, 520, 30, 11);

  // Jacket torso.
  ctx.strokeStyle = '#c6532e';
  ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(shoulderX, shoulderY); ctx.stroke();
  ctx.strokeStyle = '#e8763f';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(hipX + 6, hipY - 8); ctx.lineTo(shoulderX + 6, shoulderY + 4); ctx.stroke();

  // Head, cap and scarf.
  const headX = shoulderX + 8, headY = shoulderY - 34;
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(headX, headY, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(headX - 3, headY - 6, 20, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#2e6e5e';
  ctx.beginPath(); ctx.arc(headX, headY - 9, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(headX + 8, headY - 13, 30, 7);
  ctx.fillStyle = '#1c2430';
  ctx.beginPath(); ctx.arc(headX + 11, headY + 1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(headX + 12, headY + 8, 7, 0.2, 1.5); ctx.stroke();
  ctx.fillStyle = 'rgba(240,120,90,0.55)';
  ctx.beginPath(); ctx.arc(headX + 15, headY + 7, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(shoulderX - 4, shoulderY - 12); ctx.quadraticCurveTo(shoulderX + 22, shoulderY - 4, shoulderX + 10, shoulderY + 16); ctx.stroke();

  // Arms reaching to the rod grip.
  const gripX = 292 + lean, gripY = 408 + bob + (state.rodBend || 0) * 22;
  ctx.strokeStyle = '#c6532e';
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(shoulderX, shoulderY + 6); ctx.quadraticCurveTo(262, 428, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(shoulderX - 6, shoulderY + 14); ctx.quadraticCurveTo(250, 448, gripX - 26, gripY + 22); ctx.stroke();
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(gripX, gripY, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 26, gripY + 22, 8, 0, Math.PI * 2); ctx.fill();

  // Rod: a tapered curve that bends under load.
  const tip = rodTip(state);
  const bend = state.rodBend || 0;
  ctx.strokeStyle = '#4a2f18';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 30);
  ctx.quadraticCurveTo(lerp(gripX, tip.x, 0.55), lerp(gripY, tip.y, 0.55) - 26 + bend * 30, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 28);
  ctx.quadraticCurveTo(lerp(gripX, tip.x, 0.55), lerp(gripY, tip.y, 0.55) - 28 + bend * 30, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9d4e0';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6a7a';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 16, 5, 0, Math.PI * 2); ctx.fill();
  state.grip = { x: gripX, y: gripY };
}

export function drawFireflies(ctx, time, dayT) {
  if (dayT < 0.35) return;
  for (let i = 0; i < 26; i++) {
    const x = 320 + ((i * 137 + Math.sin(time * 0.7 + i * 2.1) * 40) % 900);
    const y = 430 + ((i * 61) % 190) + Math.sin(time * 1.3 + i) * 12;
    const a = (0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + i * 1.3))) * Math.min(1, (dayT - 0.35) * 2);
    ctx.fillStyle = `rgba(255,240,160,${a})`;
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,240,160,${a * 0.25})`;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  }
}
