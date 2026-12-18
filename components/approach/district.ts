import type { Mesh, V, Act } from "./mesh";
import { chalk, iron, person, stone } from "./street";
import { step } from "./step";

// The four streets touching the central plot belong to street.ts.
const pitchX = 35.2;
const pitchY = 30.4;
const paper = 0xf1efe7;
const plaster = 0xe6e0d2;
const frame = 0x98978f;
const pavement = 0xadada5;
const glass = 0x626563;
const timber = 0xb69b77;
const leaf = 0x99a578;
const sienna = 0xe06037;
const context: Act = (p) => ({ layer: "district", fade: p >= 0.92 ? 0 : 1 });

// Keep the central nine blocks detailed. In the wider city view only the
// roofscape of the surrounding streets is visible from directly overhead.
function outerBlock(m: Mesh, u: number, v: number, x: number, y: number) {
  const key = (u + 7) * 13 + (v + 6) * 5 + u * v;
  const roof = (dx: number, dy: number, w: number, h: number, z: number) => {
    const a = x + dx, b = y + dy;
    m.box(a, b, 0, w, h, z, plaster, 0.24);
    m.slab(a + 0.22, b + 0.22, z + 0.03, w - 0.44, h - 0.44, z > 8 ? plaster : paper, 0.14);
    if (w > 8) {
      m.box(a + w - 4.1, b + 0.98, z + 0.04, 2.89, 2.28, 0.74, stone, 0.16);
      for (let j = 1; j < h / 4; j++)
        m.slab(a + 0.91, b + j * 2.31, z + 0.05, 1.32, 1.04, frame, 0.12);
    }
  };
  const z = 5 + (key % 7) * 0.93;
  switch (key % 4) {
    case 0:
      roof(2.1, 2.3, 15, 14.6, z);
      roof(18.4, 4.5, 8.1, 15.9, z + 2.8);
      break;
    case 1:
      roof(2.4, 2.7, 23.7, 6.1, z);
      roof(2.4, 9.4, 7.3, 10.2, z);
      roof(18.8, 9.4, 7.3, 10.2, z);
      break;
    case 2:
      for (let j = 0; j < 4; j++) roof(2.1 + j * 6.27, 2.7, 5.9, 11.3, z + (j % 2));
      roof(4.6, 15.2, 19.8, 4.3, 3.8);
      break;
    default:
      roof(3.3, 2.4, 21.5, 16.3, z);
      for (let j = 0; j < 5; j++)
        m.slab(x + 7.3 + 2.7 * j, y + 5.6, z + 0.04, 1.16, 9.6, stone, 0.16);
  }
}

