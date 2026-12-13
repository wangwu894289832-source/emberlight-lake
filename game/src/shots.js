// Deterministic demo states for screenshots: ?shot=cover|cast|caught|shop
// Each state is a real moment of the game, arranged so a screenshot can be taken.

import { SPECIES, fishValue } from './config.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function sampleBasket(state) {
  const picks = [['perch', 1.05], ['trout', 1.8], ['carp', 3.4], ['minnow', 0.32]];
  state.basket = picks.map(([id, kg]) => {
    const sp = species(id);
    return { species: sp, kg, value: fishValue(sp, kg) };
  });
  state.caughtCount = state.basket.length;
  state.dayCaught = state.basket.length;
  state.basketValue = state.basket.reduce((a, c) => a + c.value, 0);
  state.bestCatch = state.basket.reduce((a, c) => (c.value > a.value ? c : a));
  state.coins = 84;
}

export function applyShot(state, name) {
  sampleBasket(state);
  state.dayT = 0.42;
  state.timeLeft = 104;
  if (name === 'cast') {
    state.mode = 'waiting';
    state.spotIndex = 1;
    state.bobber = { x: 842, y: 512 };
    state.message = 'Reed Bed — something is circling…';
    state.subMessage = 'Watch the bobber. Tiny dips are nibbles.';
  } else if (name === 'caught') {
    const sp = species('koi');
    const kg = 2.65;
    const c = { species: sp, kg, value: fishValue(sp, kg) };
    state.basket.push(c);
    state.caughtCount += 1;
    state.dayCaught += 1;
    state.basketValue += c.value;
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
    // Cover: a fish on the line, tension gauge up, basket already worth real money.
    const sp = species('trout');
    const kg = 2.1;
    state.mode = 'reeling';
    state.spotIndex = 1;
    state.hooked = { species: sp, kg, value: fishValue(sp, kg), surge: 0.4, surgeTimer: 2 };
    state.fishDistance = 6.4;
    state.fishStamina = 0.55;
    state.tension = 0.58;
    state.rodBend = 0.72;
    state.bobber = { x: 760, y: 528 };
    state.fishPos = { x: 760, y: 528 };
    state.message = 'Ember Trout on the line!';
    state.subMessage = 'Hold to reel · ease off when tension hits red';
  }
  state.spot = state.spots[state.spotIndex];
  return state;
}
