// Interface: HUD, spot tabs, tension and power gauges, catch card, log and shop panels.

import { VIEW, SPOTS, RODS, BAITS, CHUMS, DAY_SECONDS, CUT_LINE_COST, SPECIES, dayGoal, GOAL_BONUS, streakBonus, DUSK_SECONDS } from './config.js';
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

function panel(ctx, x, y, w, h, fill = 'rgba(30,24,54,0.78)') {
  ctx.save();
  // Soft drop shadow (drawn, so it works everywhere).
  roundRect(ctx, x, y + 8, w, h, 20);
  ctx.fillStyle = 'rgba(10,8,30,0.34)';
  ctx.fill();
  // Glassy vertical gradient over the base fill.
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = fill;
  ctx.fill();
  const sheen = ctx.createLinearGradient(0, y, 0, y + h);
  sheen.addColorStop(0, 'rgba(255,230,196,0.24)');
  sheen.addColorStop(0.4, 'rgba(255,226,190,0.04)');
  sheen.addColorStop(1, 'rgba(6,4,24,0.22)');
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = sheen;
  ctx.fill();
  // Warm double border: outer glow line, inner hairline.
  roundRect(ctx, x, y, w, h, 20);
  ctx.strokeStyle = 'rgba(255,214,160,0.6)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 16);
  ctx.strokeStyle = 'rgba(255,240,214,0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function button(ctx, state, x, y, w, h, id, label, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  roundRect(ctx, x, y + 3, w, h, Math.min(14, h / 2));
  ctx.fillStyle = 'rgba(8,6,26,0.35)';
  ctx.fill();
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  if (opts.disabled) { bg.addColorStop(0, 'rgba(110,108,128,0.55)'); bg.addColorStop(1, 'rgba(80,78,98,0.55)'); }
  else if (opts.danger) { bg.addColorStop(0, '#e84a3a'); bg.addColorStop(1, '#b02a1c'); }
  else if (opts.primary) { bg.addColorStop(0, '#ffcf7a'); bg.addColorStop(1, '#eda63e'); }
  else if (opts.active) { bg.addColorStop(0, '#f0a05c'); bg.addColorStop(1, '#dd7c42'); }
  else if (hover) { bg.addColorStop(0, 'rgba(255,206,146,0.96)'); bg.addColorStop(1, 'rgba(255,176,112,0.96)'); }
  else { bg.addColorStop(0, 'rgba(66,54,106,0.9)'); bg.addColorStop(1, 'rgba(42,34,76,0.9)'); }
  roundRect(ctx, x, y, w, h, Math.min(14, h / 2));
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = opts.active ? 'rgba(255,236,200,0.9)' : 'rgba(255,224,170,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Top highlight.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 2.5);
  ctx.lineTo(x + w - 12, y + 2.5);
  ctx.stroke();
  ctx.fillStyle = opts.danger ? '#ffffff' : opts.primary || opts.active || hover ? '#3a2008' : '#ffe9c9';
  ctx.font = `700 ${opts.font || 17}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  if (!opts.disabled) state.buttons.push({ x, y, w, h, id });
}

// Hand-drawn HUD icons (no emoji font dependence).
function drawStatIcon(ctx, kind, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'coin') {
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, 14);
    g.addColorStop(0, '#ffeeb0');
    g.addColorStop(0.65, '#f2c14e');
    g.addColorStop(1, '#c98f1e');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9a6a14';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a5c10';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 1);
  } else if (kind === 'fish') {
    const g = ctx.createLinearGradient(0, -10, 0, 10);
    g.addColorStop(0, '#8fd0e8');
    g.addColorStop(1, '#3f83bd');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.bezierCurveTo(-4, -9, 8, -8, 15, 0);
    ctx.bezierCurveTo(8, 8, -4, 9, -13, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, 0); ctx.lineTo(-19, -8); ctx.lineTo(-17, 0); ctx.lineTo(-19, 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(9, -2, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2430';
    ctx.beginPath(); ctx.arc(9.6, -2, 1.4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#d9a45c';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -2, 11, Math.PI, Math.PI * 2); ctx.stroke();
    const g = ctx.createLinearGradient(0, -4, 0, 14);
    g.addColorStop(0, '#e0aa5e');
    g.addColorStop(1, '#a87434');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-14, -3); ctx.lineTo(14, -3); ctx.lineTo(10, 13); ctx.lineTo(-10, 13);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,70,26,0.75)';
    ctx.lineWidth = 1.6;
    for (const gx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(gx, -3); ctx.lineTo(gx * 0.72, 13); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-12.4, 5); ctx.lineTo(12.4, 5); ctx.stroke();
  }
  ctx.restore();
}

export function drawHud(ctx, state) {
  // Top bar.
  panel(ctx, 14, 12, 1252, 64, 'rgba(28,22,52,0.74)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '800 27px Georgia, serif';
  ctx.fillText('Emberlight Lake', 32, 36);
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} · ${state.spot.name} · ${state.timeLeft <= DUSK_SECONDS ? 'DUSK BITE +rare' : 'golden hour'}`, 34, 60);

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
    ['coin', `${state.coins}`, 'coins'],
    ['fish', `${state.caughtCount}`, 'caught'],
    ['basket', `$${state.basketValue}`, 'in basket'],
  ];
  let sx = 590;
  for (const [icon, value, label] of stats) {
    // Stat chip background.
    roundRect(ctx, sx - 10, 20, 122, 48, 12);
    ctx.fillStyle = 'rgba(255,226,190,0.10)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,190,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawStatIcon(ctx, icon, sx + 13, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(value, sx + 34, 38);
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(label, sx + 35, 61);
    sx += 132;
  }
  button(ctx, state, 992, 22, 118, 44, 'shop', 'Shop  B');
  button(ctx, state, 1122, 22, 118, 44, 'log', 'Log  L');

  // Spot tabs under the top bar.
  SPOTS.forEach((spot, i) => {
    button(ctx, state, 356 + i * 196, 86, 184, 38, `spot:${i}`,
      `${i + 1} · ${spot.name}`, { active: i === state.spotIndex, font: 15 });
  });
  if (state.presentation !== 'cover') {
    ctx.fillStyle = 'rgba(255,240,214,0.92)';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.spot.hint, 650, 140);
  }

  // Message banner.
  if (state.message && state.mode !== 'caught' && state.mode !== 'alien' && state.mode !== 'mermaid') {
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

  drawQuestPanel(ctx, state);
  drawChumPanel(ctx, state);
  drawHint(ctx, state);
  if (state.mode === 'aim' && state.charging) drawPower(ctx, state);
  if (state.mode === 'reeling') drawTension(ctx, state);
  if (state.mode === 'bite') drawBitePrompt(ctx, state);
  if (state.mode === 'brawl' && state.brawl) drawBrawlPanel(ctx, state);
}