function blocks(m: Mesh) {
  m.group(context);
  const limit = 4;
  // The street under the central site belongs to the building itself.
  m.slab(-3 - limit * pitchX - 3.1, -3 - limit * pitchY - 3.4, -0.18,
    (2 * limit + 1) * pitchX, (2 * limit + 1) * pitchY, pavement, 0);
  for (let v = -limit; v <= limit; v++) {
    for (let u = -limit; u <= limit; u++) {
      const x = pitchX * u - 3, y = pitchY * v - 3;
      if (u || v) {
        m.slab(x, y, 0, 29, 23.6, -4, 0.19);
        if (Math.abs(u) > 1 || Math.abs(v) > 1) {
          outerBlock(m, u, v, x, y);
        } else {
          m.box(x, y, -0.17, 29, 23.6, 0.168, 0xe1ded1, 0.19);
          for (const a of [x, x + 28.84]) m.box(a, y, 0.001, 0.16, 23.6, 0.025, stone, 0.085);
          for (const b of [y, y + 23.44]) m.box(x, b, 0.001, 29, 0.16, 0.025, stone, 0.085);
        }
        if (u === -1 && v === 0) m.group();
        for (let i = 0; i < 6; i++) m.slab(x + 32.04, y + 1.3 + i * 3.81, -0.15, 0.12, 2, stone, 0);
        if (u === -1 && v === 0) m.group(context);
        if (u === 0 && v === -1) m.group();
        for (let i = 0; i < 7; i++) m.slab(x + 0.8 + i * 3.82, y + 26.94, -0.15, 1.97, 0.12, stone, 0);
      }

      // The four intersections on the site perimeter never dissolve.
      const local = (u === -1 || u === 0) && (v === -1 || v === 0);
      if (local) m.group();
      const cx = x + 32.1, cy = y + 27;
      for (const d of [-1, 1]) {
        if (!u && !v && d < 0) {
          // Complete the two halves already laid in street.ts.
          for (let i = 0; i < 7; i++) {
            m.slab(20.82 + i * 0.664, cy, -0.16, 0.405, 3.02, stone, 0);
            m.slab(29, 15.45 + i * 0.664, -0.16, 2.82, 0.42, stone, 0);
          }
          continue;
        }
        for (let i = 0; i < 6; i++) {
          m.slab(cx + d * 5.32 + i * 0.59 - 1.68, cy - 3.03, -0.155, 0.338, 6.062, stone, 0);
          m.slab(cx - 2.79, cy + d * 5.74 + i * 0.59 - 1.68, -0.155, 5.58, 0.338, stone, 0);
        }
      }
      if (local) m.group(context);
    }
  }
}

function parapet(m: Mesh, x: number, y: number, h: number, w: number, d: number) {
  m.slab(x + 0.05, y + 0.05, h + 0.022, w - 0.1, d - 0.1, 0xe1ded3, 0.08);
  for (const a of [x, x + w - 0.17]) m.box(a, y, h, 0.17, d, 0.398, chalk, 0.19);
  for (const b of [y, y + d - 0.17]) m.box(x, b, h, w, 0.17, 0.398, chalk, 0.19);
}

// Recessed ribbons, projecting sills and a stair enclosure form the office tower.
function office(m: Mesh, x: number, y: number, w: number, d: number, floors: number) {
  const level = 3.33,
    h = level * floors;
  m.box(x + 0.4, y + 0.4, 0, w - 0.8, d - 0.8, h, glass, 0.29);
  for (let i = 0; i < floors; i++) {
    const z = (i + 1) * level;
    m.box(x, y, z - 0.696, w, d, 0.696, paper, 0.31);
    m.box(x - 0.202, y - 0.202, z - 0.09, w + 0.404, d + 0.404, 0.108, chalk, 0.16);
  }
  for (let j = 1; j < w - 1; j += 1.48) m.box(x + j, y + d - 0.42, 0, 0.088, 0.111, h, frame, 0.126);
  for (let j = 1; j < d - 1; j += 1.48) m.box(x + w - 0.43, y + j, 0, 0.112, 0.085, h, frame, 0.126);
  for (const p of [x + 0.41, x + w - 0.68])
    for (const q of [y + 0.41, y + d - 0.68]) m.box(p, q, 0, 0.274, 0.274, h, stone, 0.124);
  parapet(m, x, y, h, w, d);
  m.box(x + 1.26, y + 1.12, h, 4.97, 4.5, 1.805, paper, 0.25);
  m.box(x + 1.2, y + 1.06, h + 1.81, 5.09, 4.62, 0.19, chalk, 0.21);
  for (let j = 0; j < 3; j++) {
    m.box(x + w - 2.89, y + 1.06 + j * 1.73, h + 0.04, 1.73, 1.24, 0.84, frame, 0.18);
    m.slab(x + w - 2.72, y + 1.232 + j * 1.73, h + 0.89, 1.38, 0.9, glass, 0.08);
  }
}

