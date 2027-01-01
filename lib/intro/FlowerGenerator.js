// FlowerGenerator.js — Pure mathematical 3D-like flower bouquet, golden stems, leaves, ribbon bow & sparkles.

const GOLDEN_ANGLE = 2.399963229728653;

function rgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

const PINK = rgb("#ff4fa3");
const LIGHT_PINK = rgb("#ffb5df");
const WHITE = rgb("#ffffff");
const GOLD = rgb("#ffd77a");
const PURPLE = rgb("#a56bff");

/**
 * Generates a complete symmetrical bouquet as normalized particle coordinates
 * around (0, 0). Supports two color themes:
 *  - "pinkWhite" (Scene 4: pink & white glowing bouquet with golden stems)
 *  - "goldPink"  (Scene 5–6: radiant golden & pink morphed bouquet)
 */
export function generateBouquetTargets(totalCount = 2200, variant = "pinkWhite") {
  const isGold = variant === "goldPink";
  const targets = [];

  // 10 balanced symmetrical rose heads forming a lush bouquet dome
  const heads = [
    { cx: 0, cy: -135, rad: 46, petals: 6, primary: isGold ? GOLD : PINK, rim: WHITE, count: 165 },
    { cx: -68, cy: -102, rad: 39, petals: 5, primary: isGold ? PINK : LIGHT_PINK, rim: isGold ? GOLD : WHITE, count: 135 },
    { cx: 68, cy: -102, rad: 39, petals: 5, primary: isGold ? WHITE : PINK, rim: isGold ? GOLD : LIGHT_PINK, count: 135 },
    { cx: -40, cy: -170, rad: 34, petals: 5, primary: isGold ? LIGHT_PINK : WHITE, rim: isGold ? GOLD : PINK, count: 115 },
    { cx: 40, cy: -170, rad: 34, petals: 5, primary: isGold ? GOLD : PINK, rim: WHITE, count: 115 },
    { cx: -108, cy: -54, rad: 33, petals: 5, primary: isGold ? GOLD : PINK, rim: WHITE, count: 105 },
    { cx: 108, cy: -54, rad: 33, petals: 5, primary: isGold ? PINK : WHITE, rim: isGold ? GOLD : LIGHT_PINK, count: 105 },
    { cx: -46, cy: -52, rad: 35, petals: 5, primary: isGold ? LIGHT_PINK : WHITE, rim: PINK, count: 115 },
    { cx: 46, cy: -52, rad: 35, petals: 5, primary: isGold ? GOLD : LIGHT_PINK, rim: WHITE, count: 115 },
    { cx: 0, cy: -68, rad: 36, petals: 6, primary: isGold ? PINK : PINK, rim: isGold ? GOLD : WHITE, count: 120 },
  ];

  // 1. Rose heads via polar petal curves + golden-angle layered spirals
  for (let hIdx = 0; hIdx < heads.length; hIdx++) {
    const h = heads[hIdx];
    for (let i = 0; i < h.count; i++) {
      const f = i / h.count;
      const theta = i * GOLDEN_ANGLE + hIdx * 0.4;
      const petalMod = 0.72 + 0.34 * Math.abs(Math.cos((h.petals * theta) * 0.5 + f * 2.2));
      const r = Math.sqrt(f) * h.rad * petalMod;
      const z = (1 - f) * 55 - Math.sin(theta * h.petals) * 10;

      const x = h.cx + Math.cos(theta) * r;
      const y = h.cy + Math.sin(theta) * r * 0.90;

      const col = f > 0.74 ? h.rim : f < 0.22 ? (isGold ? WHITE : GOLD) : h.primary;
      targets.push({
        x,
        y,
        z,
        r: col[0],
        g: col[1],
        b: col[2],
        size: f < 0.18 ? 1.85 : f > 0.8 ? 1.55 : 1.15 + (i % 3) * 0.32,
        opacity: f > 0.78 ? 0.98 : 0.78 + (1 - f) * 0.2,
        isSpark: i % 19 === 0,
      });
    }
  }

  // 2. Golden glowing stems converging smoothly down to the ribbon waist (0, 88)
  for (let hIdx = 0; hIdx < heads.length; hIdx++) {
    const h = heads[hIdx];
    const stemPts = 28;
    const endX = (h.cx / 120) * 16;
    for (let s = 0; s < stemPts; s++) {
      const t = s / (stemPts - 1);
      // Quadratic bezier from flower base -> waist -> handle
      const p0x = h.cx * 0.9;
      const p0y = h.cy + h.rad * 0.55;
      const p1x = h.cx * 0.42;
      const p1y = 26;
      const p2x = endX;
      const p2y = 112;
      const x = (1 - t) * (1 - t) * p0x + 2 * (1 - t) * t * p1x + t * t * p2x;
      const y = (1 - t) * (1 - t) * p0y + 2 * (1 - t) * t * p1y + t * t * p2y;

      const stemCol = isGold ? GOLD : (s % 4 === 0 ? LIGHT_PINK : GOLD);
      targets.push({
        x,
        y,
        z: -12,
        r: stemCol[0],
        g: stemCol[1],
        b: stemCol[2],
        size: 1.25,
        opacity: 0.76,
        isSpark: false,
      });
    }
  }

  // Lower stem bundle fanning subtly below the bow
  for (let i = 0; i < 85; i++) {
    const lane = (i % 7) - 3;
    const t = Math.floor(i / 7) / 12;
    targets.push({
      x: lane * (3.2 + t * 4.5),
      y: 112 + t * 92,
      z: -10,
      r: GOLD[0],
      g: GOLD[1],
      b: GOLD[2],
      size: 1.25,
      opacity: 0.85 * (1 - t * 0.25),
      isSpark: false,
    });
  }

  // 3. Delicate symmetrical leaf silhouettes fanning on left & right sides
  const leafDefs = [
    { x: -122, y: -12, ang: -2.4, len: 42 },
    { x: 122, y: -12, ang: -0.74, len: 42 },
    { x: -92, y: -146, ang: -2.15, len: 38 },
    { x: 92, y: -146, ang: -0.99, len: 38 },
    { x: -130, y: -88, ang: -2.65, len: 34 },
    { x: 130, y: -88, ang: -0.49, len: 34 },
  ];
  for (const lf of leafDefs) {
    for (let k = 0; k < 28; k++) {
      const u = k / 27;
      const spread = Math.sin(u * Math.PI) * 12 * (k % 2 === 0 ? 1 : -1);
      const lx = Math.cos(lf.ang) * (u * lf.len) - Math.sin(lf.ang) * spread;
      const ly = Math.sin(lf.ang) * (u * lf.len) + Math.cos(lf.ang) * spread;
      const col = isGold ? GOLD : LIGHT_PINK;
      targets.push({
        x: lf.x + lx,
        y: lf.y + ly,
        z: -8,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 1.15,
        opacity: 0.72,
        isSpark: false,
      });
    }
  }

  // 4. Elegant wrap cone outline (luminous veil around the bouquet)
  for (let i = 0; i < 160; i++) {
    const t = i / 159;
    const side = i % 2 === 0 ? -1 : 1;
    const topX = side * (142 + Math.sin(t * Math.PI) * 16);
    const topY = -88 + Math.sin(t * Math.PI) * 14;
    const botX = side * 20;
    const botY = 108;
    targets.push({
      x: topX + (botX - topX) * t,
      y: topY + (botY - topY) * t,
      z: 18,
      r: isGold ? GOLD[0] : PURPLE[0],
      g: isGold ? GOLD[1] : PURPLE[1],
      b: isGold ? GOLD[2] : PURPLE[2],
      size: 1.25,
      opacity: 0.58,
      isSpark: i % 16 === 0,
    });
  }

  // 5. Realistic double-looped ribbon bow + flowing ribbon tails!
  const bowY = 112;
  for (let k = 0; k < 210; k++) {
    const a = (k / 210) * Math.PI * 2;
    // Lemniscate curve for symmetric satin bow loops
    const denom = 1 + Math.sin(a) * Math.sin(a);
    const bx = (70 * Math.cos(a)) / denom;
    const by = (46 * Math.sin(a) * Math.cos(a)) / denom;
    const col = isGold ? (k % 3 === 0 ? WHITE : GOLD) : (k % 3 === 0 ? LIGHT_PINK : WHITE);
    targets.push({
      x: bx,
      y: bowY + by,
      z: 36,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 1.55,
      opacity: 0.96,
      isSpark: k % 14 === 0,
    });
  }

  // Ribbon tails gracefully curving downward
  for (let s = -1; s <= 1; s += 2) {
    for (let k = 0; k < 42; k++) {
      const u = k / 41;
      const tx = s * (8 + u * 48 + Math.sin(u * Math.PI * 1.4) * 14);
      const ty = bowY + 6 + u * 96;
      const col = isGold ? GOLD : LIGHT_PINK;
      targets.push({
        x: tx,
        y: ty,
        z: 34,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 1.4,
        opacity: 0.88 * (1 - u * 0.25),
        isSpark: k % 10 === 0,
      });
    }
  }

  // 6. Tiny sparkling halo stars around bouquet
  const remaining = Math.max(80, totalCount - targets.length);
  for (let i = 0; i < remaining; i++) {
    const ang = (i / remaining) * Math.PI * 2 + i * 0.37;
    const rad = 115 + (i % 7) * 28 + Math.sin(i * 1.9) * 18;
    const col = isGold
      ? i % 2 === 0
        ? GOLD
        : PINK
      : i % 3 === 0
      ? WHITE
      : i % 3 === 1
      ? PINK
      : GOLD;
    targets.push({
      x: Math.cos(ang) * rad * 0.96,
      y: -36 + Math.sin(ang) * rad * 1.18,
      z: Math.sin(ang * 2) * 45,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 0.95 + (i % 4) * 0.55,
      opacity: 0.72,
      isSpark: true,
    });
  }

  return targets;
}