// Bottom-left progress stack: streak, species codex, daily goal.
// Every number is read from live game state.
function drawQuestPanel(ctx, state) {
  const x = 14, y = 528, w = 338, h = 124;
  panel(ctx, x, y, w, h, 'rgba(28,22,52,0.76)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const bar = (bx, by, bw, frac, c1, c2) => {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, bx, by, bw, 11, 5); ctx.fill();
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g;
    roundRect(ctx, bx, by, Math.max(11, bw * Math.min(1, frac)), 11, 5); ctx.fill();
  };
  // Streak row
  const nextBonus = streakBonus(state.streak + 1);
  ctx.fillStyle = state.streak >= 3 ? '#ffb347' : '#ffe9c9';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText(`STREAK ×${state.streak}`, x + 18, y + 24);
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(state.streak >= 2 ? `next fish +$${nextBonus} bonus` : 'land 3 in a row for bonuses', x + 150, y + 24);
  // Codex row
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(`CODEX ${state.codex.length}/${SPECIES.length} entries`, x + 18, y + 52);
  bar(x + 18, y + 64, w - 36, state.codex.length / SPECIES.length, '#3f83bd', '#7fd4e8');
  // Daily goal row
  const goal = dayGoal(state.day);
  const progress = state.daySoldValue + state.basketValue;
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(`DAILY GOAL $${Math.min(progress, goal)}/$${goal}${state.goalClaimed ? ' ✓ +' + GOAL_BONUS : ''}`, x + 18, y + 94);
  bar(x + 18, y + 106, w - 36, progress / goal, '#d95f2a', '#ffd166');
}

