// Emberlight Lake: cast, wait, hook and reel at sunset.
// Keyboard and mouse, fully offline, all art and sound generated in code.

import { VIEW, SPOTS, RODS, BAITS, DAY_SECONDS, pickSpecies, rollWeight, fishValue } from './config.js';
import { LakeAudio } from './audio.js';
import { drawSky, drawWater, drawDockAndAngler, drawFireflies, rodTip } from './render.js';
import { drawFish } from './fish-art.js';
import { drawHud, drawCatchCard, drawShopPanel, drawDayEnd } from './ui.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);

// Small seeded RNG so ?seed= gives a repeatable lake.
let seed = Number(params.get('seed')) || (Date.now() % 2147483647);
function rng() {
  seed = (seed * 48271) % 2147483647;
  return (seed - 1) / 2147483646;
}

const audio = new LakeAudio();
const state = {
  time: 0, day: 1, timeLeft: DAY_SECONDS, dayT: 0,
  mode: 'aim', panel: 'none', spots: SPOTS, spotIndex: 0, spot: SPOTS[0],
  coins: 25, basket: [], basketValue: 0, caughtCount: 0, dayCaught: 0, dayEarned: 0,
  bestCatch: null, lastCatch: null, rodTier: 0, baitTier: 0,
  mouse: { x: 820, y: 520 }, aim: { x: 860, y: 515 },
  charging: false, power: 0, powerDir: 1,
  bobber: { x: 372, y: 318 }, bobberFrom: null, bobberTo: null, flyT: 0,
  biteTimer: 0, nibbleTimer: 0, biteWindow: 0, dip: 0,
  hooked: null, fishPos: { x: 760, y: 528 }, fishDistance: 0, fishStamina: 1,
  tension: 0, slackTimer: 0, holding: false, rodBend: 0,
  message: 'Emberlight Lake', subMessage: 'Hold to charge your cast — deep water hides rarer fish',
  messageTimer: 6, buttons: [], shadows: [], rings: [], drops: [], pendingDusk: false,
  grip: { x: 292, y: 408 },
};

for (let i = 0; i < 8; i++) {
  state.shadows.push({
    x: 430 + rng() * 760, y: 470 + rng() * 190,
    len: 55 + rng() * 85, dir: rng() > 0.5 ? 1 : -1, speed: 14 + rng() * 26,
  });
}

