// Emberlight Lake: cast, wait, hook and reel at sunset.
// Keyboard and mouse, fully offline. Scene/fish/UI drawn in code,
// characters are painted sprites (game/assets), sound synthesized.

import { VIEW, SPOTS, RODS, BAITS, CHUMS, DAY_SECONDS, CUT_LINE_COST, SPECIES, ALIEN_BOUNTY_MIN, ALIEN_BOUNTY_MAX, dayGoal, GOAL_BONUS, streakBonus, DUSK_SECONDS, DUSK_RARE_BONUS, DUSK_BITE_SPEED, pickSpecies, rollWeight, fishValue } from './config.js';
import { LakeAudio } from './audio.js';
import { drawSky, drawWater, drawDockAndAngler, drawFireflies, drawGrade, drawDiver, drawAlien, drawMermaid, rodTip } from './render.js';
import { drawFish } from './fish-art.js';
import { drawHud, drawCatchCard, drawShopPanel, drawDayEnd, drawAlienChoice, drawMermaidChoice } from './ui.js';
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
  streak: 0, bestStreak: 0, codex: [], daySoldValue: 0, goalClaimed: false,
  lastStreakBonus: 0, lastWasNewSpecies: false,
  bestCatch: null, lastCatch: null, rodTier: 0, baitTier: 0,
  mouse: { x: 820, y: 520 }, aim: { x: 860, y: 515 },
  charging: false, power: 0, powerDir: 1,
  bobber: { x: 372, y: 318 }, bobberFrom: null, bobberTo: null, flyT: 0,
  biteTimer: 0, nibbleTimer: 0, biteWindow: 0, dip: 0,
  hooked: null, fishPos: { x: 760, y: 528 }, fishDistance: 0, fishStamina: 1,
  fishSwim: { x: 760, y: 528, vx: 0, vy: 0, phase: 0, leap: 0 }, fishAngle: 0,
  tension: 0, slackTimer: 0, holding: false, rodBend: 0,
  message: 'Emberlight Lake', subMessage: 'Hold to charge your cast — deep water hides rarer fish',
  messageTimer: 6, buttons: [], shadows: [], rings: [], drops: [], pendingDusk: false,
  grip: { x: 292, y: 408 },
  // Danger-fish state: drag meter (giant), dock chase (biter), soak timer.
  drag: 0, chase: null, soakTimer: 0, dodgeT: 0, expression: null,
  speciesLog: {}, dangerStats: { bites: 0, soaks: 0, cuts: 0, dodges: 0 },
  // Grumpy Diver state: dock brawl, dizzy stars, farewell swim-off, bubbles.
  brawl: null, dizzyTimer: 0, diverFarewell: null, bubbles: [],
  diverStats: { landed: 0, punched: 0, dodges: 0 },
  // Chum (打窝): stock per tier, selected tier, active slick timer.
  chumStock: [1, 0, 0], chumTier: 0, chumActive: null,
  // Wonder catches: alien spy choice, mermaid deal, her day of hunting.
  alienChoice: null, alienEvent: null,
  mermaidChoice: null, mermaidHelp: null, mermaidEvent: null,
  wonderStats: { aliens: 0, sold: 0, freed: 0, mermaids: 0, helped: 0, gifts: 0, robbed: 0, chumThrown: 0 },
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

// Value earned toward today's goal: fish already sold plus the basket.
function goalProgress() { return state.daySoldValue + state.basketValue; }
function isDusk() { return state.timeLeft <= DUSK_SECONDS; }

function checkGoal() {
  if (!state.goalClaimed && goalProgress() >= dayGoal(state.day)) {
    state.goalClaimed = true;
    state.coins += GOAL_BONUS;
    audio.coin();
    return true;
  }
  return false;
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
  const chumMult = state.chumActive ? CHUMS[state.chumActive.tier].biteMult : 1;
  state.biteTimer = (2.6 + rng() * 4.6) / spotSpeed * (deep ? 1.15 : 0.9) / (isDusk() ? DUSK_BITE_SPEED : 1) / chumMult;
  state.nibbleTimer = 0.9 + rng() * 1.2;
  state.deepCast = deep;
  splash(state.bobber.x, state.bobber.y, 14);
  audio.plop();
  say(deep ? 'Deep water…' : 'Bobber down', state.chumActive ? `${CHUMS[state.chumActive.tier].name} slick is working — bites come fast!` : isDusk() ? 'Dusk bite: fish strike faster and rarer now' : 'Watch for nibbles — wait for the big splash', 3);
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
  const chum = state.chumActive ? CHUMS[state.chumActive.tier] : null;
  const species = pickSpecies(state.spot, { rareBonus: bait.rareBonus + (state.deepCast ? 0.06 : 0) + (isDusk() ? DUSK_RARE_BONUS : 0) }, rng, chum);
  const kg = rollWeight(species, rng);
  // The Alien Spy's worth is his government bounty, not his weight.
  const value = species.danger === 'alien'
    ? ALIEN_BOUNTY_MIN + Math.floor(rng() * (ALIEN_BOUNTY_MAX - ALIEN_BOUNTY_MIN + 1))
    : fishValue(species, kg);
  state.hooked = { species, kg, value, surge: 0, surgeTimer: 1.6 + rng() * 1.6 };
  state.fishDistance = 7 + state.power * 8 + kg * 0.5;
  state.fishStamina = 1;
  state.tension = 0.34;
  state.slackTimer = 0;
  state.fishPos = { ...state.bobber };
  state.fishSwim = { x: state.bobber.x, y: state.bobber.y, vx: 60, vy: 0, phase: rng() * 6.28, leap: 0 };
  state.mode = 'reeling';
  state.drag = 0;
  state.speciesLog[species.id] = (state.speciesLog[species.id] || 0) + 1;
  audio.hook();
  splash(state.fishPos.x, state.fishPos.y, 30);
  if (species.danger === 'bite') {
    audio.danger();
    say(`⚠ ${species.name}!`, 'It bites — land it and DODGE, or press X to cut the line!', 4);
  } else if (species.danger === 'diver') {
    audio.danger();
    audio.bubbles();
    splash(state.fishPos.x, state.fishPos.y, 44);
    say('⚠ Something heavy…', 'Bubbles?! That is NOT a fish — X cuts the line!', 4);
  } else if (species.danger === 'alien') {
    audio.alien();
    splash(state.fishPos.x, state.fishPos.y, 40);
    say('🛸 Something is beeping…', 'That is NOT from this lake — land it, the government pays well!', 4.5);
  } else if (species.danger === 'mermaid') {
    audio.mermaid();
    splash(state.fishPos.x, state.fishPos.y, 40);
    say('🧜 A song from the deep…', 'Something beautiful is on the line — reel gently!', 4.5);
  } else if (species.danger === 'drag') {
    audio.danger();
    splash(state.fishPos.x, state.fishPos.y, 60);
    say(`⚠ ${species.name}!`, 'It can drag you in — watch the DRAG meter, X cuts the line!', 4);
  } else {
    say(`${species.name} on the line!`, 'Hold to reel · ease off when tension hits red', 3.5);
  }
}

