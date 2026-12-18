import { type Mesh, type V } from "./mesh";

// Each fork is grown once, in model space. Sun and camera see the same gaps.
const bark = 0x554c42;
function growth(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function shoot(root: V, a: number, r: number, h: number): V {
  return [root[0] + r * Math.cos(a), root[1] + r * Math.sin(a), root[2] + h];
}
function along(a: V, b: V, t: number): V {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const foliage = [0x3e4c3c, 0x5a6949, 0x7f9059, 0x9ba56a, 0xb8c683, 0xd7d894];

function spray(m: Mesh, start: V, theta: number, s: number, rng: () => number, tone: number) {
  const pitch = rng() * 0.93 - 0.12;
  const tip = shoot(start, theta, s * 0.42 * Math.cos(pitch), s * 0.42 * Math.sin(pitch));
  const width = s * (0.099 + rng() * 0.077);
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const a = theta + (i % 2 ? 1 : -1) * (0.84 * (1 - t) + 0.26 + rng() * 0.45);
    const angle = pitch + rng() * 1.21 - 0.7;
    const len = s * (0.173 + rng() * 0.187);
    const b = along(start, tip, t);
    const c = shoot(b, a, len * Math.cos(angle), len * Math.sin(angle));
    const u = along(b, c, 0.49);
    const w = width * (0.41 + rng() * 0.22);
    const tilt = (rng() - 0.5) * 2.7;
    const left = shoot(u, a + Math.PI / 2, Math.cos(tilt) * w, Math.sin(tilt) * w);
    const right = shoot(u, a + Math.PI / 2, -Math.cos(tilt) * w, -Math.sin(tilt) * w);
    const color = foliage[Math.min(5, Math.max(0, Math.floor(tone + rng() * 3.2 - 1.45 + t)))];
    m.face(b, left, c, right, color, 0);
  }
}

export function tree(m: Mesh, x: number, y: number, s: number, seed: number) {
  const rng = growth(seed * 2355);
  m.box(x - 0.62, y - 0.62, 0.004, 1.24, 1.24, 0.052, 0xaaa79b, 0.15);
  m.slab(x - 0.567, y - 0.567, 0.058, 1.134, 1.134, 0x494945, 0);
  for (let j = 0; j < 11; j++) m.slab(x - 0.537 + j * 0.1, y - 0.54, 0.062, 0.057, 1.08, 0x949082, 0);
  const base: V = [x, y, 0.065];
  const ankle = shoot(base, seed, 0.024 * s, 0.31 * s);
  const foot = shoot(ankle, seed - 0.29, 0.048 * s, 0.72 * s);
  const fork = shoot(foot, seed - 1.1, 0.103 * s, 1.253 * s);
  m.rod(base, ankle, 0.194 * s, bark, 8, 0.148 * s, 0);
  m.rod(ankle, foot, 0.148 * s, bark, 7, 0.131 * s, 0);
  m.rod(foot, fork, 0.131 * s, bark, 7, 0.121 * s, 0);
  let stem = fork;
  const breadth = 0.89 + rng() * 0.265;
  for (let i = 0; i < 9; i++) {
    const a = seed + i * 2.4 + rng() * 0.35;
    const t = i / 8;
    const top = shoot(stem, a + 0.55, s * (0.065 + rng() * 0.125), s * (0.21 + rng() * 0.196));
    m.rod(stem, top, s * (0.124 - 0.084 * t), bark, 6, s * (0.117 - 0.09 * t), 0);
    const dist = s * breadth * (1.58 - 0.82 * t + rng() * 0.38);
    const rise = s * (1.24 + 0.35 * t + rng() * 0.65);
    const elbow = shoot(stem, a - 0.24 + rng() * 0.48, dist * 0.44, rise * (0.61 + rng() * 0.155));
    const wrist = shoot(elbow, a - 0.33 + rng() * 0.66, dist * 0.42, rise * 0.21);
    const high = shoot(wrist, a + 0.15, dist * 0.14, rise * 0.27);
    m.rod(stem, elbow, (0.065 - 0.026 * t) * s, bark, 5, 0.049 * s, 0);
    m.rod(elbow, wrist, 0.049 * s, bark, 5, 0.034 * s, 0);
    m.rod(wrist, high, 0.034 * s, bark, 4, 0.021 * s, 0);
    // Outer stems fork into a flatter crown. The central shoots lift the silhouette.
    for (let j = 0; j < 3; j++) {
      const origin = [elbow, wrist, high][j];
      const dir = a + (j === 2 ? 0.1 : j === 0 ? -1 : 1) + 0.74 * (rng() - 0.5);
      const lift = rng() * 0.64 + 0.184 + t * 0.27;
      const tip = shoot(origin, dir, (0.46 + rng() * 0.5) * s, lift * s);
      const link = shoot(along(origin, tip, 0.52), dir - 1.57, (rng() - 0.5) * 0.29 * s, 0.056 * s);
      m.rod(origin, link, 0.032 * s, bark, 4, 0.024 * s, 0);
      m.rod(link, tip, 0.024 * s, bark, 4, 0.012 * s, 0);
      for (let k = 0; k < 3; k++) {
        const from = k === 2 ? tip : link;
        const u = dir + (k === 2 ? 0 : k === 0 ? -1.21 : 1.21) + (rng() - 0.5);
        const end = shoot(from, u, s * (0.28 + rng() * 0.33), s * (rng() * 0.43 - 0.095));
        m.rod(from, end, 0.017 * s, bark, 3, 0.009 * s, 0);
        const mid = along(from, end, 0.58);
        const tone = ((end[2] - 4 * s) / s) * 0.68 + 0.73 + rng() * 1.82;
        for (let n = 0; n < 5; n++) {
          const az = u + n * 2.4;
          spray(m, n < 2 ? mid : end, az, s, rng, tone);
        }
      }
    }
    stem = top;
  }
}
export function planting(m: Mesh, x: number, y: number, z: number, w: number) {
  const rng = growth(Math.round(173 * x + y));
  m.slab(x + 0.044, y + 0.044, z + 0.462, w - 0.088, 0.442, 0x585749, 0);
  for (let i = 0; i < Math.floor(6 * w); i++) {
    const a = 2.4 * i;
    const start: V = [x + 0.14 + i * 0.164, y + 0.162 + 0.19 * rng(), z + 0.469];
    const tip = shoot(start, a, 0.124, 0.085 + rng() * 0.219);
    m.rod(start, tip, 0.019, bark, 3, 0.009, 0);
    for (let j = 0; j < 4; j++) spray(m, tip, a + j * 1.69, 0.48 + rng() * 0.124, rng, 2.26);
  }
}
