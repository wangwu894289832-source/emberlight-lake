// Interface: HUD, spot tabs, tension and power gauges, catch card, log and shop panels.

import { VIEW, SPOTS, RODS, BAITS, DAY_SECONDS } from './config.js';
import { drawFish } from './fish-art.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(24,20,44,0.82)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,214,150,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function button(ctx, state, x, y, w, h, id, label, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  roundRect(ctx, x, y, w, h, 11);
  ctx.fillStyle = opts.disabled ? 'rgba(90,90,110,0.55)'
    : opts.active ? '#e8763f' : hover ? 'rgba(255,190,120,0.92)' : 'rgba(38,32,66,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,224,170,0.75)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = opts.active || hover ? '#2c1608' : '#ffe9c9';
  ctx.font = `700 ${opts.font || 17}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  if (!opts.disabled) state.buttons.push({ x, y, w, h, id });
}

export function drawHud(ctx, state) {
  // Top bar.
  panel(ctx, 14, 12, 1252, 64, 'rgba(22,18,42,0.78)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '800 27px Georgia, serif';
  ctx.fillText('Emberlight Lake', 32, 36);
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} · ${state.spot.name}`, 34, 60);

  // Sun timer: a track with a sinking sun.
  const tx = 330, tw = 210;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, tx, 34, tw, 10, 5); ctx.fill();
  const frac = Math.max(0, state.timeLeft / DAY_SECONDS);
  const tg = ctx.createLinearGradient(tx, 0, tx + tw, 0);
  tg.addColorStop(0, '#ff9a5c'); tg.addColorStop(1, '#ffd166');
  ctx.fillStyle = tg;
  roundRect(ctx, tx, 34, tw * frac, 10, 5); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(tx + tw * frac, 39, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(state.timeLeft > 0 ? `${Math.ceil(state.timeLeft)}s of light` : 'Dusk', tx + 4, 62);

  const stats = [
    ['🪙', `${state.coins}`, 'coins'],
    ['🐟', `${state.caughtCount}`, 'caught'],
    ['🧺', `$${state.basketValue}`, 'in basket'],
  ];
  let sx = 590;
  for (const [icon, value, label] of stats) {
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(icon, sx, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(value, sx + 34, 38);
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(label, sx + 35, 61);
    sx += 132;
  }
  button(ctx, state, 992, 22, 118, 44, 'shop', '🛒 Shop  B');
  button(ctx, state, 1122, 22, 118, 44, 'log', '📖 Log  L');

  // Spot tabs under the top bar.
  SPOTS.forEach((spot, i) => {
    button(ctx, state, 356 + i * 196, 86, 184, 38, `spot:${i}`,
      `${i + 1} · ${spot.name}`, { active: i === state.spotIndex, font: 15 });
  });
  ctx.fillStyle = 'rgba(255,240,214,0.92)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.spot.hint, 650, 140);

  // Message banner.
  if (state.message && state.mode !== 'caught') {
    ctx.font = '800 30px system-ui, sans-serif';
    const w = Math.min(860, ctx.measureText(state.message).width + 64);
    panel(ctx, (VIEW.width - w) / 2, 152, w, state.subMessage ? 78 : 54, 'rgba(30,22,52,0.80)');
    ctx.fillStyle = '#fff3da';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, VIEW.width / 2, state.subMessage ? 180 : 180);
    if (state.subMessage) {
      ctx.fillStyle = '#d9cdf2';
      ctx.font = '600 17px system-ui, sans-serif';
      ctx.fillText(state.subMessage, VIEW.width / 2, 208);
    }
  }

  drawHint(ctx, state);
  if (state.mode === 'aim' && state.charging) drawPower(ctx, state);
  if (state.mode === 'reeling') drawTension(ctx, state);
  if (state.mode === 'bite') drawBitePrompt(ctx, state);
}