function say(message, sub = '', seconds = 4) {
  state.message = message;
  state.subMessage = sub;
  state.messageTimer = seconds;
  statusEl.textContent = sub ? `${message}. ${sub}` : message;
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const ox = (rect.width - VIEW.width * scale) / 2;
  const oy = (rect.height - VIEW.height * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

// ---------- casting, waiting, hooking ----------

function castLanding() {
  const tip = rodTip(state);
  const reach = 0.30 + state.power * 0.78 + RODS[state.rodTier].castBonus / 220;
  return {
    x: Math.min(1190, Math.max(410, tip.x + (state.aim.x - tip.x) * reach)),
    y: Math.min(648, Math.max(452, tip.y + (state.aim.y - tip.y) * reach + 120 * reach)),
  };
}

function startCast() {
  state.mode = 'flying';
  state.flyT = 0;
  state.bobberFrom = { ...rodTip(state) };
  state.bobberTo = castLanding();
  state.charging = false;
  audio.cast();
}

function landBobber() {
  state.mode = 'waiting';
  state.bobber = { ...state.bobberTo };
  const deep = state.bobber.x > 850 || state.bobber.y < 500;
  const spotSpeed = state.spot.biteSpeed;
  state.biteTimer = (2.6 + rng() * 4.6) / spotSpeed * (deep ? 1.15 : 0.9);
  state.nibbleTimer = 0.9 + rng() * 1.2;
  state.deepCast = deep;
  splash(state.bobber.x, state.bobber.y, 14);
  audio.plop();
  say(deep ? 'Deep water…' : 'Bobber down', 'Watch for nibbles — wait for the big splash', 3);
}

function startBite() {
  state.mode = 'bite';
  state.biteWindow = 0.9;
  state.dip = 16;
  splash(state.bobber.x, state.bobber.y, 26);
  audio.bite();
  say('BITE!', 'Click or press SPACE — now!', 1.2);
}

function hookFish() {
  const bait = BAITS[state.baitTier];
  const species = pickSpecies(state.spot, { rareBonus: bait.rareBonus + (state.deepCast ? 0.06 : 0) }, rng);
  const kg = rollWeight(species, rng);
  state.hooked = { species, kg, value: fishValue(species, kg), surge: 0, surgeTimer: 1.6 + rng() * 1.6 };
  state.fishDistance = 7 + state.power * 8 + kg * 0.5;
  state.fishStamina = 1;
  state.tension = 0.34;
  state.slackTimer = 0;
  state.fishPos = { ...state.bobber };
  state.mode = 'reeling';
  audio.hook();
  splash(state.fishPos.x, state.fishPos.y, 30);
  say(`${species.name} on the line!`, 'Hold to reel · ease off when tension hits red', 3.5);
}

function loseFish(reason) {
  const name = state.hooked ? state.hooked.species.name : 'The fish';
  state.hooked = null;
  state.mode = 'escaped';
  state.rodBend = 0;
  state.tension = 0;
  if (reason === 'snap') { audio.snap(); say('The line snapped!', `${name} took the lure and the story with it`, 4); }
  else if (reason === 'slack') { audio.splash(); say('Too much slack…', `${name} shook the hook free`, 4); }
  else { audio.splash(); say('It slipped away', 'A heartbeat earlier on the hook next time', 4); }
  checkDusk();
}

function landFish() {
  const c = state.hooked;
  state.hooked = null;
  state.lastCatch = c;
  state.basket.push(c);
  state.basketValue += c.value;
  state.caughtCount += 1;
  state.dayCaught += 1;
  if (!state.bestCatch || c.value > state.bestCatch.value) state.bestCatch = c;
  state.mode = 'caught';
  state.rodBend = 0.25;
  audio.caught(c.species.rarity);
  splash(360, 520, 36);
  say(`${c.species.name}!`, `${c.kg.toFixed(2)} kg · worth $${c.value} · catch #${state.caughtCount}`, 5);
  checkDusk();
}

function checkDusk() {
  if (state.pendingDusk && (state.mode === 'caught' || state.mode === 'escaped' || state.mode === 'aim')) {
    setTimeout(endDay, 1400);
  }
}

function endDay() {
  if (state.mode === 'dayend') return;
  state.dayEarned = state.basketValue;
  state.coins += state.basketValue;
  state.basket = [];
  state.basketValue = 0;
  state.mode = 'dayend';
  state.panel = 'none';
  state.pendingDusk = false;
  audio.dayEnd();
  if (state.dayEarned > 0) audio.coin();
}

function nextDay() {
  state.day += 1;
  state.timeLeft = DAY_SECONDS;
  state.dayCaught = 0;
  state.dayEarned = 0;
  state.bestCatch = null;
  state.mode = 'aim';
  say(`Day ${state.day} at Emberlight`, 'The lake is calm and the fish are hungry', 4);
}

function splash(x, y, count) {
  state.rings.push({ x, y, r: 6, alpha: 0.75 });
  for (let i = 0; i < count; i++) {
    state.drops.push({
      x, y, vx: (rng() - 0.5) * 190, vy: -70 - rng() * 170,
      life: 0.45 + rng() * 0.4, size: 1.6 + rng() * 2.6,
    });
  }
}

// ---------- per-frame update ----------

function update(dt) {
  state.time += dt;
  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0 && state.mode !== 'bite') { state.message = ''; state.subMessage = ''; }
  }
  if (state.panel === 'none' && state.mode !== 'dayend' && state.timeLeft > 0) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) {
      if (state.mode === 'aim' || state.mode === 'waiting' || state.mode === 'flying') endDay();
      else { state.pendingDusk = true; say('Last light!', 'Land this one and the day is done', 3); }
    }
  }
  state.dayT = 1 - state.timeLeft / DAY_SECONDS;

  for (const s of state.shadows) {
    // One shadow drifts toward the bobber while waiting: a readable tell.
    if (state.mode === 'waiting' && s === state.shadows[0]) {
      s.x += (state.bobber.x - s.x) * dt * 0.35;
      s.y += (state.bobber.y + 26 - s.y) * dt * 0.35;
      s.dir = state.bobber.x >= s.x ? 1 : -1;
    } else {
      s.x += s.dir * s.speed * dt;
      s.y += Math.sin(state.time * 0.9 + s.len) * 6 * dt;
      if (s.x > 1240) s.dir = -1;
      if (s.x < 380) s.dir = 1;
    }
  }
  state.rings = state.rings.filter((r) => (r.r += dt * 55, r.alpha -= dt * 1.5, r.alpha > 0));
  state.drops = state.drops.filter((d) => {
    d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 520 * dt;
    return d.life > 0;
  });

  if (state.mode === 'aim') {
    state.rodBend += ((state.charging ? 0.18 + state.power * 0.3 : 0) - state.rodBend) * dt * 8;
    if (state.charging) {
      state.power += state.powerDir * dt * 0.85;
      if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
    }
  } else if (state.mode === 'flying') {
    state.flyT += dt * 1.5;
    const t = Math.min(1, state.flyT);
    const a = state.bobberFrom, b = state.bobberTo;
    state.bobber.x = a.x + (b.x - a.x) * t;
    state.bobber.y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 150;
    state.rodBend = 0.35 * (1 - t);
    if (t >= 1) landBobber();
  } else if (state.mode === 'waiting') {
    state.dip = Math.max(0, state.dip - dt * 22);
    state.biteTimer -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.biteTimer > 0.7) {
      state.nibbleTimer = 0.8 + rng() * 1.4;
      state.dip = 6 + rng() * 5;
      state.rings.push({ x: state.bobber.x, y: state.bobber.y, r: 4, alpha: 0.55 });
      audio.nibble();
    }
    if (state.biteTimer <= 0) startBite();
  } else if (state.mode === 'bite') {
    state.biteWindow -= dt;
    state.dip = 14 + Math.sin(state.time * 26) * 5;
    if (state.biteWindow <= 0) loseFish('late');
  } else if (state.mode === 'reeling') {
    updateReeling(dt);
  } else if (state.mode === 'caught' || state.mode === 'escaped') {
    state.rodBend += (0.12 - state.rodBend) * dt * 4;
  }
}

