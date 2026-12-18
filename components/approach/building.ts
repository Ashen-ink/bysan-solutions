import { Mesh, type Act, type V } from "./mesh";
import { groundFloor } from "./cafe";
import { upperFloor, deck, floorPose } from "./loft";
import { district } from "./district";
import { step, separation, roofLift } from "./step";
import { street, planter, cafe, arrival, iron, chalk, stone, vermilion } from "./street";

const bay = 4.78;
const leftPier = -1.1;
const roofBay = 5.895;
const ground = 0.21;
const eave = 8.37;
const sash = 0x444846;
const trim = 0xf4f0e7;

const assembled =
  (from: number, to: number, lift = 4, split = 0): Act =>
  (p) => {
    const build = step(p, 1.18 + from * 0.345, 1.18 + to * 0.357);
    return { fade: build, offset: [0, 0, split * separation(p, from, to) + lift * (1 - build)] };
  };
const open =
  (from: number, to: number): Act =>
  (p) => {
    const t = step(p, 2 + from, 2 + to);
    return { fade: t, offset: [0, 0, 0.36 * (1 - t)] };
  };

// Five open bays along the pavement. The columns, the glazing behind
// them and the joinery above use the same straight frame.
function arcade(m: Mesh) {
  m.group(assembled(0.035, 0.37, 1.43), "arcade");
  for (let i = 0; i <= 5; i++) {
    const x = leftPier + i * bay;
    m.box(x - 0.177, 13.234, ground, 0.354, 0.622, 4.17 - ground, stone, 0.267);
    m.box(x - 0.175, 13.201, ground, 0.35, 0.691, 0.217, trim, 0.272);
    m.box(x - 0.129, 13.845, ground + 0.219, 0.258, 0.027, 3.622, trim, 0.158);
    m.box(x - 0.181, 11.623, 3.868, 0.362, 2.219, 0.214, stone, 0.182);
  }
  m.group(assembled(0.123, 0.491, 2.15), "arcade");
  m.box(-1.416, 13.215, 3.987, 24.364, 0.684, 0.383, stone, 0.298);
  m.box(-1.385, 13.905, 4.063, 24.311, 0.046, 0.047, sash, 0.181);
  m.box(-1.461, 11.656, 4.22, 24.564, 2.575, 0.138, trim, 0.24);
  for (let i = 0; i < 5; i++) {
    const x = leftPier + bay * i;
    m.group(assembled(0.13 + i * 0.023, 0.486 + i * 0.023, 1.766), "arcade");
    for (let j = 0; j < 7; j++) m.box(x + 0.191, 11.739 + j * 0.199, 4.114, 4.389, 0.084, 0.087, 0xb98764, 0.123);
    // A separate brass reveal at the main door.
    if (i === 2) {
      for (const u of [x + 0.266, x + bay - 0.324]) m.box(u, 13.731, ground, 0.067, 0.111, 3.767, 0xb79665, 0.112);
      m.box(x + 0.284, 13.736, 3.864, bay - 0.583, 0.123, 0.089, 0xb79665, 0.114);
    }
  }
}

function stair(m: Mesh) {
  m.group((p) => {
    const u = step(p, 1.018, 1.146);
    return { offset: [0, 0, 0.58 * (1 - u)], fade: u };
  }, "stair");
  // The top step opens directly onto the shared space, beyond the workshop.
  m.place(0, 2.677, 0, 0, () => {
    const n = 26,
      tread = 0.31,
      rise = deck / n,
      x = 23.2;
    for (let i = 0; i < n; i++) {
      const y = 12.63 - (i + 1) * tread;
      m.box(x, y, rise * i, 1.81, tread + 0.008, rise, stone, 0.37);
      if (i % 2 === 0) {
        m.post(x + 1.76, y + 0.13, rise * (i + 1), 0.97, 0.027, iron, 5);
        m.post(x + 0.05, y + 0.13, rise * (i + 1), 0.97, 0.027, iron, 5);
      }
    }
    for (const side of [x + 0.05, x + 1.76]) {
      m.rod([side, 12.52, 0.106], [side, 4.48, 4.49], 0.089, iron);
      m.rod([side, 12.52, 1.104], [side, 4.48, 5.65], 0.044, iron);
    }
    m.box(22.82, 2.28, deck - 0.22, 2.19, 2.31, 0.22, stone);
    for (let j = 0; j < 2; j++) {
      m.box(x + 1.68, 2.43 + j * 1.92, 0, 0.132, 0.132, deck - 0.22, iron);
    }
    rail(m, 24.96, 2.34, deck, 0, 2.21);
    rail(m, 22.96, 2.34, deck, 1.98, 0);
  });
}