function drawHint(ctx, state) {
  const hints = {
    aim: 'Move mouse to aim · HOLD mouse or SPACE to charge · release to cast',
    flying: 'Nice cast…',
    waiting: 'Watch the bobber — tiny dips are nibbles. Wait for the big splash!',
    bite: 'NOW! Click or press SPACE to set the hook!',
    reeling: 'HOLD to reel, RELEASE when tension hits red — read the fish, do not mash',
    caught: 'Click or press SPACE to keep fishing',
    escaped: 'Click or press SPACE to cast again',
    dayend: 'The light is gone. Sell the basket and start a new day.',
  };
  const text = hints[state.mode] || '';
  if (!text) return;
  ctx.font = '700 18px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 48;
  panel(ctx, (VIEW.width - w) / 2, 664, w, 42, 'rgba(20,16,40,0.78)');
  ctx.fillStyle = '#ffe9c9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.width / 2, 686);
}

function drawPower(ctx, state) {
  const x = 440, y = 600, w = 400, h = 26;
  panel(ctx, x - 16, y - 40, w + 32, 84);
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x, y - 18);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#7fd4a8'); g.addColorStop(0.65, '#ffd166'); g.addColorStop(1, '#ff6b4a');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w * state.power, h, 8); ctx.fill();
  // Sweet spot marker: deep water lives past 70%.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * 0.70 - 2, y - 5, 4, h + 10);
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('deep water →', x + w * 0.70 + 8, y - 18);
}

function drawTension(ctx, state) {
  const x = 390, y = 566, w = 500, h = 30;
  panel(ctx, x - 18, y - 46, w + 36, 104);
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION', x, y - 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.tension > 0.82 ? '#ff8a70' : state.tension < 0.18 ? '#9fd8ff' : '#a8e6b0';
  ctx.fillText(state.tension > 0.82 ? 'EASE OFF!' : state.tension < 0.18 ? 'TOO SLACK!' : 'STEADY…', x + w, y - 22);
  // Zones: slack / safe / danger.
  const zones = [[0, 0.18, '#4a90c9'], [0.18, 0.68, '#58b368'], [0.68, 0.86, '#e8b93e'], [0.86, 1, '#e04a3a']];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x + w * a, y, w * (b - a), h);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.strokeRect(x, y, w, h);
  const nx = x + w * Math.min(1, Math.max(0, state.tension));
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  // Fish stamina.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y + h + 12, w, 12, 6); ctx.fill();
  ctx.fillStyle = '#7fd4e8';
  roundRect(ctx, x, y + h + 12, w * Math.max(0, state.fishStamina), 12, 6); ctx.fill();
  ctx.fillStyle = '#d9cdf2';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('fish stamina', x, y + h + 38);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.max(0, state.fishDistance).toFixed(1)} m to the dock`, x + w, y + h + 38);
}

function drawBitePrompt(ctx, state) {
  const pulse = 1 + Math.sin(state.time * 14) * 0.12;
  ctx.save();
  ctx.translate(state.bobber.x, state.bobber.y - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffcf3f';
  ctx.strokeStyle = '#8a4a12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a2c08';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 2);
  ctx.restore();
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const x = 740, y = 196, w = 430, h = 300;
  panel(ctx, x, y, w, h, 'rgba(26,20,50,0.92)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('★'.repeat(c.species.rarity) + '  ' + ['Common', 'Common', 'Fine', 'Rare', 'Epic', 'Legendary'][c.species.rarity], x + w / 2, y + 34);
  drawFish(ctx, x + w / 2, y + 122, 205, -0.08, c.species, { wiggle: state.time * 7 });
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px Georgia, serif';
  ctx.fillText(c.species.name, x + w / 2, y + 196);
  ctx.fillStyle = '#d9cdf2';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg · worth $${c.value}`, x + w / 2, y + 232);
  ctx.fillStyle = '#a8e6b0';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`Catch #${state.caughtCount} · basket now $${state.basketValue}`, x + w / 2, y + 264);
}