function residence(m: Mesh, x: number, y: number, w: number, d: number, floors: number) {
  const h = floors * 3.09;
  m.box(x, y, 0, w, d, h, plaster, 0.35);
  for (let i = 0; i < floors; i++) {
    const z = i * 3.09;
    for (let j = 0; j < 5; j++) {
      const xx = x + 0.648 + (j * (w - 0.78)) / 5,
        b = (w - 0.78) / 5 - 0.63;
      m.box(xx, y + d, z + 0.39, b, 0.087, 2.12, glass, 0.23);
      m.box(xx + b * 0.46, y + d + 0.08, z + 0.39, 0.061, 0.07, 2.12, paper, 0.1);
      if ((j + i) % 3 !== 0) {
        m.box(xx - 0.24, y + d, z + 0.18, b + 0.48, 1.07, 0.19, chalk, 0.16);
        m.box(xx - 0.24, y + d + 0.97, z + 0.37, b + 0.48, 0.1, 0.55, paper, 0.18);
        m.box(xx - 0.24, y + d + 0.97, z + 1.27, b + 0.48, 0.1, 0.072, glass, 0);
      }
    }
    for (let j = 0; j < 3; j++)
      m.box(x + w, y + 0.52 + (j * (d - 0.42)) / 3, z + 0.84, 0.058, (d - 0.42) / 3 - 0.82, 1.654, glass, 0.14);
  }
  parapet(m, x, y, h, w, d);
  m.box(x + w * 0.39, y + 0.81, h, 3.1, 2.43, 1.14, paper, 0.19);
}

// The row of small shops is the interview point in the research chapter.
function shops(m: Mesh) {
  for (let j = 0; j < 4; j++) {
    const x = -35.52 + 6.19 * j,
      y = 2.24;
    const h = [8.35, 6.93, 9.5, 7.34][j];
    m.box(x, y, 0, 5.96, 10.71, h, j % 2 ? plaster : paper, 0.29);
    parapet(m, x, y, h, 5.96, 10.71);
    m.box(x + 0.88, y + 0.74, h, 2.94, 2.21, 0.87, plaster, 0.14);
    for (let i = 0; i < 3; i++) {
      m.box(x + 0.53 + i * 1.77, y + 10.71, 4.25, 1.33, 0.062, 1.776, glass, 0.15);
      m.box(x + 0.44 + i * 1.77, y + 10.73, 4.14, 1.51, 0.175, 0.13, paper, 0.14);
    }
    m.mark("shopfront");
    m.box(x + 0.35, y + 10.7, 0, 5.22, 0.106, 3.32, glass, 0.21);
    for (let k = 1; k < 4; k++) m.box(x + 0.35 + 1.275 * k, y + 10.81, 0, 0.112, 0.112, 3.32, paper, 0.14);
    m.box(x + 0.22, y + 10.71, 3.12, 5.5, 1.32, 0.134, j % 2 ? timber : stone, 0.26);
    m.box(x + 0.22, y + 11.92, 2.74, 5.5, 0.111, 0.4, j % 2 ? timber : plaster, 0.18);
    m.mark();
  }
  for (let i = 0; i < 3; i++) {
    const x = -35.47 + i * 8.31;
    m.box(x, -1.92, 0, 7.6, 3.8, 5.44, paper, 0.19);
    m.box(x + 0.62, -1.43, 5.44, 6.33, 0.78, 0.22, frame, 0.17);
  }
}

