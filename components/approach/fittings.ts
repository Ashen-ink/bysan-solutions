import { type Mesh, type V } from "./mesh";
import { chalk, iron, stone, vermilion } from "./street";

export const oak = 0xc99869;
export const walnut = 0x714b37;
export const linen = 0xeee2ca;
export const moss = 0x617256;
const tau = Math.PI * 2;

// Small eased edges for upholstered seats and joinery.
// Draw the perimeter of the top but keep the internal facets uninked.
export function rounded(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  r: number,
  top: number,
  side = top,
) {
  r = Math.min(w / 2, d / 2, r);
  const center: V = [x + w / 2, y + d / 2, z + h];
  const count = r > 0.38 ? 7 : r > 0.14 ? 4 : 2;
  let a: V = [x + w, y + r, z];
  let b: V = [a[0], a[1], z + h];
  for (let corner = 0; corner < 4; ++corner) {
    const u = corner === 0 || corner === 3 ? w - r : r;
    const v = corner < 2 ? d - r : r;
    for (let i = 0; i <= count; ++i) {
      const theta = ((corner + i / count) * tau) / 4;
      const c: V = [x + u + Math.cos(theta) * r, y + v + Math.sin(theta) * r, z];
      if (Math.hypot(c[0] - a[0], c[1] - a[1]) < 0.0001) continue;
      const e: V = [c[0], c[1], z + h];
      m.triangle(center, b, e, top, 0.31, 2);
      m.face(a, c, e, b, side, 0.25, 5);
      a = c;
      b = e;
    }
  }
}

// Four tapering legs with a mortised back rail. Local +X faces away from the table.
export function chair(m: Mesh, x: number, y: number, z: number, angle: number, color = chalk, size = 0.292) {
  m.place(x, y, z, angle, () => {
    const k = size * 0.78;
    for (const i of [-1, 1]) {
      for (const j of [-1, 1])
        m.rod([k * i, size * 0.86 * j, 0], [k * 0.84 * i, k * j, 0.432], 0.022, walnut, 4, 0.038, 0.081);
      m.rod([k * 0.84, k * i, 0.381], [k * 1.16, k * i, 0.846], 0.032, walnut, 4);
    }
    m.box(-size * 0.94, -size, 0.398, 1.87 * size, size * 2, 0.058, walnut, 0.094);
    m.box(-size * 0.924, -size * 0.939, 0.457, 1.74 * size, size * 1.878, 0.043, color, 0.147);
    m.box(k * 1.012, -size * 1.023, 0.681, 0.063, size * 2.046, 0.194, color, 0.184);
  });
}

// Each leaf folds along a raised rib. Keep a legible silhouette in both plans.
export function foliage(m: Mesh, x: number, y: number, z: number, s = 1) {
  m.rod([x, y, z], [x, y, z + 0.54 * s], 0.25 * s, linen, 10, 0.36 * s);
  m.post(x, y, z + 0.54 * s, 0.017, 0.309 * s, walnut);
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4,
      radius = s * (0.23 + (0.46 * (i % 5)) / 4),
      height = s * (0.91 + 0.065 * i);
    const point = (u: number, v: number, h: number): V => [
      x + radius * u * Math.cos(a) - s * v * Math.sin(a),
      y + radius * u * Math.sin(a) + s * v * Math.cos(a),
      z + h,
    ];
    const attach = point(0.157, 0, height - 0.36 * s);
    const mid = point(0.61, 0, height + 0.07 * s);
    const tip = point(1, 0, height - 0.113 * s);
    m.rod(point(0, 0, 0.55 * s), attach, 0.018 * s, moss, 3);
    for (const sign of [-1, 1]) {
      const edge = point(0.56, 0.169 * sign, height - 0.09 * s);
      m.face(attach, mid, tip, edge, sign === 1 ? 0x708154 : 0x445d45, 0.079, 12);
    }
  }
}

export function books(m: Mesh, x: number, y: number, z: number, n: number) {
  const covers = [linen, iron, oak, vermilion, stone, walnut];
  for (let i = 0; i < n; i++)
    m.box(
      x + 0.018 * (i % 3),
      y + 0.035 * (i % 2),
      z + i * 0.049,
      0.38,
      0.46,
      0.048,
      covers[(i + n) % covers.length],
      0.12,
    );
}

export const oxblood = 0x873829;
export const brass = 0xb78e5d;
export const steel = 0xaaaead;

export function cup(m: Mesh, x: number, y: number, z: number) {
  m.post(x, y, z, 0.021, 0.153, stone, 12);
  m.post(x, y, z + 0.021, 0.121, 0.088, linen, 9);
  m.post(x, y, z + 0.143, 0.004, 0.075, walnut, 9);
  m.post(x + 0.091, y, z + 0.078, 0.023, 0.037, chalk, 6);
}