// Escape chance rolled at the start of every surge (the fish's big run).
// Skilled tension play keeps it near the base rate; red-lining the line or
// letting it go slack roughly doubles it, a tired fish rarely shakes free.
// Over a whole fight that lands ~90%+ of common fish, ~55-70% of 5-star
// fish and Old Mossback — landing is earned, never guaranteed.
export function escapeChance(species, tension, stamina) {
  const base = [0, 0.01, 0.02, 0.035, 0.06, 0.085][species.rarity] || 0.035;
  let p = species.danger === 'drag' ? 0.085 : base;
  if (tension > 0.8) p *= 2.2;
  else if (tension < 0.25) p *= 1.6;
  if (stamina < 0.5) p *= 0.45;
  return Math.min(0.45, p);
}

function loseFish(reason) {
  const name = state.hooked ? state.hooked.species.name : 'The fish';
  state.streak = 0;
  state.hooked = null;
  state.mode = 'escaped';
  state.rodBend = 0;
  state.tension = 0;
  if (reason === 'snap') { audio.snap(); say('The line snapped!', `${name} took the lure and the story with it`, 4); }
  else if (reason === 'slack') { audio.splash(); say('Too much slack…', `${name} shook the hook free`, 4); }
  else if (reason === 'shake') { audio.splash(); splash(state.fishPos.x, state.fishPos.y, 46); say('It shook the hook!', `${name} tore free on its run — the big ones get away sometimes`, 4); }
  else { audio.splash(); say('It slipped away', 'A heartbeat earlier on the hook next time', 4); }
  checkDusk();
}

// Book a landed fish: streak, codex, basket, daily goal. Returns goal hit.
function recordCatch(c) {
  state.lastCatch = c;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.lastStreakBonus = streakBonus(state.streak);
  state.lastWasNewSpecies = !state.codex.includes(c.species.id);
  if (state.lastWasNewSpecies) state.codex.push(c.species.id);
  state.basket.push(c);
  state.basketValue += c.value + state.lastStreakBonus;
  state.caughtCount += 1;
  state.dayCaught += 1;
  if (!state.bestCatch || c.value > state.bestCatch.value) state.bestCatch = c;
  return checkGoal();
}

function landFish() {
  const c = state.hooked;
  state.hooked = null;
  state.drag = 0;
  if (c.species.danger === 'bite') return startChase(c);
  if (c.species.danger === 'diver') return startBrawl(c);
  if (c.species.danger === 'alien') return startAlien(c);
  if (c.species.danger === 'mermaid') return startMermaid(c);
  const goalHit = recordCatch(c);
  state.mode = 'caught';
  state.rodBend = 0.25;
  audio.caught(c.species.rarity);
  splash(360, 520, 36);
  say(c.species.danger === 'drag' ? `YOU LANDED ${c.species.name}!` : `${c.species.name}!`,
    `${c.kg.toFixed(2)} kg · $${c.value}` +
    (state.lastStreakBonus ? ` + $${state.lastStreakBonus} streak bonus` : '') +
    (state.lastWasNewSpecies ? ` · NEW species ${state.codex.length}/${SPECIES.length}` : '') +
    (goalHit ? ` · Daily goal hit: +${GOAL_BONUS} coins!` : ''), 5);
  checkDusk();
}

// ---------- danger fish: cut the line, dock chase, dragged in ----------

// Snip the line on purpose: lose the fish and a lure, keep your boots dry
// (and keep your streak — cutting is a decision, not a mistake).
function cutLine() {
  if (state.mode !== 'reeling' || !state.hooked) return false;
  const name = state.hooked.species.name;
  const wasDiver = state.hooked.species.danger === 'diver';
  const wasAlien = state.hooked.species.danger === 'alien';
  const wasMermaid = state.hooked.species.danger === 'mermaid';
  if (wasDiver) {
    state.diverFarewell = { x: state.fishPos.x, y: state.fishPos.y, timer: 2.6 };
  }
  const cost = Math.min(CUT_LINE_COST, state.coins);
  state.coins -= cost;
  state.dangerStats.cuts += 1;
  state.hooked = null;
  state.drag = 0;
  state.mode = 'escaped';
  state.rodBend = 0;
  state.tension = 0;
  state.holding = false;
  audio.snip();
  splash(state.fishPos.x, state.fishPos.y, 22);
  if (wasDiver) {
    audio.bubbles();
    say('✂ Line cut!', `The diver gives you a thumbs-up and swims off · -$${cost} · streak safe`, 4);
  } else if (wasAlien) {
    audio.beam();
    state.alienEvent = { kind: 'free', timer: 2.4, value: 0, x: state.fishPos.x, y: state.fishPos.y };
    say('✂ Line cut!', `The spy beams away — the bounty with him · -$${cost} · streak safe`, 4);
  } else if (wasMermaid) {
    audio.mermaid();
    state.mermaidEvent = { kind: 'wave', timer: 2.4, fish: null };
    say('✂ Line cut!', `She waves and slips into the deep · -$${cost} · streak safe`, 4);
  } else {
    say('✂ Line cut!', `${name} swims off · -$${cost} for a new lure · smart, not sorry`, 4);
  }
  checkDusk();
  return true;
}

// The Snapjaw lands alive and comes for the angler. It hops in, telegraphs
// a lunge, and snaps: dodge three lunges and it flops into the basket;
// get caught once and it bites, takes coins and light, and escapes.
function startChase(c) {
  state.mode = 'chase';
  state.rodBend = 0.1;
  state.tension = 0;
  state.chase = {
    fish: c, phase: 'approach', timer: 1.0, dodges: 0,
    x: 398, y: 492, hopT: 0,
  };
  audio.danger();
  splash(392, 520, 30);
  say(`⚠ ${c.species.name} is ON THE DOCK!`, 'It is coming for you — SPACE / click to DODGE its lunges!', 4);
}

function dodgeAttempt() {
  if (state.mode === 'brawl') return dodgePunch();
  const ch = state.chase;
  if (!ch || state.dodgeT > 0.18) return;
  state.dodgeT = 0.45;
  audio.boing();
  if (ch.phase === 'telegraph' || ch.phase === 'lunge') {
    ch.dodges += 1;
    state.dangerStats.dodges += 1;
    ch.phase = 'overshoot';
    ch.timer = 0.55;
    say(`Dodged! (${ch.dodges}/3)`, ch.dodges >= 3 ? 'It is winded…' : 'It snaps at empty air — again!', 2.2);
  }
}

