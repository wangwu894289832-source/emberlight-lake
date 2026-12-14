// Deterministic demo states for screenshots: ?shot=cover|diver|caught|shop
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
  if (name === 'diver' || name === 'cast') {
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
    const sp = species('koi');
    const kg = 2.65;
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
    state.message = 'Golden Koi!';
    state.subMessage = 'A rare catch at Emberlight Lake';
  } else if (name === 'shop') {
    state.mode = 'waiting';
    state.panel = 'shop';
    state.bobber = { x: 690, y: 540 };
    state.message = '';
    state.subMessage = '';
  } else {
    // Cover: Old Mossback bursting out, angler sliding toward the edge,
    // drag meter nearly full and the scissors flashing.
    const sp = species('mossback');
    const kg = 38.0;
    state.mode = 'reeling';
    state.presentation = 'cover';
    state.timeLeft = 38;
    state.dayT = 0.79;
    state.spotIndex = 1;
    state.hooked = { species: sp, kg, value: fishValue(sp, kg), surge: 0.5, surgeTimer: 2 };
    state.fishDistance = 6.4;
    state.fishStamina = 0.55;
    state.tension = 0.84;
    state.drag = 0.78;
    state.rodBend = 1.0;
    state.bobber = { x: 830, y: 500 };
    state.fishPos = { x: 830, y: 500 };
    state.message = '⚠ Old Mossback on the line!';
    state.subMessage = 'It is dragging you in — X cuts the line!';
    // Frozen splash where the fish broke the surface.
    state.rings = [
      { x: 830, y: 512, r: 52, alpha: 0.65 },
      { x: 830, y: 512, r: 92, alpha: 0.4 },
      { x: 830, y: 512, r: 138, alpha: 0.22 },
    ];
    state.drops = [];
    // Two splash crowns: where the fish broke out and where the tail slaps.
    for (const [cx, cy, count, reach] of [[792, 514, 34, 120], [918, 506, 26, 92]]) {
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const arc = Math.sin(t * Math.PI);
        state.drops.push({
          x: cx + (t - 0.5) * reach * 2 + Math.sin(i * 12.9) * 9,
          y: cy - arc * (44 + ((i * 29) % 46)) - ((i * 17) % 16),
          size: 1.7 + ((i * 7) % 10) / 3.2,
        });
      }
    }
    // Fine spray hanging over the leap.
    for (let i = 0; i < 22; i++) {
      state.drops.push({
        x: 748 + ((i * 61) % 190),
        y: 392 + ((i * 43) % 92),
        size: 1.3 + (i % 3) * 0.7,
      });
    }
  }
  state.spot = state.spots[state.spotIndex];
  return state;
}