// A shallow circular reading room around a skylit courtyard.
function rotunda(m: Mesh, x: number, y: number) {
  const point = (j: number, r: number, z: number): V => [
    x + Math.cos((j * Math.PI) / 20) * r,
    y + Math.sin((j * Math.PI) / 20) * r,
    z,
  ];
  const band = (j: number, r: number, h: number, r2: number, h2: number, c: number, edge = 0.24) => {
    m.face(point(j, r, h), point(j + 1, r, h), point(j + 1, r2, h2), point(j, r2, h2), c, edge, 5);
  };
  for (let j = 0; j < 40; j++) {
    band(j, 9.4, 0.16, 9.4, 0.47, stone);
    band(j, 9.4, 0.47, 3.27, 0.47, paper);
    band(j, 7.8, 0.47, 7.8, 7.08, glass);
    band(j, 9.5, 3.7, 9.5, 3.96, stone);
    band(j, 9.5, 3.96, 7.8, 3.96, stone);
    band(j, 9.71, 7.08, 9.71, 7.51, paper);
    band(j, 9.71, 7.51, 3.27, 8.62, chalk, 0.37);
    band(j, 3.27, 8.62, 3.27, 0.47, plaster);
    const [a, b] = point(j, 9.07, 0.47);
    m.post(a, b, 0.47, 6.61, 0.134, paper, 5);
    if (j % 2 === 0) m.rod(point(j, 9.71, 7.513), point(j, 3.27, 8.623), 0.034, frame, 3, 0.034, 0);
  }
  m.post(x, y, 0, 0.16, 3.24, leaf, 22);
}

// North-lit sheds and their long loading gallery.
function sheds(m: Mesh, x: number, y: number, w: number, d: number) {
  m.box(x, y, 0, w, d, 4.45, plaster, 0.33);
  for (let i = 0; i < 7; i++) {
    const xx = x + 0.66 + (i * (w - 0.68)) / 7;
    m.box(xx, y + d, 0.48, (w - 0.68) / 7 - 0.53, 0.14, 3.34, glass, 0.26);
    m.box(xx + 0.16, y + d + 0.13, 2.74, (w - 0.68) / 7 - 0.81, 0.11, 0.12, paper, 0.19);
  }
  m.box(x - 0.21, y + d, 3.9, w + 0.38, 1.52, 0.19, stone, 0.31);
  for (let i = 0; i < 4; i++) {
    const a = y + (i * d) / 4,
      b = a + d / 4;
    m.face([x, a, 4.45], [x + w, a, 4.45], [x + w, b, 6.67], [x, b, 6.67], paper, 0.36);
    m.face([x, b, 4.45], [x + w, b, 4.45], [x + w, b, 6.67], [x, b, 6.67], glass, 0.24);
    for (let k = 1; k < w; k += 1.52) m.box(x + k, b, 4.45, 0.117, 0.12, 2.214, paper, 0.12);
    for (const xx of [x, x + w]) m.triangle([xx, a, 4.45], [xx, b, 4.45], [xx, b, 6.67], plaster, 0.32);
  }
}

function hall(m: Mesh, x: number, y: number, w: number, d: number, rows: number) {
  const b = w / rows;
  m.box(x, y, 0, w, d, 3.21, plaster, 0.255);
  for (let j = 0; j < rows; j++) {
    const a = x + b * j;
    for (const dx of [0, b]) {
      const top = a + b * 0.5,
        edge = a + dx;
      m.face(
        [edge, y - 0.21, 3.22],
        [edge, y + d + 0.21, 3.22],
        [top, y + d + 0.21, 5.18],
        [top, y - 0.21, 5.18],
        stone,
        0.275,
      );
    }
    m.triangle([a, y + d, 3.21], [a + b, y + d, 3.21], [a + b * 0.5, y + d, 5.18], paper, 0.26);
    for (let i = 0; i < 3; i++)
      m.box(a + 0.34 + (i * (b - 0.42)) / 3, y + d, 0.19, (b - 0.42) / 3 - 0.24, 0.08, 2.686, glass, 0.17);
  }
  m.box(x, y + d, 2.846, w, 1.223, 0.161, paper, 0.25);
}

