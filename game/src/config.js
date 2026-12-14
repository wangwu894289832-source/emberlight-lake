// Emberlight Lake: species, fishing spots and tackle. All names and values are original.

export const VIEW = { width: 1280, height: 720, waterline: 428 };

export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', rarity: 1, minKg: 0.1, maxKg: 0.5, pricePerKg: 6,
    body: '#9fd8c9', belly: '#e8fff4', fin: '#4fae94', stripe: '#2e7d68', shape: 'slim', fight: 0.55 },
  { id: 'perch', name: 'Sun Perch', rarity: 1, minKg: 0.3, maxKg: 1.4, pricePerKg: 9,
    body: '#ffb347', belly: '#fff0c2', fin: '#e86a2a', stripe: '#9c4a12', shape: 'round', fight: 0.8 },
  { id: 'trout', name: 'Ember Trout', rarity: 2, minKg: 0.6, maxKg: 2.8, pricePerKg: 16,
    body: '#e2603f', belly: '#ffd9a8', fin: '#8f2f1d', stripe: '#6e2a1a', shape: 'slim', fight: 1.15 },
  { id: 'carp', name: 'Mirror Carp', rarity: 2, minKg: 1.2, maxKg: 5.5, pricePerKg: 12,
    body: '#c9a24b', belly: '#f7e3ac', fin: '#8a6420', stripe: '#6e4f16', shape: 'deep', fight: 1.3 },
  { id: 'catfish', name: 'Dusk Catfish', rarity: 3, minKg: 2.0, maxKg: 9.0, pricePerKg: 18,
    body: '#5b5f8f', belly: '#c9cbe8', fin: '#33365e', stripe: '#23264a', shape: 'long', fight: 1.6 },
  { id: 'eel', name: 'Moon Eel', rarity: 3, minKg: 0.8, maxKg: 3.2, pricePerKg: 28,
    body: '#7fd4e8', belly: '#e6fbff', fin: '#3a8fb0', stripe: '#ffffff', shape: 'eel', fight: 1.45 },
  { id: 'koi', name: 'Golden Koi', rarity: 4, minKg: 1.0, maxKg: 4.0, pricePerKg: 55,
    body: '#ffcf3f', belly: '#fff6cf', fin: '#ff8a2a', stripe: '#ffffff', shape: 'deep', fight: 1.35 },
  { id: 'sturgeon', name: 'Crown Sturgeon', rarity: 5, minKg: 6.0, maxKg: 18.0, pricePerKg: 45,
    body: '#8d99ae', belly: '#e8edf5', fin: '#4a5568', stripe: '#ffd166', shape: 'long', fight: 2.1 },
  // Danger species: rare, random, and the reason the scissors exist.
  // danger 'bite': lands alive and chases the angler around the dock, snapping.
  { id: 'chompfin', name: 'Snapjaw Chompfin', rarity: 3, minKg: 0.8, maxKg: 2.4, pricePerKg: 34,
    body: '#e84a5f', belly: '#ffd9c9', fin: '#8f1d33', stripe: '#5c1020', shape: 'round', fight: 1.5,
    danger: 'bite' },
  // danger 'drag': so heavy it hauls the angler off the dock into the lake.
  { id: 'mossback', name: 'Old Mossback', rarity: 5, minKg: 24.0, maxKg: 58.0, pricePerKg: 22,
    body: '#3d6b44', belly: '#9db384', fin: '#223d28', stripe: '#7fae62', shape: 'long', fight: 2.6,
    danger: 'drag' },
  // danger 'diver': not a fish at all. Rare, heavy, bubble-blowing — and
  // when he reaches the dock he takes the hook personally.
  { id: 'diver', name: 'Grumpy Diver', rarity: 3, minKg: 62.0, maxKg: 88.0, pricePerKg: 0,
    body: '#14665a', belly: '#ffd9ae', fin: '#f2c14e', stripe: '#0f4f44', shape: 'long', fight: 1.9,
    danger: 'diver' },
];

