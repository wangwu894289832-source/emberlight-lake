// Deterministic demo states for screenshots: ?shot=cover|mermaid|caught|shop
// Each state is a real moment of the game, arranged so a screenshot can be taken.

import { SPECIES, fishValue, streakBonus } from './config.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function sampleBasket(state) {
  const picks = [['perch', 1.05], ['trout', 1.8], ['chompfin', 1.6], ['carp', 3.4]];
  state.basket = picks.map(([id, kg]) => {
    const sp = species(id);
    return { species: sp, kg, value: fishValue(sp, kg) };
  });
  state.caughtCount = state.basket.length;
  state.dayCaught = state.basket.length;
  state.basketValue = state.basket.reduce((a, c) => a + c.value, 0);
  state.bestCatch = state.basket.reduce((a, c) => (c.value > a.value ? c : a));
  state.coins = 84;
  state.speciesLog = { perch: 2, trout: 1, chompfin: 1, carp: 1, minnow: 3 };
  state.dangerStats = { bites: 1, soaks: 0, cuts: 2, dodges: 3 };
  state.diverStats = { landed: 0, punched: 0, dodges: 0 };
  state.chumStock = [2, 1, 1];
  state.chumTier = 2;
  state.chumActive = null;
  state.wonderStats = { aliens: 0, sold: 0, freed: 0, mermaids: 0, helped: 0, gifts: 0, robbed: 0, chumThrown: 2 };
  // The four basket fish were landed back to back: streak 4, and the
  // streak bonuses (+$2, +$4) are part of the basket value. Codex matches
  // the species log (minnow was landed on an earlier day). Basket $171
  // already passed the $120 daily goal, so its bonus is in the 84 coins.
  state.streak = state.basket.length;
  state.bestStreak = state.streak;
  state.codex = Object.keys(state.speciesLog);
  state.basketValue += streakBonus(3) + streakBonus(4);
  state.daySoldValue = 0;
  state.goalClaimed = true;
  state.lastStreakBonus = streakBonus(state.streak);
  state.lastWasNewSpecies = false;
}