// Bottom-right chum panel: three tiers, stock, throw button, slick timer.
function drawChumPanel(ctx, state) {
  const x = 928, y = 528, w = 338, h = 124;
  panel(ctx, x, y, w, h, 'rgba(28,22,52,0.76)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText('CHUM', x + 16, y + 20);
  if (state.chumActive) {
    const ca = state.chumActive;
    ctx.fillStyle = '#a8e6b0';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${CHUMS[ca.tier].name} ${Math.ceil(ca.timer)}s`, x + w - 16, y + 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x + 16, y + 32, w - 32, 8, 4); ctx.fill();
    ctx.fillStyle = '#ffd166';
    roundRect(ctx, x + 16, y + 32, (w - 32) * Math.max(0, ca.timer / ca.total), 8, 4); ctx.fill();
  } else {
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('', x + 118, y + 20);
  }
  CHUMS.forEach((chum, i) => {
    const bx = x + 14 + i * 108;
    button(ctx, state, bx, y + 46, 100, 40, `chum-tier:${i}`,
      `${['Cornmeal', 'Shrimp', 'Gold Roe'][i]} ×${state.chumStock[i]}`,
      { active: i === state.chumTier, font: 13.5 });
  });
  const sel = CHUMS[state.chumTier];
  button(ctx, state, x + 14, y + 92, 196, 24, 'throw-chum',
    state.chumStock[state.chumTier] > 0 ? 'THROW CHUM  G' : `No ${sel.name} — shop B`,
    { disabled: state.chumStock[state.chumTier] <= 0, font: 14 });
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText(['bites +35%', 'bites +60%', 'bites +90%'][state.chumTier], x + 220, y + 98);
  ctx.fillText(['rare ×1.5', 'rare ×2.2', 'rare ×3.2'][state.chumTier], x + 220, y + 114);
}

// The Alien Spy choice: government bounty or mercy.
export function drawAlienChoice(ctx, state) {
  if (!state.alienChoice) return;
  const c = state.alienChoice.fish;
  const x = 612, y = 196, w = 478, h = 268;
  panel(ctx, x, y, w, h, 'rgba(24,36,40,0.9)');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#b5e6a8';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('ALIEN SPY CAUGHT!', x + w / 2, y + 36);
  ctx.fillStyle = '#d9f99d';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Trench coat · ray gun · TOP SECRET briefcase', x + w / 2, y + 68);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('He was doing recon in your lake. The government', x + w / 2, y + 96);
  ctx.fillText('has a standing bounty on off-world spies…', x + w / 2, y + 120);
  button(ctx, state, x + 28, y + 142, w - 56, 52, 'alien-sell',
    `1 · SELL TO GOVERNMENT  +$${c.value}`, { font: 19, primary: true });
  button(ctx, state, x + 28, y + 204, w - 56, 44, 'alien-free',
    '2 · Let him go (he owes you one)', { font: 16 });
}

// The Mermaid choice: release (coin flip) or a day of hunting help.
export function drawMermaidChoice(ctx, state) {
  if (!state.mermaidChoice) return;
  const x = 700, y = 186, w = 470, h = 292;
  panel(ctx, x, y, w, h, 'rgba(22,38,58,0.9)');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#9be8e0';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('MERMAID OF EMBERLIGHT', x + w / 2, y + 34);
  ctx.fillStyle = '#ffe3ec';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.font = '700 15.5px system-ui, sans-serif';
  ctx.fillText('"Release me — or let me hunt for you."', x + w / 2, y + 66);
  button(ctx, state, x + 26, y + 90, w - 52, 76, 'mermaid-release',
    '1 · RELEASE HER', { font: 20 });
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('50/50: she steals a fish from your basket…', x + w / 2, y + 148);
  ctx.fillText('or pities you and gifts a good one', x + w / 2, y + 170);
  button(ctx, state, x + 26, y + 190, w - 52, 76, 'mermaid-help',
    '2 · HUNT FOR ME TODAY', { font: 20, primary: true });
  ctx.fillStyle = '#6a4410';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('a random fish every ~14s until dusk', x + w / 2, y + 248);
}

function drawHint(ctx, state) {
  if (state.presentation === 'cover') return;
  const hints = {
    aim: 'HOLD mouse or SPACE to charge · release to cast · G throws chum',
    flying: 'Nice cast…',
    waiting: 'Watch the bobber — tiny dips are nibbles. Wait for the big splash!',
    bite: 'NOW! Click or press SPACE to set the hook!',
    reeling: 'HOLD to reel · RELEASE in the red · X or ✂ button cuts the line',
    chase: '⚠ SPACE / click to DODGE when it shakes — three dodges and it is yours!',
    brawl: '⚠ SPACE / click to DODGE his punches — three ducks and he cools off!',
    soaked: 'Old Mossback: 1 · Angler: 0 — climbing back onto the dock…',
    alien: '1 = sell him to the government · 2 = let him go',
    mermaid: '1 = release her (coin flip!) · 2 = she hunts for you today',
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
  const x = 390, y = 536, w = 500, h = 28;
  const danger = state.hooked && state.hooked.species.danger;
  panel(ctx, x - 18, y - 50, w + 36, danger === 'drag' ? 214 : 172);
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION', x, y - 28);
  // Status pill on the right — the needle below never covers it.
  const running = state.hooked && state.hooked.surge > 0;
  const status = state.tension > 0.82 ? 'EASE OFF!' : running ? 'IT RUNS!' : state.tension < 0.18 ? 'TOO SLACK!' : 'STEADY…';
  const statusColor = state.tension > 0.82 ? '#ff8a70' : running ? '#ffd166' : state.tension < 0.18 ? '#9fd8ff' : '#a8e6b0';
  ctx.font = '900 16px system-ui, sans-serif';
  const sw = ctx.measureText(status).width + 30;
  roundRect(ctx, x + w - sw, y - 44, sw, 30, 15);
  ctx.fillStyle = 'rgba(10,8,30,0.55)';
  ctx.fill();
  ctx.strokeStyle = statusColor;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = statusColor;
  ctx.textAlign = 'center';
  ctx.fillText(status, x + w - sw / 2, y - 28);
  // Zones: slack / safe / warning / danger, rounded and glossy.
  const zones = [[0, 0.18, '#3f83bd', '#5aa5d8'], [0.18, 0.68, '#3f9e57', '#63c47c'],
    [0.68, 0.86, '#d9a92e', '#f2cd58'], [0.86, 1, '#c93a2c', '#ef6350']];
  ctx.save();
  roundRect(ctx, x, y, w, h, 9);
  ctx.clip();
  for (const [a, b, dark, light] of zones) {
    const zg = ctx.createLinearGradient(0, y, 0, y + h);
    zg.addColorStop(0, light);
    zg.addColorStop(1, dark);
    ctx.fillStyle = zg;
    ctx.fillRect(x + w * a, y, w * (b - a) + 1, h);
  }
  // Filled portion glows; the rest dims.
  const fillW = w * Math.min(1, Math.max(0, state.tension));
  ctx.fillStyle = 'rgba(10,8,30,0.42)';
  ctx.fillRect(x + fillW, y, w - fillW, h);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x, y, w, h * 0.38);
  ctx.restore();
  roundRect(ctx, x, y, w, h, 9);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Zone ticks.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const t of [0.18, 0.68, 0.86]) ctx.fillRect(x + w * t - 1, y + 3, 2, h - 6);
  // Needle with a glowing tip.
  const nx = x + fillW;
  const ng = ctx.createRadialGradient(nx, y + h / 2, 2, nx, y + h / 2, 26);
  ng.addColorStop(0, 'rgba(255,255,255,0.85)');
  ng.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = ng;
  ctx.fillRect(nx - 28, y - 14, 56, h + 28);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 3); ctx.lineTo(nx - 8, y - 15); ctx.lineTo(nx + 8, y - 15); ctx.closePath(); ctx.fill();
  roundRect(ctx, nx - 3, y - 3, 6, h + 6, 3);
  ctx.fill();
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
  let rowY = y + h + 52;
  if (danger === 'drag') {
    // Drag meter: fill it and the angler goes swimming.
    ctx.textAlign = 'left';
    ctx.fillStyle = state.drag > 0.72 ? '#ff8a70' : '#ffd9a0';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText(state.drag > 0.72 ? '⚠ DRAG — YOU ARE SLIDING IN!' : 'DRAG — how close to a soaking', x, rowY + 8);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, rowY + 18, w, 14, 7); ctx.fill();
    const dg = ctx.createLinearGradient(x, 0, x + w, 0);
    dg.addColorStop(0, '#f2cd58'); dg.addColorStop(0.72, '#ef8a50'); dg.addColorStop(1, '#e83a2c');
    ctx.fillStyle = dg;
    if (state.drag > 0.01) { roundRect(ctx, x, rowY + 18, w * state.drag, 14, 7); ctx.fill(); }
    rowY += 42;
  }
  // The scissors: always available while reeling, flashing on danger fish.
  const flash = danger && Math.sin(state.time * 7) > 0;
  button(ctx, state, x + w - 252, rowY, 252, 40, 'cut-line',
    `✂ CUT LINE  X  ·  -$${CUT_LINE_COST}`, { danger: true, font: 17 });
  if (danger) {
    ctx.textAlign = 'left';
    ctx.fillStyle = flash ? '#ff8a70' : '#ffd9a0';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillText(danger === 'bite' ? '⚠ IT BITES!' : danger === 'diver' ? '⚠ NOT A FISH!' : danger === 'alien' ? 'ALIEN SPY!' : danger === 'mermaid' ? 'MERMAID!' : '⚠ IT DRAGS!', x, rowY + 21);
  }
}

// Dodge pips while the diver is swinging: three ducks and he cools off.
function drawBrawlPanel(ctx, state) {
  const b = state.brawl;
  const x = 440, y = 560, w = 400, h = 78;
  panel(ctx, x, y, w, h, 'rgba(48,20,28,0.88)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffb0a0';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('⚠ DODGE THE DIVER!', x + 22, y + 26);
  for (let i = 0; i < 3; i++) {
    const cx = x + w - 118 + i * 42, cy = y + 26;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = i < b.dodges ? '#a8e6b0' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,170,0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (i < b.dodges) {
      ctx.strokeStyle = '#1c4a26';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy); ctx.lineTo(cx - 2, cy + 6); ctx.lineTo(cx + 8, cy - 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('SPACE / click when he winds up — 3 ducks = $20 tip', x + 22, y + 56);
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
  // Golden aura behind the fish, sparkles for rare catches.
  const aura = ctx.createRadialGradient(x + w / 2, y + 122, 10, x + w / 2, y + 122, 185);
  aura.addColorStop(0, 'rgba(255,214,120,0.42)');
  aura.addColorStop(0.6, 'rgba(255,180,100,0.14)');
  aura.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(x + 20, y + 8, w - 40, 228);
  if (c.species.rarity >= 3) {
    ctx.fillStyle = 'rgba(255,236,170,0.9)';
    for (let i = 0; i < 14; i++) {
      const sx = x + 46 + ((i * 83) % (w - 92));
      const sy = y + 44 + ((i * 47) % 150);
      const r = 2 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(sx, sy - r * 2.2); ctx.lineTo(sx + r * 0.7, sy - r * 0.7);
      ctx.lineTo(sx + r * 2.2, sy); ctx.lineTo(sx + r * 0.7, sy + r * 0.7);
      ctx.lineTo(sx, sy + r * 2.2); ctx.lineTo(sx - r * 0.7, sy + r * 0.7);
      ctx.lineTo(sx - r * 2.2, sy); ctx.lineTo(sx - r * 0.7, sy - r * 0.7);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('★'.repeat(c.species.rarity) + '  ' + ['Common', 'Common', 'Fine', 'Rare', 'Epic', 'Legendary'][c.species.rarity], x + w / 2, y + 34);
  // Soft shadow under the fish.
  ctx.fillStyle = 'rgba(6,4,24,0.4)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 168, 108, 13, 0, 0, Math.PI * 2); ctx.fill();
  drawFish(ctx, x + w / 2, y + 122, 205, -0.08, c.species, { wiggle: state.time * 7 });
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px Georgia, serif';
  ctx.fillText(c.species.name, x + w / 2, y + 196);
  ctx.fillStyle = '#d9cdf2';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg · worth $${c.value}`, x + w / 2, y + 232);
  ctx.fillStyle = '#a8e6b0';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`Catch #${state.caughtCount} · basket now $${state.basketValue}`, x + w / 2, y + 258);
  ctx.fillStyle = '#ffb347';
  ctx.font = '800 15px system-ui, sans-serif';
  const tags = [`streak ×${state.streak}`];
  if (state.lastStreakBonus) tags.push(`+$${state.lastStreakBonus} bonus`);
  tags.push(state.lastWasNewSpecies ? `NEW species! codex ${state.codex.length}/${SPECIES.length}` : `codex ${state.codex.length}/${SPECIES.length}`);
  ctx.fillText(tags.join(' · '), x + w / 2, y + 284);
}

