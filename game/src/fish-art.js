// Fish art: painted sprites (game/assets/fish/) when loaded, with the
// procedural drawing below as fallback. Sprites face left; the procedural
// fish faces right, so flip:true (head left) draws the sprite unmirrored.
import { getSprite } from './sprites.js';

function bodyPath(ctx, len, depth, shape) {
  const h = depth / 2;
  ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.22, -h, len * 0.22, -h * 0.85, len / 2, -h * 0.08);
    ctx.bezierCurveTo(len * 0.3, h * 0.55, -len * 0.2, h, -len / 2, 0);
  } else if (shape === 'deep') {
    // Deep-bodied: high back, blunt head, tucked belly.
    ctx.moveTo(-len / 2, -h * 0.06);
    ctx.bezierCurveTo(-len * 0.34, -h * 1.12, len * 0.05, -h * 1.22, len * 0.34, -h * 0.72);
    ctx.bezierCurveTo(len * 0.46, -h * 0.42, len / 2, -h * 0.12, len / 2, h * 0.05);
    ctx.bezierCurveTo(len * 0.34, h * 0.82, -len * 0.18, h * 1.08, -len * 0.40, h * 0.42);
    ctx.bezierCurveTo(-len * 0.47, h * 0.2, -len / 2, h * 0.06, -len / 2, -h * 0.06);
  } else if (shape === 'round') {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.3, -h * 1.05, len * 0.16, -h * 1.05, len * 0.4, -h * 0.5);
    ctx.bezierCurveTo(len * 0.5, -h * 0.2, len / 2, h * 0.12, len * 0.42, h * 0.42);
    ctx.bezierCurveTo(len * 0.18, h, -len * 0.28, h * 0.95, -len / 2, 0);
  } else {
    // Streamlined trout-like body: pointed snout, deepest just behind the gill.
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.3, -h * 0.78, -len * 0.02, -h, len * 0.28, -h * 0.72);
    ctx.bezierCurveTo(len * 0.42, -h * 0.5, len / 2, -h * 0.16, len / 2, 0);
    ctx.bezierCurveTo(len * 0.44, h * 0.34, len * 0.2, h * 0.78, -len * 0.08, h * 0.88);
    ctx.bezierCurveTo(-len * 0.3, h * 0.8, -len * 0.44, h * 0.4, -len / 2, 0);
  }
  ctx.closePath();
}