export function drawShopPanel(ctx, state) {
  const x = 806, y = 92, w = 448, h = 556;
  panel(ctx, x, y, w, h, 'rgba(24,20,48,0.94)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '800 26px Georgia, serif';
  ctx.fillText(state.panel === 'shop' ? '🛒 Tackle Shop' : '📖 Catch Log', x + 24, y + 36);
  button(ctx, state, x + w - 58, y + 14, 42, 42, 'close-panel', '✕', { font: 19 });
  ctx.textAlign = 'left';

  // Basket list: what the day was worth.
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(`TODAY'S BASKET — ${state.basket.length} fish`, x + 24, y + 76);
  let ly = y + 104;
  const rows = state.basket.slice(-7);
  if (rows.length === 0) {
    ctx.fillStyle = '#9a8fc0';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText('Nothing yet — the lake is waiting.', x + 24, ly);
    ly += 28;
  }
  for (const c of rows) {
    drawFish(ctx, x + 52, ly, 62, 0, c.species, { wiggle: 1 });
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(c.species.name, x + 96, ly - 8);
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`${c.kg.toFixed(2)} kg · ${'★'.repeat(c.species.rarity)}`, x + 96, ly + 13);
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`$${c.value}`, x + w - 24, ly);
    ctx.textAlign = 'left';
    ly += 44;
  }
  ctx.strokeStyle = 'rgba(255,214,150,0.4)';
  ctx.beginPath(); ctx.moveTo(x + 24, ly - 8); ctx.lineTo(x + w - 24, ly - 8); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('Day total', x + 24, ly + 16);
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'right';
  ctx.fillText(`$${state.basketValue}`, x + w - 24, ly + 16);
  ctx.textAlign = 'left';
  button(ctx, state, x + 24, ly + 36, w - 48, 44, 'sell-all',
    state.basket.length ? `Sell all fish  +$${state.basketValue}` : 'Basket is empty',
    { disabled: state.basket.length === 0 });
  ctx.textAlign = 'left';

  if (state.panel === 'shop') {
    let uy = ly + 104;
    const nextRod = RODS[state.rodTier + 1];
    const nextBait = BAITS[state.baitTier + 1];
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText('UPGRADES', x + 24, uy);
    uy += 16;
    const upgradeRow = (label, current, next, id) => {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillText(`${label}: ${current}`, x + 24, uy + 20);
      if (next) {
        button(ctx, state, x + w - 168, uy, 144, 42, id, `${next.name} $${next.price}`,
          { disabled: state.coins < next.price, font: 14 });
      } else {
        ctx.fillStyle = '#a8e6b0';
        ctx.font = '700 15px system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('MAX', x + w - 24, uy + 20);
        ctx.textAlign = 'left';
      }
      ctx.textAlign = 'left';
      uy += 54;
    };
    upgradeRow('Rod', RODS[state.rodTier].name, nextRod, 'buy-rod');
    upgradeRow('Bait', BAITS[state.baitTier].name, nextBait, 'buy-bait');
    ctx.fillStyle = '#9a8fc0';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`Coins: 🪙 ${state.coins} · better gear = farther casts,`, x + 24, uy + 8);
    ctx.fillText('safer tension, rarer fish.', x + 24, uy + 28);
  } else {
    ctx.fillStyle = '#9a8fc0';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(`Best catch today: ${state.bestCatch ? `${state.bestCatch.species.name} $${state.bestCatch.value}` : '—'}`, x + 24, ly + 104);
    ctx.fillText('Sell at the shop (B) before dusk, or keep', x + 24, ly + 130);
    ctx.fillText('fishing — the basket sells itself at day end.', x + 24, ly + 152);
  }
}

export function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(16,12,36,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = 390, y = 168, w = 500, h = 360;
  panel(ctx, x, y, w, h, 'rgba(26,20,52,0.96)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '800 38px Georgia, serif';
  ctx.fillText(`Day ${state.day} at Emberlight`, x + w / 2, y + 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(`🐟 ${state.dayCaught} fish caught`, x + w / 2, y + 118);
  ctx.fillText(`🧺 Basket sold for $${state.dayEarned}`, x + w / 2, y + 158);
  ctx.fillText(`🪙 Coins: ${state.coins}`, x + w / 2, y + 198);
  if (state.bestCatch) {
    drawFish(ctx, x + w / 2, y + 248, 170, 0, state.bestCatch.species, { wiggle: 2 });
    ctx.fillStyle = '#d9cdf2';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(`Best: ${state.bestCatch.species.name} · ${state.bestCatch.kg.toFixed(2)} kg · $${state.bestCatch.value}`, x + w / 2, y + 292);
  }
  button(ctx, state, x + 110, y + h - 66, w - 220, 48, 'next-day', '☀ Start next day');
}