export const CUT_LINE_COST = 5; // coins lost to a fresh lure when you snip the line

export const SPOTS = [
  { id: 'shallows', name: 'Sunny Shallows', hint: 'Easy fish, quick bites — mind the teeth',
    weights: { minnow: 34, perch: 34, trout: 14, carp: 12, catfish: 3, eel: 2, koi: 1, sturgeon: 0, chompfin: 2, mossback: 0, diver: 1 },
    biteSpeed: 1.25, depthTint: 'rgba(64,190,190,0.10)' },
  { id: 'reeds', name: 'Reed Bed', hint: 'Trout and carp hide here',
    weights: { minnow: 14, perch: 22, trout: 30, carp: 20, catfish: 7, eel: 4, koi: 3, sturgeon: 0, chompfin: 4, mossback: 1, diver: 1.5 },
    biteSpeed: 1.0, depthTint: 'rgba(30,140,110,0.14)' },
  { id: 'hollow', name: 'Deep Hollow', hint: 'Slow bites, heavy fish — and something with a snorkel',
    weights: { minnow: 4, perch: 8, trout: 14, carp: 20, catfish: 26, eel: 15, koi: 6, sturgeon: 7, chompfin: 5, mossback: 3, diver: 2.5 },
    biteSpeed: 0.72, depthTint: 'rgba(20,30,110,0.20)' },
];

export const RODS = [
  { name: 'Willow Rod', castBonus: 0, tensionBonus: 0, price: 0 },
  { name: 'Bamboo Rod', castBonus: 8, tensionBonus: 0.12, price: 60 },
  { name: 'Emberglass Rod', castBonus: 16, tensionBonus: 0.26, price: 160 },
  { name: 'Kingswood Rod', castBonus: 26, tensionBonus: 0.42, price: 380 },
];

export const BAITS = [
  { name: 'Garden Worm', rareBonus: 0, price: 0 },
  { name: 'Glow Grub', rareBonus: 0.10, price: 45 },
  { name: 'Golden Lure', rareBonus: 0.22, price: 140 },
];

export const DAY_SECONDS = 180;

// Daily goal: basket value (sold + unsold) to earn in one day. Hitting it
// pays GOAL_BONUS coins once that day; the goal rises each new day.
export const GOAL_BASE = 120;
export const GOAL_STEP = 40;
export const GOAL_BONUS = 25;
export function dayGoal(day) { return GOAL_BASE + (day - 1) * GOAL_STEP; }

// Streak bonus: from the 3rd consecutive landing, each fish pays extra
// coins straight into the basket value: +$2, +$4, +$6, ... capped at +$12.
export function streakBonus(streak) {
  return streak >= 3 ? Math.min(12, (streak - 2) * 2) : 0;
}

// Last light: in the final DUSK_SECONDS the bite comes faster and rare
// fish bite more often. Both effects are applied in main.js.
export const DUSK_SECONDS = 45;
export const DUSK_RARE_BONUS = 0.08;
export const DUSK_BITE_SPEED = 1.2;

export function pickSpecies(spot, bait, rng) {
  const entries = SPECIES.map((s) => {
    let w = spot.weights[s.id] || 0;
    if (s.rarity >= 3) w *= 1 + bait.rareBonus * 3;
    if (s.rarity >= 4) w *= 1 + bait.rareBonus * 5;
    return [s, w];
  }).filter(([, w]) => w > 0);
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let roll = rng() * total;
  for (const [species, w] of entries) {
    roll -= w;
    if (roll <= 0) return species;
  }
  return entries[entries.length - 1][0];
}

export function rollWeight(species, rng) {
  const t = Math.pow(rng(), 1.6);
  return species.minKg + (species.maxKg - species.minKg) * t;
}

export function fishValue(species, kg) {
  return Math.max(1, Math.round(kg * species.pricePerKg * (1 + (species.rarity - 1) * 0.18)));
}