function streetLife(m: Mesh) {
  const walkers = [
    [-13, 15.2],
    [-13.66, 15.48],
    [-24.09, 16.01],
    [-26.28, 16.24],
    [-32, 14.47],
    [-3.9, 18.54],
    [32.79, 17.72],
    [35.32, 17.34],
    [44, 18.23],
    [46, 19],
    [46.63, 18.7],
    [54.9, 18],
    [35.87, 2.91],
    [3.62, -11.37],
    [6.18, -11.51],
    [15.4, -11.54],
    [45.22, -11.56],
    [48.4, -12.76],
    [34.54, -14],
    [22.8, 26.54],
    [17.35, 29.25],
    [15.91, 29.5],
    [9.2, 33.44],
    [9.87, 33.56],
    [15.6, 34.58],
    [8, 38.43],
    [13.23, 43.06],
    [16.03, 43.36],
    [-17.54, 30.5],
    [-16.99, 30.3],
    [41.13, 30.28],
    [44.32, 30.48],
    [38, 42.11],
    [43.91, 42.48],
    [44.6, 42.21],
  ];
  walkers.forEach(([x, y], i) => {
    const crossing = (x < -3 && x > -9.2) || (y > 20.6 && y < 27.4);
    const z = crossing ? -0.17 : 0.006;
    const heading = i === 19 ? -Math.PI / 2 : i === 12 ? Math.PI / 2 : i % 4 < 2 ? Math.PI : 0;
    const c = Math.cos(heading), s = Math.sin(heading);
    m.group((p) => {
      const d = (p + 0.4) * (1.04 + (i % 5) * 0.21);
      return {
        ...context(p),
        actor: [z, 1, 0, 1 - step(p, 0.45, 0.79)],
        walk: [x, y, heading, d],
        offset: [c * d, s * d, 0],
      };
    }, "pedestrians");
    person(m, x, y, z, heading, i % 5 === 0 ? sienna : iron, 0);
  });
  m.group(context);
  for (const [x, y, w, d] of [
    [-0.4, 34, 5.8, 2.21],
    [16.67, 34, 5.84, 2.21],
    [0.3, 39, 5.1, 2.45],
    [16.72, 39, 5.19, 2.45],
  ]) {
    m.box(x, y, 0.03, w, d, 0.42, plaster, 0.16);
    m.slab(x + 0.12, y + 0.12, 0.46, w - 0.24, d - 0.24, leaf, 0.1);
    m.box(x, y + d, 0.03, w, 0.41, 0.43, timber, 0.24);
  }
  for (const x of [1, 6.42, 11.58, 16.92, 22.27]) {
    m.box(x, 43.33, 0.027, 0.16, 3.6, 2.99, iron, 0.11);
    m.box(x, 43.17, 2.91, 0.16, 3.91, 0.27, paper, 0.097);
  }
  for (let i = 0; i < 47; i++) m.box(0.82 + i * 0.465, 43.19, 3.18, 0.135, 3.9, 0.117, paper, 0.08);
  for (const [x, y] of [
    [-32.83, 16.33],
    [-27.18, 16.16],
    [39.6, 44.6],
    [46.8, 44.6],
    [53.63, 44.55],
  ]) {
    m.post(x, y, 0, 2.4, 0.062, iron, 3);
    m.post(x, y, 2.24, 0.41, 1.31, stone, 10);
  }
}

export function district(m: Mesh) {
  blocks(m);
  m.group(context);
  residence(m, -35.93, -31.43, 14.69, 9.81, 5);
  residence(m, -34.48, -20.17, 20.96, 5.27, 3);
  residence(m, -19.82, -31.47, 8.47, 9.83, 4);
  m.group(context);
  office(m, 0.12, -28.61, 13.49, 15.94, 7);
  office(m, 14.23, -24.44, 7.51, 11.77, 3);
  m.group(context, "windows");
  office(m, 37.51, -28.93, 18.74, 14.32, 4);
  m.group(context);
  shops(m);
  m.group(context);
  rotunda(m, 46.97, 8.4);
  m.group(context);
  sheds(m, -35.26, 32.38, 20.93, 13.85);
  m.group(context);
  hall(m, 35.09, 33.37, 22.27, 8.36, 3);
  streetLife(m);
}