function updateReeling(dt) {
  const fish = state.hooked;
  if (!fish) return;
  fish.surgeTimer -= dt;
  if (fish.surgeTimer <= 0) {
    fish.surge = 0.75 + rng() * 0.5;
    fish.surgeTimer = 1.8 + rng() * 2.0;
    splash(state.fishPos.x, state.fishPos.y, 18);
    audio.splash();
  }
  const surging = fish.surge > 0;
  if (surging) fish.surge -= dt;
  const rod = RODS[state.rodTier];
  if (state.holding) {
    const gain = (0.33 + fish.species.fight * 0.16) * (surging ? 1.55 : 1) * (1 - rod.tensionBonus * 0.55);
    state.tension += gain * dt;
    if (state.tension < 0.92) {
      state.fishDistance -= dt * (2.9 - state.tension * 1.5) * (surging ? 0.25 : 1);
      if (state.tension > 0.18 && state.tension < 0.80) state.fishStamina -= dt * 0.075;
    }
    if (Math.random() < dt * 14) audio.reelClick();
  } else {
    state.tension -= dt * 0.92;
    state.fishDistance += dt * (surging ? 1.15 : 0.22);
    state.fishStamina = Math.min(1, state.fishStamina + dt * 0.018);
  }
  state.tension = Math.max(0, state.tension);
  if (state.tension < 0.06) {
    state.slackTimer += dt;
    if (state.slackTimer > 1.5) return loseFish('slack');
  } else state.slackTimer = 0;
  if (state.tension >= 1) return loseFish('snap');
  state.rodBend = 0.25 + state.tension * 0.85;
  const t = Math.max(0, Math.min(1, 1 - state.fishDistance / 17));
  state.fishPos.x = state.bobber.x + (392 - state.bobber.x) * t;
  state.fishPos.y = state.bobber.y + (540 - state.bobber.y) * t + Math.sin(state.time * 6) * 4;
  if (surging && Math.random() < dt * 9) splash(state.fishPos.x, state.fishPos.y, 7);
  if (state.fishDistance <= 1.1) landFish();
}

// ---------- drawing the line, bobber and hooked fish ----------

