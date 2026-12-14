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
    body: '#f6c453', belly: '#fff3cf', fin: '#e8834a', stripe: '#d94f2a', shape: 'deep', fight: 1.35 },
  { id: 'sturgeon', name: 'Crown Sturgeon', rarity: 5, minKg: 6.0, maxKg: 18.0, pricePerKg: 45,
    body: '#8d99ae', belly: '#e8edf5', fin: '#4a5568', stripe: '#ffd166', shape: 'long', fight: 2.1 },
  { id: 'bluegill', name: 'Ember Bluegill', rarity: 1, minKg: 0.3, maxKg: 1.2, pricePerKg: 10,
    body: '#3a8fb0', belly: '#ffb347', fin: '#1f5f7a', stripe: '#123a4a', shape: 'round', fight: 0.85 },
  { id: 'tench', name: 'Opal Tench', rarity: 2, minKg: 0.8, maxKg: 3.6, pricePerKg: 15,
    body: '#8a9a4b', belly: '#e8d8a8', fin: '#5c6b2e', stripe: '#c94f4f', shape: 'deep', fight: 1.2 },
  { id: 'pike', name: 'Velvet Pike', rarity: 3, minKg: 1.5, maxKg: 7.0, pricePerKg: 24,
    body: '#3d7a44', belly: '#d8e8b0', fin: '#5b3a7a', stripe: '#e8f2c8', shape: 'long', fight: 1.8 },
  { id: 'ghostfish', name: 'Glass Ghostfish', rarity: 4, minKg: 0.5, maxKg: 1.8, pricePerKg: 70,
    body: '#d8ecf2', belly: '#ffffff', fin: '#a8c8d8', stripe: '#7fb0c4', shape: 'slim', fight: 1.5 },
  { id: 'arowana', name: 'Starfall Arowana', rarity: 5, minKg: 2.0, maxKg: 6.5, pricePerKg: 85,
    body: '#d8b25c', belly: '#f2e2b0', fin: '#b08a3a', stripe: '#8a6420', shape: 'long', fight: 2.3 },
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
  // danger 'mermaid': she offers a deal — release her (a coin flip: she
  // steals a fish or gifts one) or let her hunt for you all day.
  { id: 'mermaid', name: 'Mermaid of Emberlight', rarity: 4, minKg: 38.0, maxKg: 52.0, pricePerKg: 0,
    body: '#2ec4b6', belly: '#ffe3ec', fin: '#ff8fab', stripe: '#0e7c86', shape: 'long', fight: 1.7,
    danger: 'mermaid' },
  // danger 'alien': an off-world spy doing recon in the lake. The rarest
  // hook in the game — and the government pays $320–$480 for him.
  { id: 'alien', name: 'Alien Spy', rarity: 5, minKg: 18.0, maxKg: 32.0, pricePerKg: 0,
    body: '#7ee081', belly: '#d9f99d', fin: '#334155', stripe: '#16a34a', shape: 'round', fight: 2.0,
    danger: 'alien' },
];

export const ALIEN_BOUNTY_MIN = 320;
export const ALIEN_BOUNTY_MAX = 480;

export const CUT_LINE_COST = 5; // coins lost to a fresh lure when you snip the line

export const SPOTS = [
  { id: 'shallows', name: 'Sunny Shallows', hint: 'Easy fish, quick bites — mind the teeth',
    weights: { minnow: 26, perch: 26, bluegill: 26, trout: 12, carp: 10, tench: 6, catfish: 2, eel: 1.5, pike: 1, koi: 0.8, ghostfish: 0.4, sturgeon: 0, arowana: 0.1, chompfin: 2, mossback: 0, diver: 1, mermaid: 0.8, alien: 0.3 },
    biteSpeed: 1.25, depthTint: 'rgba(64,190,190,0.10)' },
  { id: 'reeds', name: 'Reed Bed', hint: 'Trout and carp hide here',
    weights: { minnow: 10, perch: 18, bluegill: 16, trout: 26, carp: 16, tench: 12, catfish: 6, eel: 3.5, pike: 5, koi: 2.5, ghostfish: 1, sturgeon: 0, arowana: 0.3, chompfin: 4, mossback: 1, diver: 1.5, mermaid: 1.2, alien: 0.5 },
    biteSpeed: 1.0, depthTint: 'rgba(30,140,110,0.14)' },
  { id: 'hollow', name: 'Deep Hollow', hint: 'Slow bites, heavy fish — and things that are not fish',
    weights: { minnow: 3, perch: 6, bluegill: 5, trout: 11, carp: 16, tench: 10, catfish: 22, eel: 12, pike: 12, koi: 5, ghostfish: 3.5, sturgeon: 6, arowana: 1.6, chompfin: 5, mossback: 3, diver: 2.5, mermaid: 1.8, alien: 0.9 },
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

// Chum (打窝): scatter a bag of groundbait and the swim comes alive.
// While a chum slick lasts, bites come biteMult× faster and rare fish
// (rarity ≥3 / ≥4) get rareMult3 / rareMult4× the table weight. Pricier
// chum lasts longer and pulls far richer fish — but a $45 bag needs a
// genuinely good fish to pay for itself. Bought in the shop with coins
// from selling fish; throw with G or the CHUM button, C cycles the tier.
export const CHUMS = [
  { id: 'cornmeal', name: 'Cornmeal Cloud', price: 8, seconds: 45,
    biteMult: 1.35, rareMult3: 1.5, rareMult4: 1.8,
    blurb: 'bites +35% · rare fish ×1.5' },
  { id: 'shrimp', name: 'Shrimp Feast', price: 20, seconds: 60,
    biteMult: 1.6, rareMult3: 2.2, rareMult4: 3.0,
    blurb: 'bites +60% · rare fish ×2.2' },
  { id: 'roe', name: 'Golden Roe', price: 45, seconds: 75,
    biteMult: 1.9, rareMult3: 3.2, rareMult4: 5.0,
    blurb: 'bites +90% · rare fish ×3.2 · epics ×5' },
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

export function pickSpecies(spot, bait, rng, chum = null) {
  const entries = SPECIES.map((s) => {
    let w = spot.weights[s.id] || 0;
    if (s.rarity >= 3) w *= 1 + bait.rareBonus * 3;
    if (s.rarity >= 4) w *= 1 + bait.rareBonus * 5;
    // An active chum slick pulls rare fish into the swim.
    if (chum && s.rarity >= 3) w *= chum.rareMult3;
    if (chum && s.rarity >= 4) w *= chum.rareMult4 / chum.rareMult3;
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