export function applyShot(state, name) {
  sampleBasket(state);
  state.dayT = 0.42;
  state.timeLeft = 104;
  if (name === 'fight') {
    // Mid-fight: a Starfall Arowana bolting right on its run, line singing,
    // tension near red, wake rings behind it. It might still shake free.
    const sp = species('arowana');
    state.mode = 'reeling';
    state.spotIndex = 2;
    state.bobber = { x: 1010, y: 512 };
    state.hooked = { species: sp, kg: 4.6, value: fishValue(sp, 4.6), surge: 0.55, surgeTimer: 2.4 };
    state.fishDistance = 6.4;
    state.fishStamina = 0.62;
    state.tension = 0.84;
    state.rodBend = 0.96;
    state.holding = true;
    state.fishSwim = { x: 836, y: 528, vx: 340, vy: -46, phase: 2.1, leap: 0.62 };
    state.fishPos = { x: 836, y: 528 };
    state.fishAngle = -0.18;
    state.chumActive = { tier: 2, timer: 44, total: 75, x: 1010, y: 545 };
    state.message = 'Starfall Arowana on the line!';
    state.subMessage = 'It runs — ease off in the red or it shakes the hook!';
    state.rings = [
      { x: 742, y: 546, r: 26, alpha: 0.6 },
      { x: 700, y: 552, r: 44, alpha: 0.42 },
      { x: 652, y: 556, r: 64, alpha: 0.28 },
      { x: 1010, y: 556, r: 92, alpha: 0.3 },
    ];
    state.drops = [];
    for (let i = 0; i < 30; i++) {
      const t = i / 29;
      state.drops.push({
        x: 760 + t * 150 + Math.sin(i * 12.3) * 9,
        y: 540 - Math.sin(t * Math.PI) * (30 + ((i * 23) % 42)),
        size: 1.6 + ((i * 7) % 10) / 3.4,
      });
    }
  } else if (name === 'mermaid' || name === 'cast') {
    // The Mermaid's deal: release her (coin flip) or she hunts all day.
    // Golden Roe slick is active in the water, chum panel shows stock.
    const sp = species('mermaid');
    state.mode = 'mermaid';
    state.spotIndex = 1;
    state.bobber = { x: 842, y: 512 };
    state.codex.push('mermaid');
    state.wonderStats.mermaids = 1;
    state.mermaidChoice = { fish: { species: sp, kg: 44, value: 0 }, timer: 0 };
    state.chumActive = { tier: 2, timer: 52, total: 75, x: 842, y: 545 };
    state.message = '🧜 THE MERMAID OF EMBERLIGHT!';
    state.subMessage = 'Release her… or let her hunt for you today';
    state.rings = [
      { x: 566, y: 556, r: 60, alpha: 0.6 },
      { x: 566, y: 556, r: 104, alpha: 0.36 },
    ];
    state.drops = [];
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      state.drops.push({
        x: 500 + t * 150 + Math.sin(i * 11.3) * 8,
        y: 540 - Math.sin(t * Math.PI) * (26 + ((i * 23) % 38)),
        size: 1.6 + ((i * 7) % 9) / 3.4,
      });
    }
  } else if (name === 'diver') {
    // The Grumpy Diver mid-swing, angler hopping clear: two punches ducked,
    // one to go. He is in the codex now (6/11) but not in the basket —
    // you cannot sell a person.
    const sp = species('diver');
    state.mode = 'brawl';
    state.spotIndex = 1;
    state.bobber = { x: 842, y: 512 };
    state.codex.push('diver');
    state.diverStats = { landed: 1, punched: 0, dodges: 2 };
    state.dodgeT = 0.27;
    state.brawl = {
      fish: { species: sp, kg: 74, value: 0 }, phase: 'punch', timer: 0.2,
      dodges: 2, x: 360, feetY: 504, maskUp: 1, punch: 1, windup: 0, speech: '',
    };
    state.message = '⚠ YOU HOOKED A DIVER!';
    state.subMessage = 'Dodge his punches — three ducks and he cools off!';
    state.rings = [
      { x: 424, y: 552, r: 46, alpha: 0.6 },
      { x: 424, y: 552, r: 82, alpha: 0.38 },
    ];
    state.drops = [];
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      state.drops.push({
        x: 356 + t * 130 + Math.sin(i * 11.3) * 8,
        y: 500 - Math.sin(t * Math.PI) * (30 + ((i * 23) % 40)),
        size: 1.6 + ((i * 7) % 9) / 3.4,
      });
    }
  } else if (name === 'caught') {
    const sp = species('arowana');
    const kg = 4.6;
    const c = { species: sp, kg, value: fishValue(sp, kg) };
    state.basket.push(c);
    state.caughtCount += 1;
    state.dayCaught += 1;
    // 5th fish in a row and a new species (daily goal was already hit).
    state.streak += 1;
    state.bestStreak = state.streak;
    state.lastStreakBonus = streakBonus(state.streak);
    state.lastWasNewSpecies = !state.codex.includes(sp.id);
    if (state.lastWasNewSpecies) state.codex.push(sp.id);
    state.basketValue += c.value + state.lastStreakBonus;
    state.bestCatch = c;
    state.lastCatch = c;
    state.mode = 'caught';
    state.bobber = { x: 430, y: 430 };
    state.message = 'Starfall Arowana!';
    state.subMessage = 'A five-star catch at Emberlight Lake';
  } else if (name === 'shop') {
    state.mode = 'waiting';
    state.panel = 'shop';
    state.bobber = { x: 690, y: 540 };
    state.message = '';
    state.subMessage = '';
  } else {
    // Cover: the Alien Spy on the dock, government bounty on the table,
    // Golden Roe chum slick glowing in the water behind him.
    const sp = species('alien');
    state.mode = 'alien';
    state.presentation = 'cover';
    state.timeLeft = 96;
    state.dayT = 0.47;
    state.spotIndex = 2;
    state.bobber = { x: 950, y: 540 };
    state.codex.push('alien');
    state.wonderStats.aliens = 1;
    state.alienChoice = { fish: { species: sp, kg: 24.5, value: 428 }, timer: 0 };
    state.chumActive = { tier: 2, timer: 58, total: 75, x: 950, y: 552 };
    state.message = '🛸 YOU CAUGHT AN ALIEN SPY!';
    state.subMessage = 'Sell him to the government — or let him go';
    state.rings = [
      { x: 478, y: 556, r: 52, alpha: 0.6 },
      { x: 950, y: 556, r: 84, alpha: 0.4 },
      { x: 950, y: 556, r: 128, alpha: 0.24 },
    ];
    state.drops = [];
    for (let i = 0; i < 30; i++) {
      const t = i / 29;
      state.drops.push({
        x: 414 + t * 140 + Math.sin(i * 12.9) * 8,
        y: 536 - Math.sin(t * Math.PI) * (34 + ((i * 29) % 44)),
        size: 1.6 + ((i * 7) % 10) / 3.4,
      });
    }
  }
  state.spot = state.spots[state.spotIndex];
  return state;
}