function updateChase(dt) {
  const ch = state.chase;
  if (!ch) return;
  ch.hopT += dt * 9;
  ch.timer -= dt;
  if (ch.phase === 'approach') {
    ch.x += (318 - ch.x) * dt * 2.4;
    if (ch.timer <= 0) { ch.phase = 'telegraph'; ch.timer = 0.62; audio.chomp(); }
  } else if (ch.phase === 'telegraph') {
    ch.x += Math.sin(state.time * 40) * 1.6; // shaking, about to snap
    if (ch.timer <= 0) { ch.phase = 'lunge'; ch.timer = 0.30; }
  } else if (ch.phase === 'lunge') {
    ch.x -= dt * 340;
    if (ch.timer <= 0) {
      if (state.dodgeT > 0.05) { ch.phase = 'overshoot'; ch.timer = 0.4; }
      else return biteAngler();
    }
  } else if (ch.phase === 'overshoot') {
    ch.x += (372 - ch.x) * dt * 5;
    if (ch.timer <= 0) {
      if (ch.dodges >= 3) return winChase();
      ch.phase = 'approach';
      ch.timer = 0.85;
    }
  }
}

function winChase() {
  const c = state.chase.fish;
  state.chase = null;
  const goalHit = recordCatch(c);
  state.mode = 'caught';
  state.rodBend = 0.25;
  audio.caught(c.species.rarity);
  splash(360, 520, 30);
  say(`${c.species.name} — outsmarted!`,
    `${c.kg.toFixed(2)} kg · $${c.value} · not a scratch on you` +
    (goalHit ? ` · Daily goal hit: +${GOAL_BONUS} coins!` : ''), 5);
  checkDusk();
}

function biteAngler() {
  const c = state.chase.fish;
  state.chase = null;
  state.dangerStats.bites += 1;
  state.streak = 0;
  const lost = Math.min(12, state.coins);
  state.coins -= lost;
  state.timeLeft = Math.max(0, state.timeLeft - 6);
  state.mode = 'escaped';
  state.rodBend = 0;
  audio.chomp();
  splash(360, 530, 36);
  say(`OUCH! ${c.species.name} bit you!`,
    `-$${lost} and 6s of light · it flops back into the lake`, 4.5);
  checkDusk();
}

// ---------- the Grumpy Diver: you hooked a person, and he is furious ----------

// He hauls himself onto the dock, shoves his mask up, and comes at the
// angler swinging. Dodge three punches and he cools off, tosses a $20
// tip for the trouble and dives back in. Take one on the chin and it
// costs coins, light and the streak — stars included.
function startBrawl(c) {
  state.mode = 'brawl';
  state.rodBend = 0.1;
  state.tension = 0;
  state.diverStats.landed += 1;
  if (!state.codex.includes('diver')) state.codex.push('diver');
  state.brawl = {
    fish: c, phase: 'climb', timer: 1.15, dodges: 0,
    x: 446, feetY: 592, maskUp: 0, punch: 0, windup: 0, speech: '',
  };
  audio.grumble();
  splash(430, 566, 46);
  say('⚠ YOU HOOKED A DIVER!', 'He is climbing onto the dock — and he looks FURIOUS!', 4);
}

function dodgePunch() {
  const b = state.brawl;
  if (!b || state.dodgeT > 0.18) return;
  state.dodgeT = 0.45;
  audio.boing();
  if (b.phase === 'telegraph' || b.phase === 'punch') {
    b.dodges += 1;
    state.diverStats.dodges += 1;
    b.phase = 'overshoot';
    b.timer = 0.6;
    audio.whoosh();
    say(`Ducked it! (${b.dodges}/3)`,
      b.dodges >= 3 ? 'He is puffing like a landed fish…' : 'His fist whistles past your cap!', 2.2);
  }
}

function updateBrawl(dt) {
  const b = state.brawl;
  if (!b) return;
  b.timer -= dt;
  b.punch = Math.max(0, b.punch - dt * 3.2);
  if (b.phase === 'climb') {
    const t = 1 - Math.max(0, b.timer) / 1.15;
    b.x = 446 - t * 62;
    b.feetY = 592 - t * 88;
    b.maskUp = Math.min(1, t * 1.6);
    if (Math.random() < dt * 8) splash(b.x - 20, 566, 5);
    if (b.timer <= 0) {
      b.phase = 'approach';
      b.timer = 0.8;
      b.feetY = 504;
      audio.grumble();
      say('⚠ "HEY! That was MY reef!"', 'SPACE / click to DODGE his punches — three and he cools off!', 3.6);
    }
  } else if (b.phase === 'approach') {
    b.x += (352 - b.x) * dt * 3.2;
    b.windup = 0;
    if (b.timer <= 0) { b.phase = 'telegraph'; b.timer = 0.62; }
  } else if (b.phase === 'telegraph') {
    b.windup = Math.min(1, b.windup + dt * 3.4);
    if (b.timer <= 0) {
      b.phase = 'punch';
      b.timer = 0.30;
      b.windup = 0;
      b.punch = 1;
      audio.whoosh();
    }
  } else if (b.phase === 'punch') {
    b.x -= dt * 150;
    if (b.timer <= 0) {
      if (state.dodgeT > 0.05) { b.phase = 'overshoot'; b.timer = 0.45; }
      else return punchedAngler();
    }
  } else if (b.phase === 'overshoot') {
    b.x += (368 - b.x) * dt * 5;
    if (b.timer <= 0) {
      if (b.dodges >= 3) return calmDiver();
      b.phase = 'approach';
      b.timer = 0.75;
    }
  } else if (b.phase === 'calm') {
    b.x += (372 - b.x) * dt * 3;
    if (b.timer <= 0) {
      b.phase = 'leave';
      b.timer = 1.05;
      splash(428, 566, 30);
      audio.splash(true);
    }
  } else if (b.phase === 'leave') {
    const t = 1 - Math.max(0, b.timer) / 1.05;
    b.x = 372 + t * 86;
    b.feetY = 504 + t * t * 96;
    b.maskUp = 1 - t;
    if (b.timer <= 0) {
      state.brawl = null;
      state.mode = 'escaped';
      checkDusk();
    }
  }
}

function calmDiver() {
  const b = state.brawl;
  b.phase = 'calm';
  b.timer = 1.9;
  b.speech = 'Watch where you cast!';
  state.coins += 20;
  audio.coin();
  audio.bubbles();
  say('"…Fine. Watch where you cast!"',
    'He tosses you a $20 tip for the trouble and dives back in · streak safe', 4.5);
}

function punchedAngler() {
  const b = state.brawl;
  state.diverStats.punched += 1;
  state.streak = 0;
  state.dizzyTimer = 2.4;
  const lost = Math.min(14, state.coins);
  state.coins -= lost;
  state.timeLeft = Math.max(0, state.timeLeft - 8);
  b.phase = 'calm';
  b.timer = 1.5;
  b.speech = 'And stay off my reef!';
  b.punch = 0;
  audio.punch();
  say('POW! The diver decked you!',
    `-$${lost} and 8s of light · seeing stars · he dives back in`, 4.5);
}