function rail(m: Mesh, x: number, y: number, z: number, w: number, d: number) {
  const n = Math.ceil(Math.hypot(w, d) * 3.2);
  for (let i = 0; i <= n; i++)
    m.box(x + (w * i) / n - 0.017, y + (d * i) / n - 0.017, z, 0.034, 0.034, 1.027, iron, 0.14);
  m.rod([x, y, z + 1.037], [x + w, y + d, z + 1.037], 0.038, iron, 6);
  m.rod([x, y, z + 0.115], [x + w, y + d, z + 0.115], 0.029, iron, 5);
}

function gallery(m: Mesh) {
  upperFloor(m);
  m.group(assembled(0.45, 0.76, 3.37, 7.567));
  for (let i = 0; i <= 4; i++) {
    const x = -0.99 + i * roofBay;

    m.box(x - 0.11, -1.66, deck, 0.22, 0.214, eave - deck, trim);
    m.box(x - 0.11, 9.49, deck, 0.22, 0.26, eave - deck, trim);
    m.box(x - 0.122, -1.66, eave - 0.24, 0.244, 11.47, 0.24, trim);
  }
  m.box(-1.1, -1.66, deck, 23.8, 0.19, eave - deck, trim);
  for (const [y, depth] of [
    [-1.47, 1.791],
    [3.141, 6.429],
  ])
    m.box(-1.1, y, deck, 0.181, depth, eave - deck, trim);
  m.box(-1.1, 0.321, deck, 0.144, 2.82, eave - deck, -2);
  m.box(-1.1, 0.321, deck + 1.964, 0.181, 2.82, eave - deck - 1.964, trim);
  m.box(-0.98, 9.477, deck, 23.57, 0.05, eave - deck, -2);
  m.box(22.62, -1.463, deck, 0.076, 10.95, eave - deck, -2);
  for (let i = 0; i < 23; i++) m.box(-0.99 + i * 1.072, 9.509, deck, 0.067, 0.085, eave - deck, trim, 0.2);
  for (let i = 0; i < 12; i++) m.box(22.702, -1.446 + i * 0.987, deck, 0.088, 0.078, eave - deck, trim, 0.21);
  for (const dz of [0.09, 2.81, 3.59]) {
    m.box(-1.069, 9.525, deck + dz, 23.739, 0.067, 0.069, trim);
    m.box(22.711, -1.45, deck + dz, 0.072, 11.06, 0.069, trim);
  }
  m.group(floorPose);
  for (let i = 0; i < 2; i++) {
    m.box(22.75, 5.157 + i * 1.976, deck, 0.194, 0.081, 2.84, sash);
    m.box(22.957, 6.038 + i * 0.168, deck + 1.032, 0.079, 0.043, 0.684, stone);
  }
  m.box(22.75, 5.157, deck + 2.84, 0.194, 2.057, 0.075, sash);
  rail(m, -1.256, 13.775, deck, 24.27, 0);
  rail(m, 23.026, 9.61, deck, 0, 4.165);
  rail(m, -1.256, 9.61, deck, 0, 4.165);
  m.group(assembled(0.45, 0.76, 3.37, 7.567));
  // Thin projecting screens shade alternate glazing bays.
  for (const a of [-0.736, 6.118, 18.92]) {
    for (let i = 0; i < 9; i++) m.box(a + i * 0.34, 9.716, deck, 0.081, 0.466, eave - deck, 0xb59776, 0.219);
  }
  m.box(-1.314, 9.645, eave - 0.14, 24.206, 0.921, 0.14, chalk, 0.55);
}