// A translucent fin membrane with radiating rays, drawn from a root point.
function fin(ctx, rootX, rootY, pts, color, alpha, rayColor) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(rootX, rootY);
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[(i + 1) % pts.length];
    ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = alpha * 0.75;
  ctx.strokeStyle = rayColor;
  ctx.lineWidth = Math.max(0.8, Math.abs(pts[0][0] - rootX) * 0.02);
  for (const [x, y] of pts) {
    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo((rootX + x) / 2, (rootY + y) / 2, x, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFish(ctx, x, y, len, angle, species, opts = {}) {
  const sprite = getSprite(`fish/${species.id}`);
  if (sprite) {
    const iw = sprite.naturalWidth || sprite.width;
    const ih = sprite.naturalHeight || sprite.height;
    const h = len * (ih / iw);
    const wag = Math.sin(opts.wiggle || 0) * 0.045;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + wag);
    if (!opts.flip) ctx.scale(-1, 1);
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    ctx.drawImage(sprite, -len / 2, -h / 2, len, h);
    ctx.restore();
    return;
  }
  const flip = opts.flip ? -1 : 1;
  const wiggle = opts.wiggle || 0;
  const depth = len * (species.shape === 'deep' ? 0.50 : species.shape === 'round' ? 0.44
    : species.shape === 'eel' ? 0.19 : species.shape === 'long' ? 0.29 : 0.33);
  const wag = Math.sin(wiggle) * len * 0.055;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);

  // Forked tail fin, translucent with rays — sized like a real caudal fin.
  const tx = -len * 0.46, tw = len * 0.20, th = depth * 0.74;
  fin(ctx, tx, 0, [
    [tx - tw * 0.55, -th * 0.72 + wag],
    [tx - tw, -th + wag],
    [tx - tw * 0.52, wag * 0.55],
    [tx - tw, th + wag],
    [tx - tw * 0.55, th * 0.72 + wag],
  ], species.fin, 0.92, 'rgba(255,240,220,0.55)');

  // Dorsal fin along the back, and a smaller anal fin underneath.
  fin(ctx, -len * 0.14, -depth * 0.34, [
    [-len * 0.08, -depth * 0.60],
    [len * 0.04, -depth * 0.64],
    [len * 0.17, -depth * 0.38],
  ], species.fin, 0.88, 'rgba(255,240,220,0.45)');
  fin(ctx, -len * 0.12, depth * 0.34, [
    [-len * 0.05, depth * 0.56],
    [len * 0.08, depth * 0.50],
    [len * 0.14, depth * 0.32],
  ], species.fin, 0.8, 'rgba(255,240,220,0.4)');

  // Body: dark back shading into a pale belly, with a warm sunset rim on top.
  const grad = ctx.createLinearGradient(0, -depth * 0.62, 0, depth * 0.62);
  grad.addColorStop(0, species.fin);
  grad.addColorStop(0.30, species.body);
  grad.addColorStop(0.68, species.body);
  grad.addColorStop(1, species.belly);
  bodyPath(ctx, len, depth, species.shape);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  bodyPath(ctx, len, depth, species.shape);
  ctx.clip();

  // Sunset sheen sweeping over the flank.
  const sheen = ctx.createLinearGradient(-len * 0.4, -depth, len * 0.45, depth * 0.4);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.45, 'rgba(255,226,180,0.38)');
  sheen.addColorStop(0.62, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(1, 'rgba(20,30,70,0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-len / 2, -depth, len, depth * 2);

  // Markings by species.
  ctx.fillStyle = species.stripe;
  if (species.id === 'perch' || species.id === 'carp') {
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 5; i++) {
      const sx = -len * 0.32 + i * len * 0.145;
      ctx.beginPath();
      ctx.ellipse(sx, -depth * 0.05, len * 0.030, depth * 0.58, 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'trout' || species.id === 'koi') {
    const spots = [[-0.34, -0.16, 0.030], [-0.22, 0.10, 0.040], [-0.10, -0.24, 0.034],
      [0.02, 0.02, 0.046], [0.12, -0.18, 0.030], [0.22, 0.10, 0.026], [-0.28, 0.24, 0.026],
      [0.06, 0.26, 0.030], [-0.16, -0.02, 0.024], [0.18, -0.34, 0.022]];
    ctx.globalAlpha = species.id === 'koi' ? 0.88 : 0.5;
    for (const [px, py, pr] of spots) {
      ctx.beginPath();
      const prr = species.id === 'trout' ? pr * 0.62 : pr;
      ctx.ellipse(px * len, py * depth, prr * len, prr * len * 0.78, px * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (species.id === 'trout') {
      // Rainbow flank band.
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ff9d7a';
      ctx.beginPath();
      ctx.ellipse(-len * 0.02, depth * 0.02, len * 0.42, depth * 0.17, -0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'sturgeon') {
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 6; i++) {
      const sx = -len * 0.34 + i * len * 0.13;
      ctx.beginPath();
      ctx.moveTo(sx, -depth * 0.28);
      ctx.lineTo(sx + len * 0.045, 0);
      ctx.lineTo(sx, depth * 0.28);
      ctx.lineTo(sx - len * 0.028, 0);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.id === 'eel' || species.id === 'minnow') {
    ctx.globalAlpha = 0.55;
    ctx.fillRect(-len / 2, -depth * 0.09, len, depth * 0.18);
  }
  ctx.globalAlpha = 1;

  // Overlapping scale arcs, staggered rows, light catching the top edge.
  const sr = len * 0.038;
  ctx.lineWidth = Math.max(0.9, len * 0.008);
  for (let row = -2; row <= 2; row++) {
    for (let i = 0; i < 9; i++) {
      const sx = -len * 0.40 + i * len * 0.098 + (row % 2 ? sr * 0.9 : 0);
      const sy = row * depth * 0.21;
      ctx.strokeStyle = 'rgba(60,35,25,0.09)';
      ctx.beginPath(); ctx.arc(sx, sy, sr, -0.5, 1.55); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath(); ctx.arc(sx, sy - sr * 0.22, sr * 0.92, -0.9, 0.7); ctx.stroke();
    }
  }

  // Lateral line.
  ctx.strokeStyle = 'rgba(255,244,220,0.32)';
  ctx.lineWidth = Math.max(1, len * 0.009);
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, depth * 0.02);
  ctx.quadraticCurveTo(0, -depth * 0.05, len * 0.30, -depth * 0.02);
  ctx.stroke();
  ctx.restore();

  // Body outline: warm rim light on the back, soft shadow under the belly.
  bodyPath(ctx, len, depth, species.shape);
  ctx.strokeStyle = 'rgba(255,205,150,0.65)';
  ctx.lineWidth = Math.max(1.2, len * 0.011);
  ctx.stroke();

  // Pectoral fin: a teardrop that rows with the swim cycle.
  const flap = Math.sin(wiggle * 1.3) * 0.3;
  ctx.save();
  ctx.translate(len * 0.16, depth * 0.16);
  ctx.rotate(0.85 + flap);
  fin(ctx, 0, 0, [
    [len * 0.08, -depth * 0.08],
    [len * 0.135, depth * 0.05],
    [len * 0.06, depth * 0.16],
  ], species.fin, 0.9, 'rgba(255,240,220,0.5)');
  ctx.restore();

  // Gill plate with a shaded crescent.
  ctx.strokeStyle = 'rgba(50,28,22,0.5)';
  ctx.lineWidth = Math.max(1.4, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.20, -depth * 0.02, depth * 0.46, -1.15, 1.15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.008);
  ctx.beginPath();
  ctx.arc(len * 0.23, -depth * 0.02, depth * 0.46, -1.0, 1.0);
  ctx.stroke();

  // Eye: golden iris, dark pupil, catchlight — sized like a real fish eye.
  const ex = len * 0.355, ey = -depth * 0.17, er = Math.max(2.6, len * 0.030);
  ctx.fillStyle = '#f7e8c8';
  ctx.beginPath(); ctx.arc(ex, ey, er * 1.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b5762a';
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141a24';
  ctx.beginPath(); ctx.arc(ex + er * 0.18, ey, er * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ex + er * 0.42, ey - er * 0.42, er * 0.30, 0, Math.PI * 2); ctx.fill();

  // Mouth with lips, slightly open on the fight.
  ctx.strokeStyle = 'rgba(70,32,26,0.85)';
  ctx.lineWidth = Math.max(1.4, len * 0.013);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(len * 0.498, depth * 0.015);
  ctx.quadraticCurveTo(len * 0.455, depth * 0.075, len * 0.415, depth * 0.055);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,190,0.55)';
  ctx.lineWidth = Math.max(1, len * 0.008);
  ctx.beginPath();
  ctx.moveTo(len * 0.49, depth * 0.10);
  ctx.quadraticCurveTo(len * 0.45, depth * 0.135, len * 0.42, depth * 0.11);
  ctx.stroke();

  // Snapjaw Chompfin: a cartoon underbite full of triangular teeth and an
  // angry brow — it looks like trouble before it starts chasing you.
  if (species.id === 'chompfin') {
    const jawY = depth * 0.16;
    ctx.fillStyle = '#7a1428';
    ctx.beginPath();
    ctx.moveTo(len * 0.30, jawY);
    ctx.quadraticCurveTo(len * 0.46, jawY + depth * 0.20, len * 0.505, jawY - depth * 0.02);
    ctx.quadraticCurveTo(len * 0.44, jawY - depth * 0.10, len * 0.32, jawY - depth * 0.04);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const tx2 = len * (0.335 + i * 0.028);
      const th2 = depth * (0.13 - Math.abs(i - 2.5) * 0.016);
      ctx.beginPath(); // upper teeth point down
      ctx.moveTo(tx2, jawY - depth * 0.05);
      ctx.lineTo(tx2 + len * 0.016, jawY - depth * 0.05);
      ctx.lineTo(tx2 + len * 0.008, jawY - depth * 0.05 + th2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); // lower teeth point up
      ctx.moveTo(tx2 + len * 0.006, jawY + depth * 0.10);
      ctx.lineTo(tx2 + len * 0.022, jawY + depth * 0.10);
      ctx.lineTo(tx2 + len * 0.014, jawY + depth * 0.10 - th2 * 0.8);
      ctx.closePath(); ctx.fill();
    }
    // Angry brow slanting over the eye.
    ctx.strokeStyle = '#5c1020';
    ctx.lineWidth = Math.max(2.4, len * 0.022);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - er * 1.7, ey - er * 2.1);
    ctx.lineTo(ex + er * 1.5, ey - er * 0.9);
    ctx.stroke();
    // Spiky dorsal ridge.
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 5; i++) {
      const sx = -len * 0.30 + i * len * 0.13;
      ctx.beginPath();
      ctx.moveTo(sx, -depth * 0.42);
      ctx.lineTo(sx + len * 0.045, -depth * 0.72);
      ctx.lineTo(sx + len * 0.09, -depth * 0.40);
      ctx.closePath(); ctx.fill();
    }
  }

  // Old Mossback: moss patches and a sleepy, ancient eye.
  if (species.id === 'mossback') {
    ctx.fillStyle = 'rgba(110,154,92,0.75)';
    for (const [px, py, pr] of [[-0.30, -0.30, 0.09], [-0.12, -0.38, 0.11], [0.06, -0.34, 0.09],
      [0.22, -0.28, 0.07], [-0.20, -0.18, 0.06]]) {
      ctx.beginPath();
      ctx.ellipse(px * len, py * depth, pr * len, pr * len * 0.45, px, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(30,50,34,0.8)';
    ctx.lineWidth = Math.max(2, len * 0.016);
    ctx.lineCap = 'round';
    ctx.beginPath(); // heavy eyelid
    ctx.moveTo(ex - er * 1.5, ey - er * 0.7);
    ctx.quadraticCurveTo(ex, ey - er * 1.5, ex + er * 1.5, ey - er * 0.7);
    ctx.stroke();
  }

  // Catfish whiskers (Old Mossback wears them longest).
  if (species.id === 'catfish' || species.id === 'mossback') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1.2, len * 0.010);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, s * depth * 0.08);
      ctx.quadraticCurveTo(len * 0.62, s * depth * 0.30, len * 0.72, s * depth * 0.20);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawFishShadow(ctx, x, y, len, angle, alpha = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, -len * 0.18, 0, len * 0.18);
  g.addColorStop(0, `rgba(8,30,58,${alpha})`);
  g.addColorStop(1, `rgba(8,30,58,${alpha * 0.45})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.bezierCurveTo(-len * 0.25, -len * 0.17, len * 0.25, -len * 0.15, len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.25, len * 0.15, -len * 0.25, len * 0.17, -len * 0.5, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, 0);
  ctx.lineTo(-len * 0.66, -len * 0.15);
  ctx.lineTo(-len * 0.58, 0);
  ctx.lineTo(-len * 0.66, len * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