// Old Mossback wins the tug-of-war: the angler goes in headfirst.
function pulledIn() {
  const name = state.hooked ? state.hooked.species.name : 'The giant';
  state.hooked = null;
  state.drag = 0;
  state.dangerStats.soaks += 1;
  state.streak = 0;
  const lost = Math.min(15, state.coins);
  state.coins -= lost;
  state.timeLeft = Math.max(0, state.timeLeft - 10);
  state.mode = 'soaked';
  state.soakTimer = 3.2;
  state.rodBend = 0;
  state.tension = 0;
  state.holding = false;
  audio.gulp();
  splash(458, 560, 70);
  say(`SPLASH! ${name} dragged you in!`,
    `-$${lost} · 10s of light · the cap stayed on, somehow`, 4.5);
}


// ---------- chum (打窝): feed the swim, richer fish come ----------

// Scatter the selected chum tier. While the slick lasts bites come
// faster and rare fish crowd in (see CHUMS in config.js for the odds).
function throwChum() {
  if (state.panel !== 'none' || state.mode === 'dayend') return false;
  if (['reeling', 'bite', 'chase', 'brawl', 'soaked', 'alien', 'mermaid'].includes(state.mode)) return false;
  const tier = state.chumTier;
  const chum = CHUMS[tier];
  if (state.chumStock[tier] <= 0) {
    say(`No ${chum.name} left!`, `Buy more in the shop (B) — $${chum.price} a bag, sell fish to pay for it`, 3.4);
    return false;
  }
  state.chumStock[tier] -= 1;
  state.wonderStats.chumThrown += 1;
  const x = state.mode === 'waiting' ? state.bobber.x : 760 + state.spotIndex * 90;
  const y = state.mode === 'waiting' ? state.bobber.y : 545;
  state.chumActive = { tier, timer: chum.seconds, total: chum.seconds, x, y };
  audio.ensure();
  audio.chum();
  splash(x, y, 34);
  for (let i = 0; i < 3; i++) state.rings.push({ x: x + (i - 1) * 46, y: y + (i % 2) * 16, r: 8 + i * 7, alpha: 0.8 });
  say(`打窝! ${chum.name} scattered`, `${chum.blurb} · ${chum.seconds}s of slick`, 3.6);
  return true;
}

function cycleChumHint() {
  const chum = CHUMS[state.chumTier];
  say(`Chum: ${chum.name} ×${state.chumStock[state.chumTier]}`,
    `${chum.blurb} · G throws it · $${chum.price} a bag in the shop`, 2.8);
}

function cycleChum() {
  state.chumTier = (state.chumTier + 1) % CHUMS.length;
  const chum = CHUMS[state.chumTier];
  say(`Chum: ${chum.name} ×${state.chumStock[state.chumTier]}`,
    `${chum.blurb} · G throws it · $${chum.price} a bag in the shop`, 2.8);
}

// ---------- the Alien Spy: sell him to the government, or let him go ----------

function startAlien(c) {
  state.mode = 'alien';
  state.rodBend = 0.1;
  state.tension = 0;
  state.wonderStats.aliens += 1;
  if (!state.codex.includes('alien')) state.codex.push('alien');
  state.alienChoice = { fish: c, timer: 0 };
  audio.alien();
  splash(470, 560, 44);
  say('🛸 YOU CAUGHT AN ALIEN SPY!', `The government will pay $${c.value} for him — your call`, 6);
}

function resolveAlien(sell) {
  if (state.mode !== 'alien' || !state.alienChoice) return false;
  const c = state.alienChoice.fish;
  state.alienChoice = null;
  state.mode = 'escaped';
  if (sell) {
    state.wonderStats.sold += 1;
    state.coins += c.value;
    state.daySoldValue += c.value; // counts toward the daily goal
    state.alienEvent = { kind: 'sold', timer: 3.0, value: c.value, x: 478, y: 504 };
    const goalHit = checkGoal();
    audio.coin();
    audio.alien();
    say(`💰 SOLD TO THE GOVERNMENT! +$${c.value}`,
      `A black helicopter takes him away · coins now ${state.coins}` +
      (goalHit ? ` · Daily goal hit: +${GOAL_BONUS} coins!` : ''), 5.5);
  } else {
    state.wonderStats.freed += 1;
    state.alienEvent = { kind: 'free', timer: 2.8, value: 0, x: 478, y: 504 };
    audio.beam();
    say('🛸 You let the spy go', 'He salutes, beams up, and owes you one · streak safe', 4.5);
  }
  checkDusk();
  return true;
}

// ---------- the Mermaid: release her, or let her hunt for you ----------

function startMermaid(c) {
  state.mode = 'mermaid';
  state.rodBend = 0.1;
  state.tension = 0;
  state.wonderStats.mermaids += 1;
  if (!state.codex.includes('mermaid')) state.codex.push('mermaid');
  state.mermaidChoice = { fish: c, timer: 0 };
  audio.mermaid();
  splash(560, 560, 40);
  say('🧜 THE MERMAID OF EMBERLIGHT!', 'She offers a deal — release her, or let her hunt for you', 6);
}

// A fish added outside the rod: basket, codex and counts, streak untouched.
function addToBasket(c) {
  state.basket.push(c);
  state.basketValue += c.value;
  state.caughtCount += 1;
  state.dayCaught += 1;
  if (!state.codex.includes(c.species.id)) state.codex.push(c.species.id);
  state.speciesLog[c.species.id] = (state.speciesLog[c.species.id] || 0) + 1;
  if (!state.bestCatch || c.value > state.bestCatch.value) state.bestCatch = c;
  return checkGoal();
}

function giftFish(goodOnly) {
  const pool = SPECIES.filter((sp) => !sp.danger && (!goodOnly || sp.rarity >= 2));
  const weights = pool.map((sp) => (state.spot.weights[sp.id] || 1) * (goodOnly ? sp.rarity : 1));
  const total = weights.reduce((a, w) => a + w, 0);
  let roll = rng() * total;
  let species = pool[pool.length - 1];
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { species = pool[i]; break; }
  }
  const kg = rollWeight(species, rng);
  return { species, kg, value: fishValue(species, kg) };
}