// A single folded section per bay. The opaque slope faces the street
// corner, and the short high side admits light above the brick reveal.
function roof(m: Mesh) {
  const rise = 1.932,
    base = eave - 0.102,
    depth = 11.892;
  for (let i = 0; i < 4; i++) {
    m.group(assembled(0.592 + i * 0.046, 0.859 + i * 0.047, 3.71, roofLift), "roof");
    const left = -0.99 + i * roofBay;
    const right = left + roofBay;
    const high = left + 1.055;
    const at = (v: number, y: number, dz = 0): V => [high + v * (right - high), y, base + rise * (1 - v) + dz];
    const y0 = -1.883,
      y1 = y0 + depth;
    // Zinc standing seams on top, wood lining under the cantilever.
    m.face(at(0, y0), at(1, y0), at(1, y1), at(0, y1), trim, 0.31);
    m.face(at(0, y0, -0.14), at(1, y0, -0.14), at(1, y1, -0.14), at(0, y1, -0.14), 0xd4b696, 0.143);
    for (let j = 0; j < 8; j++) {
      const v = j / 8;
      m.face(at(v, y0), at(v, y1), at(v, y1, 0.04), at(v, y0, 0.04), stone, 0.106, 4);
    }
    for (const y of [y0, y1]) {
      m.face(at(0, y), at(1, y), at(1, y, -0.141), at(0, y, -0.141), stone, 0.364);
      m.triangle([left, y, base], [high, y, base], [high, y, base + rise - 0.141], -2, 0.246);
      m.triangle([high, y, base], [high, y, base + rise - 0.142], [right, y, base], y === y1 ? -2 : trim, 0.296);
      m.rod([left, y, base], [high, y, base + rise - 0.034], 0.075, stone, 4, 0.075, 0.239);
      for (let j = 0; j < 6; j++) {
        const f = j / 6;
        m.box(
          high + (right - high) * f - 0.039,
          y - 0.038,
          base - 0.059,
          0.078,
          0.085,
          rise * (1 - f) - 0.018,
          trim,
          0.149,
        );
      }
    }
    // High light, mullions and two deep ties visible in the exploded view.
    m.face([left, y0, base], [left, y1, base], at(0, y1, -0.045), at(0, y0, -0.045), -2, 0.25);
    m.box(high - 0.066, y0, base + rise - 0.065, 0.174, depth, 0.089, stone, 0.19);
    m.box(left - 0.041, y0, base - 0.169, 0.164, depth, 0.187, sash, 0.181);
    m.box(right - 0.059, y0, base - 0.153, 0.152, depth, 0.174, stone, 0.21);
    m.box(left - 0.038, y1 - 0.059, base - 0.202, roofBay + 0.085, 0.178, 0.209, stone, 0.217);
    for (let j = 1; j < 11; j++) {
      const y = y0 + (j * depth) / 11;
      m.rod([left, y, base], [high, y, base + rise - 0.095], 0.042, stone, 4);
    }
    for (const y of [2.771, 6.716]) {
      m.box(left, y, base - 0.154, roofBay, 0.138, 0.166, 0xc49262, 0.164);
      m.rod(at(0, y, -0.175), at(0.941, y, -0.17), 0.084, 0xc49262, 4);
      m.rod(at(0, y, -0.174), [left, y, base], 0.081, 0xc49262, 4);
      m.rod(at(0, y, -0.176), [high, y, base - 0.01], 0.038, sash, 4);
    }
  }
}

