// Painted character sprites (AI-generated, chroma-keyed to transparent WebP
// in game/assets/). The code-drawn characters in render.js remain as a
// fallback until the images load, or if they fail to load at all.
// In the screenshot pipeline, globalThis.__SPRITES__ provides
// { name: { width, height, src } } with data URIs, and the canvas shim
// turns drawImage into an SVG <image> element.

const NAMES = ['angler', 'alien', 'mermaid', 'diver'];
// 15 painted fish sprites (game/assets/fish/<species>.webp).
export const FISH_SPRITES = ['minnow', 'perch', 'trout', 'carp', 'catfish', 'eel',
  'koi', 'sturgeon', 'chompfin', 'mossback', 'bluegill', 'tench', 'pike',
  'ghostfish', 'arowana'];
NAMES.push(...FISH_SPRITES.map((id) => `fish/${id}`));
const loaded = {};

if (typeof Image !== 'undefined' && typeof location !== 'undefined') {
  for (const name of NAMES) {
    const img = new Image();
    img.src = `assets/${name}.webp`;
    loaded[name] = img;
  }
}

export function getSprite(name) {
  const injected = globalThis.__SPRITES__ && globalThis.__SPRITES__[name];
  if (injected) return injected;
  const img = loaded[name];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

// Draw a sprite centred on cx with its bottom at feetY, scaled to height.
// opts: { flip, rot, alpha }. Returns false when the sprite is unavailable.
export function drawSprite(ctx, name, cx, feetY, height, opts = {}) {
  const img = getSprite(name);
  if (!img) return false;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const w = height * (iw / ih);
  ctx.save();
  ctx.translate(cx, feetY);
  if (opts.rot) ctx.rotate(opts.rot);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  ctx.drawImage(img, -w / 2, -height, w, height);
  ctx.restore();
  return true;
}