export function drawShopPanel(ctx, state) {
  const x = 806, y = 84, w = 448, h = 612;
  panel(ctx, x, y, w, h, 'rgba(24,20,48,0.94)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '800 26px Georgia, serif';
  ctx.fillText(state.panel === 'shop' ? 'Tackle Shop' : 'Catch Log', x + 24, y + 36);
  button(ctx, state, x + w - 58, y + 14, 42, 42, 'close-panel', 'X', { font: 19 });
  ctx.textAlign = 'left';

  // Basket list: what the day was worth.
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(`TODAY'S BASKET — ${state.basket.length} fish`, x + 24, y + 76);
  let ly = y + 104;
  const rows = state.basket.slice(-3);
  if (rows.length === 0) {
    ctx.fillStyle = '#9a8fc0';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText('Nothing yet — the lake is waiting.', x + 24, ly);
    ly += 28;
  }
  let rowIndex = 0;
  for (const c of rows) {
    // Alternating row card so each fish reads as its own line item.
    roundRect(ctx, x + 14, ly - 20, w - 28, 42, 10);
    ctx.fillStyle = rowIndex % 2 ? 'rgba(255,226,190,0.045)' : 'rgba(255,226,190,0.10)';
    ctx.fill();
    rowIndex += 1;
    drawFish(ctx, x + 66, ly, 56, 0, c.species, { wiggle: 1 });
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(c.species.name, x + 112, ly - 8);
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`${c.kg.toFixed(2)} kg · ${'★'.repeat(c.species.rarity)}`, x + 112, ly + 13);
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`$${c.value}`, x + w - 24, ly);
    ctx.textAlign = 'left';
    ly += 44;
  }
  if (state.basket.length > rows.length) {
    ctx.fillStyle = '#9a8fc0';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`…and ${state.basket.length - rows.length} more in the basket`, x + 24, ly - 2);
    ly += 20;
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
    // Chum (打窝) shelf: three tiers, pricier pulls richer fish.
    let cy = ly + 96;
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText('CHUM — scatter it (G), rare fish come', x + 24, cy);
    cy += 12;
    CHUMS.forEach((chum, i) => {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.fillText(`${chum.name} ×${state.chumStock[i]}`, x + 24, cy + 16);
      ctx.fillStyle = '#9a8fc0';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(chum.blurb, x + 24, cy + 34);
      button(ctx, state, x + w - 128, cy, 104, 38, `buy-chum:${i}`,
        `Buy $${chum.price}`, { disabled: state.coins < chum.price, font: 15 });
      ctx.textAlign = 'left';
      cy += 46;
    });
    let uy = cy + 12;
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
    ctx.fillText(`Coins: ${state.coins} · sell fish → buy chum → richer fish.`, x + 24, uy + 8);
  } else {
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(`SPECIES CODEX — ${state.codex.length}/${SPECIES.length}`, x + 24, ly + 100);
    ctx.font = '600 14px system-ui, sans-serif';
    SPECIES.forEach((sp, i) => {
      const seen = state.codex.includes(sp.id);
      ctx.fillStyle = seen ? '#a8e6b0' : '#6f6396';
      const cx = x + 24 + (i % 2) * 210;
      const cy = ly + 118 + Math.floor(i / 2) * 15.5;
      ctx.fillText(`${seen ? '✓' : '·'} ${seen ? sp.name : '???'} ${'★'.repeat(sp.rarity)}`, cx, cy);
    });
    ctx.fillStyle = '#9a8fc0';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`Best today: ${state.bestCatch ? `${state.bestCatch.species.name} $${state.bestCatch.value}` : '—'} · best streak ×${state.bestStreak}`, x + 24, ly + 252);
    const ds = state.dangerStats || { bites: 0, soaks: 0, cuts: 0, dodges: 0 };
    ctx.fillStyle = '#ffb0a0';
    ctx.fillText(`⚠ Snapjaw bites ${ds.bites} · dodges ${ds.dodges} · dragged in ${ds.soaks} · lines cut ${ds.cuts}`, x + 24, ly + 274);
    const dv = state.diverStats || { landed: 0, punched: 0, dodges: 0 };
    ctx.fillStyle = '#9fd8ff';
    ctx.fillText(`⚠ Divers hooked ${dv.landed} · punches ducked ${dv.dodges} · decked ${dv.punched}`, x + 24, ly + 296);
    const ws = state.wonderStats || { aliens: 0, sold: 0, mermaids: 0, helped: 0, gifts: 0, robbed: 0, chumThrown: 0 };
    ctx.fillStyle = '#b5e6a8';
    ctx.fillText(`Alien spies ${ws.aliens} · sold to govt ${ws.sold} · chum thrown ${ws.chumThrown}`, x + 24, ly + 318);
    ctx.fillStyle = '#9be8e0';
    ctx.fillText(`Mermaids ${ws.mermaids} · fish from her ${ws.helped} · gifts ${ws.gifts} · robbed ${ws.robbed}`, x + 24, ly + 340);
  }
}