function trading(m: Mesh) {
  for (const x of [-0.861, 3.919, 13.479, 18.259]) {
    const lag = x * 0.014;
    m.group((p) => {
      const t = step(p, 2.03 + lag, 2.58 + lag);
      return { offset: [0, 13.871 * (1 - t), 3.028 * (1 - t)], stretch: [1, t, t], fade: step(t, 0, 0.18) };
    }, "awnings");
    const y = 13.871,
      z = 3.028;
    const w = 4.296;
    m.rod([x, y, z], [x + w, y, z], 0.069, iron, 6);
    const canvas = 0xffe7c5;
    m.face([x, y, z], [x + w, y, z], [x + w, y + 1.932, z - 0.541], [x, y + 1.932, z - 0.541], canvas, 0.263);
    m.box(x, y + 1.932, z - 0.727, w, 0.042, 0.191, canvas, 0.167);
    m.box(x, y + 1.973, z - 0.704, w, 0.014, 0.026, vermilion, 0.02);
    for (const xx of [x + 0.054, x + w - 0.054]) m.rod([xx, y, z - 0.906], [xx, y + 1.924, z - 0.552], 0.029, iron);
  }
  m.group(open(0.32, 0.71), "awnings");
  // One marker over the single entrance, readable from the crossing.
  m.box(8.388, 13.837, 1.177, 0.083, 0.796, 2.574, vermilion, 0.172);
  for (const h of [1.167, 3.752]) m.box(8.351, 13.8, h, 0.148, 0.918, 0.071, iron, 0.143);
  for (let i = 0; i < 3; i++)
    m.box(8.468, 13.962, 3.171 - 0.157 * i, 0.023, 0.488 - 0.086 * i, 0.046, stone, 0.015);
  // Continue the shared table outside under the canopy. Leave the
  // centre bay free all the way from the street to the counter.
  for (const x of [1.356, 15.891]) {
    for (const u of [x + 0.128, x + 3.129]) m.box(u, 14.264, 0, 0.093, 0.634, 0.876, sash, 0.196);
    m.box(x, 14.147, 0.877, 3.424, 0.871, 0.108, 0xc39264, 0.236);
    if (x > 10) {
      for (let i = 0; i < 4; i++)
        m.box(
          x + 0.17 + 0.801 * i,
          14.365,
          0.985,
          0.611,
          0.45,
          0.082 + 0.084 * (i % 3),
          i === 1 ? vermilion : stone,
          0.176,
        );
    } else {
      for (let j = 0; j < 4; j++)
        m.post(x + 0.287 + j * 0.784, 14.545, 0.988, 0.166, 0.103, j % 2 ? trim : iron, 7);
    }
  }
  for (const x of [2.967, 17.502]) {
    arrival(m, x, 13.781, ground, 1.45, iron, 2.33 + 0.008 * x, 0, "working");
  }
  m.group(open(0.22, 0.63));
  for (const x of [5.666, 14.79]) planter(m, x, 15.072, 0, 1.618);
  [
    [3.82, 16.59, 0, 2, 1],
    [7.972, 17.071, 0, 0, 0],
    [13.282, 16.43, 0, 3, 1],
    [17.69, 16.322, 0, 4, 0],
    [22.283, 16.966, 0, 5, 1],
    [5.034, 11.624, deck, 1, 1],
    [11.324, 11.75, deck, 3, 0],
    [15.487, 11.514, deck, 6, 1],
    [21.309, 11.478, deck, 7, 0],
  ].forEach(([x, y, z, n, shade], i) => {
    const offset = i * 0.039;
    m.group(open(0.14 + offset, 0.6 + offset), z > 0 ? "terrace" : "square");
    cafe(m, x, y, z, n, !!shade, offset);
  });
  // Approach from the pavement, the entry bay and the terrace aisle.
  for (const [x, y, a, coat, start, distance, z = 0] of [
    [1.27, 15.63, 4.62, iron, 2.17, 2.32],
    [1.15, 16.27, 5.43, vermilion, 2.38, 1.42],
    [7.161, 15.55, 4.68, chalk, 2.25, 1.1],
    [9.48, 15.94, 3.83, iron, 2.55, 1.7],
    [11.59, 13.08, 1.21, vermilion, 2.41, 1.44],
    [12.26, 13.64, 3.15, iron, 2.32, 1.22],
    [11.12, 16.98, -1.33, chalk, 2.49, 2.68],
    [16.82, 15.47, 4.93, iron, 2.28, 1.46],
    [17.51, 15.5, 3.95, vermilion, 2.5, 0.71],
    [20.7, 15.9, 4, chalk, 2.59, 0.81],
    [21.23, 15.44, 4.52, iron, 2.33, 1.12],
    [22.08, 12.4, 1.33, vermilion, 2.47, 0.72],
    [23.88, 15.855, 3.721, chalk, 2.29, 1.45],
    [8.17, 12.32, 0.53, vermilion, 2.34, 1.33, deck],
    [8.95, 12.48, 3.43, iron, 2.56, 1.22, deck],
    [18.43, 11.53, 1.53, chalk, 2.27, 1.13, deck],
    [17.64, 11.66, 1.17, iron, 2.51, 1.25, deck],
    [2.21, 11.08, 0.71, iron, 2.19, 0.92, deck],
    [13.4, 12.94, 1.32, iron, 2.39, 2.51, deck],
  ]) {
    arrival(m, x, y, z, a, coat, start, distance);
  }
  arrival(m, 23.791, 10.507, (16 * deck) / 26, -Math.PI / 2, vermilion, 2.08, 4.65, "stairs");
}

export function makeBuilding() {
  const m = new Mesh();
  street(m);
  groundFloor(m);
  arcade(m);
  stair(m);
  gallery(m);
  roof(m);
  trading(m);
  district(m);
  m.group();
  return m;
}