function resolveMermaid(help, roll = rng()) {
  if (state.mode !== 'mermaid' || !state.mermaidChoice) return false;
  state.mermaidChoice = null;
  state.mode = 'escaped';
  if (help) {
    // She hunts for the rest of the day: a fish every ~14 seconds.
    state.mermaidHelp = { timer: 6, interval: 14 };
    state.mermaidEvent = { kind: 'hunt', timer: 2.6, fish: null };
    audio.mermaid();
    say('🧜 She hunts for you today!',
      'Every ~14s she tosses a fish into your basket until dusk', 5);
  } else if (roll < 0.5) {
    // Released — and she robs you. Mermaids have moods.
    if (state.basket.length) {
      const idx = Math.floor(rng() * state.basket.length);
      const [stolen] = state.basket.splice(idx, 1);
      state.basketValue = Math.max(0, state.basketValue - stolen.value);
      state.wonderStats.robbed += 1;
      state.mermaidEvent = { kind: 'rob', timer: 2.8, fish: stolen };
      audio.splash(true);
      say('🧜 She robbed you!',
        `Released her — she snatched your ${stolen.species.name} ($${stolen.value}) and vanished, laughing`, 5);
    } else {
      state.mermaidEvent = { kind: 'wave', timer: 2.4, fish: null };
      say('🧜 Released!', 'She looks for a fish to steal, finds an empty basket, and shrugs away', 4.5);
    }
  } else {
    const gift = giftFish(true);
    const goalHit = addToBasket(gift);
    state.wonderStats.gifts += 1;
    state.mermaidEvent = { kind: 'gift', timer: 2.8, fish: gift };
    audio.gift();
    splash(470, 552, 34);
    say('🧜 She pities you — a gift!',
      `Released her, and she tosses you a ${gift.species.name} · $${gift.value}` +
      (goalHit ? ` · Daily goal hit: +${GOAL_BONUS} coins!` : ''), 5);
  }
  checkDusk();
  return true;
}

function checkDusk() {
  if (state.pendingDusk && (state.mode === 'caught' || state.mode === 'escaped' || state.mode === 'aim')) {
    setTimeout(endDay, 1400);
  }
}

function endDay() {
  if (state.mode === 'dayend') return;
  state.dayEarned = state.daySoldValue + state.basketValue;
  state.coins += state.basketValue;
  state.basket = [];
  state.basketValue = 0;
  state.mode = 'dayend';
  state.panel = 'none';
  state.mermaidHelp = null;
  state.chumActive = null;
  state.pendingDusk = false;
  audio.dayEnd();
  if (state.dayEarned > 0) audio.coin();
}

