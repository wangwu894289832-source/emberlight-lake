// Emberlight Lake: species, fishing spots and tackle. All names and values are original.

export const VIEW = { width: 1280, height: 720, waterline: 428 };

export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', rarity: 1, minKg: 0.1, maxKg: 0.5, pricePerKg: 6,
    body: '#9fd8c9', belly: '#e8fff4', fin: '#4fae94', stripe: '#2e7d68', shape: 'slim', fight: 0.55 },
  { id: 'perch', name: 'Sun Perch', rarity: 1, minKg: 0.3, maxKg: 1.4, pricePerKg: 9,
    body: '#ffb347', belly: '#fff0c2', fin: '#e86a2a', stripe: '#9c4a12', shape: 'round', fight: 0.8 },
  { id: 'trout', name: 'Ember Trout', rarity: 2, minKg: 0.6, maxKg: 2.8, pricePerKg: 16,
    body: '#e2603f', belly: '#ffd9a8', fin: '#8f2f1d', stripe: '#fff3d6', shape: 'slim', fight: 1.15 },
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
];

export const SPOTS = [
  { id: 'shallows', name: 'Sunny Shallows', hint: 'Easy fish, quick bites',
    weights: { minnow: 34, perch: 34, trout: 14, carp: 12, catfish: 3, eel: 2, koi: 1, sturgeon: 0 },
    biteSpeed: 1.25, depthTint: 'rgba(64,190,190,0.10)' },
  { id: 'reeds', name: 'Reed Bed', hint: 'Trout and carp hide here',
    weights: { minnow: 14, perch: 22, trout: 30, carp: 20, catfish: 7, eel: 4, koi: 3, sturgeon: 0 },
    biteSpeed: 1.0, depthTint: 'rgba(30,140,110,0.14)' },
  { id: 'hollow', name: 'Deep Hollow', hint: 'Slow bites, heavy fish',
    weights: { minnow: 4, perch: 8, trout: 14, carp: 20, catfish: 26, eel: 15, koi: 6, sturgeon: 7 },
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
