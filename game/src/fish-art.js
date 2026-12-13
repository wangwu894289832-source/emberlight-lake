// Procedural fish art: each species is drawn from its shape, colours and markings.

function bodyPath(ctx, len, depth, shape) {
  const h = depth / 2;
  ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.2, -h, len * 0.25, -h * 0.8, len / 2, 0);
    ctx.bezierCurveTo(len * 0.25, h * 0.8, -len * 0.2, h, -len / 2, 0);
  } else if (shape === 'deep') {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.28, -h * 1.15, len * 0.18, -h * 1.2, len / 2, -h * 0.1);
    ctx.bezierCurveTo(len * 0.3, h * 0.95, -len * 0.25, h * 1.1, -len / 2, 0);
  } else if (shape === 'round') {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.3, -h, len * 0.22, -h, len / 2, 0);
    ctx.bezierCurveTo(len * 0.22, h, -len * 0.3, h, -len / 2, 0);
  } else {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.25, -h * 0.85, len * 0.25, -h * 0.75, len / 2, 0);
    ctx.bezierCurveTo(len * 0.25, h * 0.75, -len * 0.25, h * 0.85, -len / 2, 0);
  }
  ctx.closePath();
}

export function drawFish(ctx, x, y, len, angle, species, opts = {}) {
  const flip = opts.flip ? -1 : 1;
  const wiggle = opts.wiggle || 0;
  const depth = len * (species.shape === 'deep' ? 0.52 : species.shape === 'round' ? 0.46
    : species.shape === 'eel' ? 0.20 : species.shape === 'long' ? 0.30 : 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);

  // Tail fin, wagging with the swim cycle.
  const wag = Math.sin(wiggle) * len * 0.10;
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -depth * 0.75 + wag, -len * 0.70, -depth * 0.85 + wag);
  ctx.quadraticCurveTo(-len * 0.58, wag * 0.4, -len * 0.70, depth * 0.85 + wag);
  ctx.quadraticCurveTo(-len * 0.62, depth * 0.75 + wag, -len * 0.42, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -depth * 0.38);
  ctx.quadraticCurveTo(len * 0.02, -depth * 0.95, len * 0.22, -depth * 0.40);
  ctx.quadraticCurveTo(0, -depth * 0.28, -len * 0.18, -depth * 0.38);
  ctx.fill();

  // Body with a light belly.
  const grad = ctx.createLinearGradient(0, -depth / 2, 0, depth / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  bodyPath(ctx, len, depth, species.shape);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.save();
  bodyPath(ctx, len, depth, species.shape);
  ctx.clip();

  // Markings by species.
  ctx.fillStyle = species.stripe;
  if (species.id === 'perch' || species.id === 'carp') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const sx = -len * 0.30 + i * len * 0.15;
      ctx.beginPath();
      ctx.ellipse(sx, 0, len * 0.035, depth * 0.55, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'trout' || species.id === 'koi') {
    ctx.globalAlpha = 0.8;
    const spots = [[-0.28, -0.12], [-0.08, 0.10], [0.10, -0.14], [0.26, 0.06], [-0.18, 0.16], [0.02, -0.02]];
    for (const [px, py] of spots) {
      ctx.beginPath();
      ctx.arc(px * len, py * depth * 2, len * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'sturgeon') {
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 6; i++) {
      const sx = -len * 0.34 + i * len * 0.13;
      ctx.beginPath();
      ctx.moveTo(sx, -depth * 0.30);
      ctx.lineTo(sx + len * 0.05, 0);
      ctx.lineTo(sx, depth * 0.30);
      ctx.lineTo(sx - len * 0.03, 0);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.id === 'eel') {
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-len / 2, -depth * 0.10, len, depth * 0.20);
  } else if (species.id === 'minnow') {
    ctx.globalAlpha = 0.7;
    ctx.fillRect(-len / 2, -depth * 0.08, len, depth * 0.16);
  }
  ctx.globalAlpha = 1;

  // Scale sheen arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.012);
  for (let row = -1; row <= 1; row++) {
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.30 + i * len * 0.12, row * depth * 0.26, len * 0.055, -0.6, 1.4);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Pectoral fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.08, depth * 0.22, len * 0.13, depth * 0.20, 0.7 + Math.sin(wiggle * 1.3) * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Gill curve, eye and mouth.
  ctx.strokeStyle = 'rgba(40,25,20,0.45)';
  ctx.lineWidth = Math.max(1.2, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, depth * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.36, -depth * 0.14, len * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2430';
  ctx.beginPath(); ctx.arc(len * 0.375, -depth * 0.14, len * 0.026, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.385, -depth * 0.18, len * 0.010, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,25,0.8)';
  ctx.beginPath();
  ctx.arc(len * 0.47, depth * 0.06, len * 0.035, 0.4, 2.4);
  ctx.stroke();

  // Catfish whiskers.
  if (species.id === 'catfish') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1.2, len * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, s * depth * 0.08);
      ctx.quadraticCurveTo(len * 0.62, s * depth * 0.30, len * 0.72, s * depth * 0.22);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawFishShadow(ctx, x, y, len, angle, alpha = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = `rgba(10,35,60,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, len * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -len * 0.16);
  ctx.lineTo(-len * 0.68, len * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