function nextDay() {
  state.day += 1;
  state.timeLeft = DAY_SECONDS;
  state.dayCaught = 0;
  state.dayEarned = 0;
  state.daySoldValue = 0;
  state.goalClaimed = false;
  state.bestCatch = null;
  state.mode = 'aim';
  say(`Day ${state.day} at Emberlight`, `Daily goal: earn $${dayGoal(state.day)} for a ${GOAL_BONUS}-coin bonus`, 4);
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
  if (state.dodgeT > 0) state.dodgeT = Math.max(0, state.dodgeT - dt);
  if (state.dizzyTimer > 0) state.dizzyTimer = Math.max(0, state.dizzyTimer - dt);
  if (state.chumActive && state.panel === 'none' && state.mode !== 'dayend') {
    state.chumActive.timer -= dt;
    if (Math.random() < dt * 2.2) {
      state.rings.push({ x: state.chumActive.x + (rng() - 0.5) * 150, y: state.chumActive.y + (rng() - 0.5) * 44, r: 6, alpha: 0.55 });
    }
    if (state.chumActive.timer <= 0) {
      state.chumActive = null;
      say('The chum slick fades', 'G throws another bag — richer chum, richer fish', 2.8);
    }
  }
  if (state.alienEvent) {
    state.alienEvent.timer -= dt;
    if (state.alienEvent.timer <= 0) state.alienEvent = null;
  }
  if (state.mermaidEvent) {
    state.mermaidEvent.timer -= dt;
    if (state.mermaidEvent.timer <= 0) state.mermaidEvent = null;
  }
  // The mermaid hunts: a random fish lands in the basket every interval.
  if (state.mermaidHelp && state.panel === 'none' && state.mode !== 'dayend' && state.timeLeft > 0) {
    state.mermaidHelp.timer -= dt;
    if (state.mermaidHelp.timer <= 0) {
      state.mermaidHelp.timer = state.mermaidHelp.interval;
      const gift = giftFish(false);
      const goalHit = addToBasket(gift);
      state.wonderStats.helped += 1;
      state.mermaidEvent = { kind: 'gift', timer: 2.6, fish: gift };
      audio.gift();
      splash(470, 552, 30);
      say(`🧜 She caught you a ${gift.species.name}!`,
        `$${gift.value} into the basket · ${state.wonderStats.helped} from her today` +
        (goalHit ? ` · Daily goal hit: +${GOAL_BONUS} coins!` : ''), 3.6);
    }
  }
  if (state.diverFarewell) {
    state.diverFarewell.timer -= dt;
    state.diverFarewell.x += dt * 46;
    if (state.diverFarewell.timer <= 0) state.diverFarewell = null;
  }
  state.bubbles = state.bubbles.filter((bb) => {
    bb.life -= dt; bb.y -= dt * 46; bb.x += Math.sin(state.time * 6 + bb.r) * dt * 16;
    return bb.life > 0;
  });
  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0 && state.mode !== 'bite') { state.message = ''; state.subMessage = ''; }
  }
  if (state.panel === 'none' && state.mode !== 'dayend' && state.mode !== 'alien' && state.mode !== 'mermaid' && state.timeLeft > 0) {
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
  } else if (state.mode === 'chase') {
    updateChase(dt);
  } else if (state.mode === 'brawl') {
    updateBrawl(dt);
  } else if (state.mode === 'soaked') {
    state.soakTimer -= dt;
    if (Math.random() < dt * 6) splash(458 + (rng() - 0.5) * 90, 566, 6);
    if (state.soakTimer <= 0) {
      state.mode = 'aim';
      say('Back on the dock, dripping', 'Old Mossback is still out there… X cuts the line', 3.5);
      checkDusk();
    }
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
    // The run: the fish bolts away from the dock and sideways, and rolls
    // its escape chance — tension discipline is what keeps it hooked.
    const sw = state.fishSwim;
    const dart = 190 + fish.species.fight * 90;
    sw.vx += dart * (0.75 + rng() * 0.5);
    sw.vy += (rng() - 0.5) * 150;
    if (rng() < 0.45) sw.leap = 1;
    if (rng() < escapeChance(fish.species, state.tension, state.fishStamina)) {
      return loseFish('shake');
    }
  }
  const surging = fish.surge > 0;
  if (surging) fish.surge -= dt;
  const rod = RODS[state.rodTier];
  // Old Mossback hauls the angler toward the edge: holding on feeds the
  // drag, easing off lets the angler claw back — but the fish takes line.
  if (fish.species.danger === 'drag') {
    const pull = (state.holding ? 0.085 : 0.022) * (surging ? 2.0 : 1);
    const claw = state.holding ? 0 : 0.10;
    state.drag = Math.max(0, Math.min(1, state.drag + (pull - claw) * dt));
    if (state.drag >= 1) return pulledIn();
    if (state.drag > 0.72 && Math.random() < dt * 3) {
      say('⚠ You are sliding!', 'Release to claw back — or press X and cut the line!', 1.6);
    }
  }
  if (state.holding) {
    const gain = (0.33 + fish.species.fight * 0.16) * (surging ? 1.55 : 1) * (1 - rod.tensionBonus * 0.55);
    state.tension += gain * dt;
    if (state.tension < 0.92) {
      const haul = fish.species.danger === 'drag' ? 0.7 : 1;
      state.fishDistance -= dt * (2.9 - state.tension * 1.5) * (surging ? 0.25 : 1) * haul;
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
  // Real swimming: the fish is a body with velocity. The line anchors it
  // toward a point set by fishDistance (reeling pulls the anchor to the
  // dock, a surge lets the fish run out), and it darts, turns and leaps
  // around that anchor instead of sitting on it.
  const t = Math.max(0, Math.min(1, 1 - state.fishDistance / 17));
  const anchorX = state.bobber.x + (392 - state.bobber.x) * t;
  const anchorY = state.bobber.y + (540 - state.bobber.y) * t;
  const sw = state.fishSwim;
  sw.phase += dt * (surging ? 13 : 7);
  const spring = state.holding ? 3.4 : 1.5;
  sw.vx += (anchorX - sw.x) * spring * dt * 2.2;
  sw.vy += (anchorY - sw.y) * spring * dt * 2.2;
  // Tail-beat wiggle perpendicular to travel, plus restless side-to-side.
  sw.vx += Math.sin(sw.phase) * (surging ? 260 : 110) * dt;
  sw.vy += Math.cos(sw.phase * 0.83) * (surging ? 120 : 55) * dt;
  if (!state.holding && surging) sw.vx += 150 * dt; // taking line on the run
  const damp = Math.exp(-dt * (surging ? 0.9 : 1.7));
  sw.vx *= damp; sw.vy *= damp;
  sw.x += sw.vx * dt;
  sw.y += sw.vy * dt;
  sw.x = Math.max(400, Math.min(1210, sw.x));
  sw.y = Math.max(452, Math.min(652, sw.y));
  if (sw.leap > 0) sw.leap = Math.max(0, sw.leap - dt * 1.5);
  state.fishPos.x = sw.x;
  state.fishPos.y = sw.y;
  const speed = Math.hypot(sw.vx, sw.vy);
  if (speed > 24) {
    // Face the way it swims; sprite heads left, so rightward = flip off.
    const targetAngle = Math.atan2(sw.vy, Math.abs(sw.vx)) * (sw.vx < 0 ? 1 : -1);
    state.fishAngle += (Math.max(-0.65, Math.min(0.65, targetAngle)) - state.fishAngle) * Math.min(1, dt * 7);
  }
  // Wake: churned rings and spray while it runs.
  if (speed > 130 && Math.random() < dt * 16) {
    state.rings.push({ x: sw.x - Math.sign(sw.vx || 1) * 30, y: sw.y + 12, r: 8, alpha: 0.55 });
    splash(sw.x, sw.y + 6, 5);
  }
  if (surging && Math.random() < dt * 9) splash(state.fishPos.x, state.fishPos.y, 7);
  if ((fish.species.danger === 'diver' || fish.species.danger === 'alien' || fish.species.danger === 'mermaid') && Math.random() < dt * 16) {
    state.bubbles.push({
      x: state.fishPos.x - 60 + rng() * 90, y: state.fishPos.y + 16,
      r: 3 + rng() * 6, life: 0.7 + rng() * 0.6,
    });
    if (Math.random() < dt * 1.4) audio.bubbles();
  }
  if (state.fishDistance <= 1.1) landFish();
}

// ---------- drawing the line, bobber and hooked fish ----------

function drawLineAndBobber() {
  const tip = rodTip(state);
  const inWater = ['waiting', 'bite', 'reeling'].includes(state.mode);
  const target = state.mode === 'reeling' ? { x: state.fishPos.x + (state.fishSwim.vx < 12 ? -96 : 96), y: state.fishPos.y - 34 }
    : ['chase', 'brawl', 'soaked', 'alien', 'mermaid'].includes(state.mode) ? { x: tip.x + 10, y: tip.y + 46 }
    : state.mode === 'caught' ? { x: 408, y: 452 + Math.sin(state.time * 3) * 6 }
    : state.mode === 'aim' ? { x: tip.x + 14, y: tip.y + 52 }
    : state.bobber;
  const sag = state.mode === 'reeling' ? 6 + (1 - state.tension) * 46 : 42;
  ctx.strokeStyle = state.mode === 'reeling' && state.tension > 0.86
    ? 'rgba(255,120,90,0.95)' : 'rgba(255,248,230,0.88)';
  ctx.lineWidth = state.mode === 'reeling' ? 2.4 : 1.7;
  if (state.mode !== 'soaked') {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
    ctx.stroke();
  }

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
      ctx.beginPath(); ctx.ellipse(bx, by + 8, 18, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(230,250,255,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(bx, by + 8, 24, 7, 0, 0, Math.PI * 2); ctx.stroke();
      const bobG = ctx.createRadialGradient(bx - 4, by - 5, 2, bx, by, 11);
      bobG.addColorStop(0, '#ffffff');
      bobG.addColorStop(1, '#c8d4de');
      ctx.fillStyle = bobG;
      ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.fill();
      const bobR = ctx.createRadialGradient(bx - 4, by - 7, 2, bx, by, 11);
      bobR.addColorStop(0, '#ff8a70');
      bobR.addColorStop(1, '#c93324');
      ctx.fillStyle = bobR;
      ctx.beginPath(); ctx.arc(bx, by, 10.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a2a1c';
      ctx.fillRect(bx - 10.5, by - 1.4, 21, 2.8);
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(bx - 1.8, by - 21, 3.6, 13);
      const tipG = ctx.createRadialGradient(bx - 1.5, by - 24, 1, bx, by - 22, 6);
      tipG.addColorStop(0, '#fff3c8');
      tipG.addColorStop(1, '#f2a83e');
      ctx.fillStyle = tipG;
      ctx.beginPath(); ctx.arc(bx, by - 22, 4.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.mode === 'reeling' && state.hooked) {
    const f = state.hooked;
    const len = 150 + Math.min(190, f.kg * 30);
    const leap = Math.sin(Math.min(1, state.fishSwim.leap) * Math.PI) * 72;
    // Shadow and churned foam on the surface under the leaping fish.
    ctx.fillStyle = 'rgba(12,36,66,0.38)';
    ctx.beginPath();
    ctx.ellipse(state.fishPos.x, state.fishPos.y + 14, len * 0.46, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,252,255,0.5)';
    for (let i = 0; i < 12; i++) {
      const fx = state.fishPos.x + Math.sin(i * 12.9 + state.time * 6) * len * 0.34;
      const fy = state.fishPos.y + 10 + Math.cos(i * 7.7) * 7;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 9 + (i % 4) * 5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f.species.danger === 'diver') {
      // A whole person on the line, mask on, flippers kicking, bubbles flying.
      drawDiver(ctx, state.fishPos.x + 16, state.fishPos.y + 26 - leap * 0.4, state.time,
        { scale: 0.92, swim: true, maskUp: 0, mood: 'angry' });
    } else if (f.species.danger === 'alien') {
      drawAlien(ctx, state.fishPos.x + 10, state.fishPos.y + 40 - leap * 0.4, state.time,
        { scale: 0.88, swim: true, mood: 'caught' });
    } else if (f.species.danger === 'mermaid') {
      drawMermaid(ctx, state.fishPos.x, state.fishPos.y + 26 - leap * 0.3, state.time,
        { scale: 0.95, mood: 'offer', tailLift: 0.9 });
    } else {
      drawFish(ctx, state.fishPos.x, state.fishPos.y - 8 - leap, len,
        state.fishAngle + (leap > 4 ? -0.35 * Math.sign(state.fishSwim.vx || -1) * -1 : 0), f.species,
        { flip: state.fishSwim.vx < 12, wiggle: state.time * (f.surge > 0 ? 17 : 11) });
    }
  }
  if (state.mode === 'reeling' && state.hooked && state.hooked.species.danger === 'drag') {
    // A vast shadow and a whirlpool under the giant.
    ctx.fillStyle = 'rgba(10,34,40,0.5)';
    ctx.beginPath();
    ctx.ellipse(state.fishPos.x + 30, state.fishPos.y + 34, 210, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,250,255,0.5)';
    for (let i = 0; i < 3; i++) {
      ctx.lineWidth = 2.6 - i * 0.5;
      ctx.beginPath();
      ctx.ellipse(state.fishPos.x, state.fishPos.y + 16, 70 + i * 46, 15 + i * 8,
        0, state.time * (1.6 - i * 0.3), state.time * (1.6 - i * 0.3) + Math.PI * 1.45);
      ctx.stroke();
    }
  }
  if (state.mode === 'chase' && state.chase) {
    const ch = state.chase;
    const hopY = Math.abs(Math.sin(ch.hopT)) * (ch.phase === 'lunge' ? 6 : 26);
    ctx.fillStyle = 'rgba(30,16,8,0.35)';
    ctx.beginPath(); ctx.ellipse(ch.x, 512, 52, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawFish(ctx, ch.x, ch.y - hopY, 128,
      (ch.phase === 'lunge' ? -0.22 : Math.sin(ch.hopT) * 0.3), ch.fish.species,
      { flip: true, wiggle: state.time * 16 });
    if (ch.phase === 'telegraph') {
      const pulse = 1 + Math.sin(state.time * 16) * 0.14;
      ctx.save();
      ctx.translate(ch.x - 20, ch.y - 96);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ff5a4a';
      ctx.strokeStyle = '#7a1408';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 2);
      ctx.restore();
    }
  }
  if (state.mode === 'caught' && state.lastCatch) {
    const c = state.lastCatch;
    const len = 105 + Math.min(130, c.kg * 14);
    drawFish(ctx, 408, 486 + Math.sin(state.time * 3) * 6, len,
      Math.PI / 2 + Math.sin(state.time * 5) * 0.16, c.species,
      { wiggle: state.time * 8 });
  }
  if (state.mode === 'brawl' && state.brawl) {
    const b = state.brawl;
    ctx.fillStyle = 'rgba(30,16,8,0.35)';
    ctx.beginPath(); ctx.ellipse(b.x, 510, 58, 9, 0, 0, Math.PI * 2); ctx.fill();
    drawDiver(ctx, b.x, b.feetY, state.time, {
      scale: 1.02, punch: b.punch, windup: b.windup, maskUp: b.maskUp,
      mood: b.phase === 'calm' || b.phase === 'leave' ? 'calm' : 'angry',
      thumbsUp: b.phase === 'calm' && !b.speech.startsWith('And'),
    });
    if (b.phase === 'telegraph') {
      const pulse = 1 + Math.sin(state.time * 16) * 0.14;
      ctx.save();
      ctx.translate(b.x - 58, b.feetY - 216);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ff5a4a';
      ctx.strokeStyle = '#7a1408';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 2);
      ctx.restore();
    }
    if (b.speech && (b.phase === 'calm' || b.phase === 'leave')) {
      ctx.font = '800 19px system-ui, sans-serif';
      const w = ctx.measureText(b.speech).width + 34;
      const bx = Math.min(1150 - w, b.x - 30), by = b.feetY - 252;
      ctx.fillStyle = 'rgba(255,250,238,0.97)';
      ctx.strokeStyle = 'rgba(90,60,30,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, 42, 14);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 44, by + 42);
      ctx.lineTo(bx + 58, by + 60);
      ctx.lineTo(bx + 72, by + 42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a2a18';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.speech, bx + w / 2, by + 22);
    }
  }
  if (state.diverFarewell) {
    const f = state.diverFarewell;
    drawDiver(ctx, f.x, f.y + 58, state.time,
      { scale: 0.9, maskUp: 1, mood: 'calm', thumbsUp: true });
    ctx.strokeStyle = 'rgba(230,250,255,0.6)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(f.x, f.y + 30, 56, 13, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Chum slick: a golden cloud of crumbs drawing fish in.
  if (state.chumActive) {
    const ca = state.chumActive;
    const fade = Math.min(1, ca.timer / 6);
    const slick = ctx.createRadialGradient(ca.x, ca.y, 8, ca.x, ca.y, 128);
    slick.addColorStop(0, `rgba(255,214,120,${0.34 * fade})`);
    slick.addColorStop(0.65, `rgba(255,190,90,${0.16 * fade})`);
    slick.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = slick;
    ctx.beginPath(); ctx.ellipse(ca.x, ca.y, 132, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,232,170,${0.85 * fade})`;
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399 + state.time * 0.35;
      const r = 16 + ((i * 37) % 104);
      ctx.beginPath();
      ctx.arc(ca.x + Math.cos(a) * r, ca.y + Math.sin(a) * r * 0.3, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.mode === 'alien' && state.alienChoice) {
    ctx.fillStyle = 'rgba(30,16,8,0.35)';
    ctx.beginPath(); ctx.ellipse(478, 510, 56, 9, 0, 0, Math.PI * 2); ctx.fill();
    drawAlien(ctx, 472, 508, state.time, { scale: 1.14, mood: 'caught' });
  }
  if (state.alienEvent) {
    const ev = state.alienEvent;
    const t = 1 - Math.max(0, ev.timer) / 3.0;
    if (ev.kind === 'sold') {
      drawAlien(ctx, ev.x, ev.y - t * 150, state.time, { scale: 1.0, mood: 'caught', beam: 0.55 });
      // Government helicopter winching him away.
      const hx = ev.x + 190 - t * 130, hy = 150;
      ctx.strokeStyle = 'rgba(20,24,36,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx - 20, hy + 26); ctx.lineTo(ev.x + 6, ev.y - t * 150 - 240); ctx.stroke();
      ctx.fillStyle = '#1c2430';
      ctx.beginPath(); ctx.ellipse(hx, hy, 62, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(hx + 48, hy - 8, 64, 11);
      ctx.fillRect(hx + 104, hy - 26, 9, 34);
      ctx.strokeStyle = '#1c2430';
      ctx.lineWidth = 5;
      const ra = state.time * 34;
      ctx.beginPath();
      ctx.moveTo(hx - Math.cos(ra) * 92, hy - 30 - Math.sin(ra) * 5);
      ctx.lineTo(hx + Math.cos(ra) * 92, hy - 30 + Math.sin(ra) * 5);
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.font = '900 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOVT', hx - 6, hy + 6);
    } else {
      drawAlien(ctx, ev.x, ev.y - t * t * 330, state.time, { scale: 1.0, mood: 'free', beam: Math.min(1, t * 2.4) });
    }
  }
  if (state.mode === 'mermaid' && state.mermaidChoice) {
    drawMermaid(ctx, 556, 552, state.time, { scale: 1.16, mood: 'offer', tailLift: 0.85 });
    ctx.strokeStyle = 'rgba(230,250,255,0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(566, 556, 86, 17, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.mermaidEvent) {
    const ev = state.mermaidEvent;
    const mood = ev.kind === 'rob' ? 'sly' : 'kind';
    drawMermaid(ctx, 566, 548, state.time, { scale: 1.0, mood, tailLift: ev.kind === 'rob' ? 1 : 0.7 });
    ctx.strokeStyle = 'rgba(230,250,255,0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(566, 556, 86, 17, 0, 0, Math.PI * 2); ctx.stroke();
    if (ev.fish) {
      const hop = Math.abs(Math.sin(state.time * 6)) * 46;
      drawFish(ctx, 486, 512 - hop, 104, ev.kind === 'rob' ? 0.5 : -0.4, ev.fish.species,
        { flip: ev.kind === 'rob', wiggle: state.time * 12 });
    }
  } else if (state.mermaidHelp && state.mode !== 'mermaid') {
    // Her tail splashes out in the lake between catches.
    const tx = 900 + Math.sin(state.time * 0.4) * 130;
    ctx.strokeStyle = 'rgba(230,250,255,0.5)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(tx, 566, 54, 12, 0, 0, Math.PI * 2); ctx.stroke();
    drawMermaid(ctx, tx, 574, state.time, { scale: 0.62, mood: 'kind', tailLift: 1 });
  }
  for (const bb of state.bubbles) {
    ctx.strokeStyle = 'rgba(220,246,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(bb.x - bb.r * 0.35, bb.y - bb.r * 0.35, bb.r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of state.rings) {
    ctx.strokeStyle = `rgba(230,250,255,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,226,190,${Math.max(0, r.alpha * 0.45)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y + 2, r.r * 0.82, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Splash droplets: bright cores with short falling streaks.
  ctx.lineCap = 'round';
  for (const d of state.drops) {
    ctx.strokeStyle = 'rgba(220,246,255,0.35)';
    ctx.lineWidth = Math.max(1, d.size * 0.4);
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - d.size * 1.5);
    ctx.lineTo(d.x, d.y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242,252,255,0.95)';
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,190,0.8)';
    ctx.beginPath(); ctx.arc(d.x - d.size * 0.3, d.y - d.size * 0.3, d.size * 0.42, 0, Math.PI * 2); ctx.fill();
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
  drawGrade(ctx, state, state.time);
  drawHud(ctx, state);
  if (state.mode === 'caught') drawCatchCard(ctx, state);
  if (state.mode === 'alien') drawAlienChoice(ctx, state);
  if (state.mode === 'mermaid') drawMermaidChoice(ctx, state);
  if (state.panel !== 'none') drawShopPanel(ctx, state);
  if (state.mode === 'dayend') drawDayEnd(ctx, state);
}

// ---------- input: mouse, keyboard and panel buttons ----------

function pressAction() {
  audio.ensure();
  if (state.panel !== 'none' || state.mode === 'dayend') return;
  if (state.mode === 'alien' || state.mode === 'mermaid') return; // choose with the buttons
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
  } else if (state.mode === 'chase' || state.mode === 'brawl') {
    dodgeAttempt();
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
    if (['reeling', 'bite', 'flying', 'chase', 'brawl', 'soaked', 'alien', 'mermaid'].includes(state.mode)) return;
    state.spotIndex = Number(id.slice(5));
    state.spot = SPOTS[state.spotIndex];
    if (state.mode === 'waiting') state.mode = 'aim';
    say(state.spot.name, state.spot.hint, 2.6);
  } else if (id === 'shop') state.panel = state.panel === 'shop' ? 'none' : 'shop';
  else if (id === 'log') state.panel = state.panel === 'log' ? 'none' : 'log';
  else if (id === 'close-panel') state.panel = 'none';
  else if (id === 'sell-all' && state.basket.length) {
    state.coins += state.basketValue;
    state.daySoldValue += state.basketValue;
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
  } else if (id === 'cut-line') cutLine();
  else if (id === 'throw-chum') throwChum();
  else if (id.startsWith('chum-tier:')) {
    state.chumTier = Number(id.slice(11));
    cycleChumHint();
  } else if (id.startsWith('buy-chum:')) {
    const tier = Number(id.slice(9));
    const chum = CHUMS[tier];
    if (state.coins >= chum.price) {
      state.coins -= chum.price;
      state.chumStock[tier] += 1;
      state.chumTier = tier;
      say(`${chum.name} ×${state.chumStock[tier]} in the bag`, `${chum.blurb} · G throws it`, 3);
      audio.coin();
    }
  } else if (id === 'alien-sell') resolveAlien(true);
  else if (id === 'alien-free') resolveAlien(false);
  else if (id === 'mermaid-release') resolveMermaid(false);
  else if (id === 'mermaid-help') resolveMermaid(true);
  else if (id === 'next-day') nextDay();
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
  else if (event.code === 'Digit1' && state.mode !== 'alien' && state.mode !== 'mermaid') runButton('spot:0');
  else if (event.code === 'Digit2' && state.mode !== 'alien' && state.mode !== 'mermaid') runButton('spot:1');
  else if (event.code === 'Digit3') runButton('spot:2');
  else if (event.code === 'KeyX') cutLine();
  else if (event.code === 'KeyG') throwChum();
  else if (event.code === 'KeyC') cycleChum();
  else if (state.mode === 'alien' && event.code === 'Digit1') resolveAlien(true);
  else if (state.mode === 'alien' && event.code === 'Digit2') resolveAlien(false);
  else if (state.mode === 'mermaid' && event.code === 'Digit1') resolveMermaid(false);
  else if (state.mode === 'mermaid' && event.code === 'Digit2') resolveMermaid(true);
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
window.EMBERLIGHT = { state, pressAction, releaseAction, cutLine, hookFish, update, startBrawl, dodgeAttempt, throwChum, cycleChum, startAlien, resolveAlien, startMermaid, resolveMermaid, giftFish, runButton };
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