function drawLineAndBobber() {
  const tip = rodTip(state);
  const inWater = ['waiting', 'bite', 'reeling'].includes(state.mode);
  const target = state.mode === 'reeling' ? { x: state.fishPos.x - 58, y: state.fishPos.y - 22 }
    : state.mode === 'caught' ? { x: 408, y: 452 + Math.sin(state.time * 3) * 6 }
    : state.mode === 'aim' ? { x: tip.x + 14, y: tip.y + 52 }
    : state.bobber;
  const sag = state.mode === 'reeling' ? 6 + (1 - state.tension) * 46 : 42;
  ctx.strokeStyle = state.mode === 'reeling' && state.tension > 0.86
    ? 'rgba(255,120,90,0.95)' : 'rgba(255,248,230,0.88)';
  ctx.lineWidth = state.mode === 'reeling' ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();

  if (state.mode === 'aim') {
    // Aim ring where the cast will land, plus the lure dangling from the tip.
    const land = castLanding();
    ctx.strokeStyle = 'rgba(255,240,200,0.85)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.ellipse(land.x, land.y, 44, 14, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(target.x, target.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e04a3a';
    ctx.beginPath(); ctx.arc(target.x, target.y - 5, 5, Math.PI, Math.PI * 2); ctx.fill();
  }
  if (inWater || state.mode === 'flying') {
    const dip = state.mode === 'waiting' || state.mode === 'bite' ? state.dip : 0;
    const bx = state.mode === 'reeling' ? state.fishPos.x : state.bobber.x;
    const by = (state.mode === 'reeling' ? state.fishPos.y : state.bobber.y) + dip * 0.55;
    if (state.mode !== 'reeling') {
      ctx.fillStyle = 'rgba(20,50,90,0.35)';
      ctx.beginPath(); ctx.ellipse(bx, by + 7, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4f6f8';
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e04a3a';
      ctx.beginPath(); ctx.arc(bx, by, 10, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(bx - 2, by - 20, 4, 12);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(bx, by - 21, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.mode === 'reeling' && state.hooked) {
    const f = state.hooked;
    const len = 92 + Math.min(120, f.kg * 13);
    const leap = f.surge > 0 ? Math.sin(Math.min(1, f.surge) * Math.PI) * 34 : 0;
    drawFish(ctx, state.fishPos.x, state.fishPos.y - 8 - leap, len,
      -0.5 + Math.sin(state.time * 9) * 0.22, f.species,
      { flip: true, wiggle: state.time * 11 });
  }
  if (state.mode === 'caught' && state.lastCatch) {
    const c = state.lastCatch;
    const len = 105 + Math.min(130, c.kg * 14);
    drawFish(ctx, 408, 486 + Math.sin(state.time * 3) * 6, len,
      Math.PI / 2 + Math.sin(state.time * 5) * 0.16, c.species,
      { wiggle: state.time * 8 });
  }
  for (const r of state.rings) {
    ctx.strokeStyle = `rgba(230,250,255,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (const d of state.drops) {
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2); ctx.fill();
  }
}

function draw() {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height) *
    Math.min(2, window.devicePixelRatio || 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1b1030';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW.width * scale) / 2, (canvas.height - VIEW.height * scale) / 2);
  state.buttons = [];
  drawSky(ctx, state.dayT, state.time);
  drawWater(ctx, state, state.time);
  drawDockAndAngler(ctx, state, state.time);
  drawLineAndBobber();
  drawFireflies(ctx, state.time, state.dayT);
  drawHud(ctx, state);
  if (state.mode === 'caught') drawCatchCard(ctx, state);
  if (state.panel !== 'none') drawShopPanel(ctx, state);
  if (state.mode === 'dayend') drawDayEnd(ctx, state);
}

// ---------- input: mouse, keyboard and panel buttons ----------

function pressAction() {
  audio.ensure();
  if (state.panel !== 'none' || state.mode === 'dayend') return;
  if (state.mode === 'aim') {
    state.charging = true;
    state.power = 0;
    state.powerDir = 1;
  } else if (state.mode === 'waiting') {
    state.mode = 'aim';
    say('Too soon!', 'You pulled the bobber away from a nibble', 2.6);
    audio.splash();
  } else if (state.mode === 'bite') {
    hookFish();
  } else if (state.mode === 'reeling') {
    state.holding = true;
  } else if (state.mode === 'caught' || state.mode === 'escaped') {
    state.mode = 'aim';
    state.lastCatch = null;
    say('Cast again', `${state.spot.name} · ${state.spot.hint}`, 2.6);
  }
}

function releaseAction() {
  if (state.mode === 'aim' && state.charging) startCast();
  state.holding = false;
}

function runButton(id) {
  audio.ensure();
  if (id.startsWith('spot:')) {
    if (['reeling', 'bite', 'flying'].includes(state.mode)) return;
    state.spotIndex = Number(id.slice(5));
    state.spot = SPOTS[state.spotIndex];
    if (state.mode === 'waiting') state.mode = 'aim';
    say(state.spot.name, state.spot.hint, 2.6);
  } else if (id === 'shop') state.panel = state.panel === 'shop' ? 'none' : 'shop';
  else if (id === 'log') state.panel = state.panel === 'log' ? 'none' : 'log';
  else if (id === 'close-panel') state.panel = 'none';
  else if (id === 'sell-all' && state.basket.length) {
    state.coins += state.basketValue;
    say(`Sold for $${state.basketValue}`, `Coins now ${state.coins}`, 3);
    state.basket = [];
    state.basketValue = 0;
    audio.coin();
  } else if (id === 'buy-rod') {
    const next = RODS[state.rodTier + 1];
    if (next && state.coins >= next.price) {
      state.coins -= next.price;
      state.rodTier += 1;
      say(`${next.name} equipped`, 'Farther casts, safer tension', 3);
      audio.coin();
    }
  } else if (id === 'buy-bait') {
    const next = BAITS[state.baitTier + 1];
    if (next && state.coins >= next.price) {
      state.coins -= next.price;
      state.baitTier += 1;
      say(`${next.name} equipped`, 'Rarer fish notice you now', 3);
      audio.coin();
    }
  } else if (id === 'next-day') nextDay();
}

canvas.addEventListener('pointermove', (event) => {
  state.mouse = toGame(event);
  if (state.mode === 'aim') {
    state.aim.x = Math.min(1180, Math.max(430, state.mouse.x));
    state.aim.y = Math.min(640, Math.max(458, state.mouse.y));
  }
});
canvas.addEventListener('pointerdown', (event) => {
  state.mouse = toGame(event);
  const hit = [...state.buttons].reverse().find((b) =>
    state.mouse.x >= b.x && state.mouse.x <= b.x + b.w &&
    state.mouse.y >= b.y && state.mouse.y <= b.y + b.h);
  if (hit) { runButton(hit.id); return; }
  pressAction();
});
window.addEventListener('pointerup', releaseAction);

const keysDown = new Set();
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  keysDown.add(event.code);
  if (event.code === 'Space') { event.preventDefault(); pressAction(); }
  else if (event.code === 'Digit1') runButton('spot:0');
  else if (event.code === 'Digit2') runButton('spot:1');
  else if (event.code === 'Digit3') runButton('spot:2');
  else if (event.code === 'KeyB') runButton('shop');
  else if (event.code === 'KeyL') runButton('log');
  else if (event.code === 'KeyM') {
    audio.muted = !audio.muted;
    say(audio.muted ? 'Sound off' : 'Sound on', '', 1.6);
  } else if (event.code === 'Escape') state.panel = 'none';
  else if (event.code === 'Enter' && state.mode === 'dayend') nextDay();
  else if (event.code.startsWith('Arrow')) {
    event.preventDefault();
    const step = 34;
    if (event.code === 'ArrowLeft') state.aim.x -= step;
    if (event.code === 'ArrowRight') state.aim.x += step;
    if (event.code === 'ArrowUp') state.aim.y -= step * 0.6;
    if (event.code === 'ArrowDown') state.aim.y += step * 0.6;
    state.aim.x = Math.min(1180, Math.max(430, state.aim.x));
    state.aim.y = Math.min(640, Math.max(458, state.aim.y));
  }
});
window.addEventListener('keyup', (event) => {
  keysDown.delete(event.code);
  if (event.code === 'Space') releaseAction();
});

// Screenshot demo states freeze gameplay so the frame can be captured.
const shotName = params.get('shot');
if (shotName) applyShot(state, shotName);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shotName) state.time += dt;
  else update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