export function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(16,12,36,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = 390, y = 150, w = 500, h = 400;
  panel(ctx, x, y, w, h, 'rgba(26,20,52,0.96)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '800 38px Georgia, serif';
  ctx.fillText(`Day ${state.day} at Emberlight`, x + w / 2, y + 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(`${state.dayCaught} fish caught`, x + w / 2, y + 118);
  ctx.fillText(`Basket sold for $${state.dayEarned}`, x + w / 2, y + 158);
  ctx.fillText(`Coins: ${state.coins}`, x + w / 2, y + 198);
  ctx.fillStyle = state.goalClaimed ? '#a8e6b0' : '#cdbfe8';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(state.goalClaimed ? `Daily goal $${dayGoal(state.day)} hit ✓ (+${GOAL_BONUS} coins)` : `Daily goal $${dayGoal(state.day)} — earned $${state.dayEarned}`, x + w / 2, y + 226);
  ctx.fillStyle = '#ffffff';
  if (state.bestCatch) {
    drawFish(ctx, x + w / 2, y + 268, 160, 0, state.bestCatch.species, { wiggle: 2 });
    ctx.fillStyle = '#d9cdf2';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(`Best: ${state.bestCatch.species.name} · ${state.bestCatch.kg.toFixed(2)} kg · $${state.bestCatch.value}`, x + w / 2, y + 312);
  }
  button(ctx, state, x + 110, y + h - 66, w - 220, 48, 'next-day', 'Start next day');
}
