import type { Mesh, V } from "./mesh";
import { books, brass, foliage, linen, moss, oak, oxblood, steel, walnut } from "./fittings";
import { chalk, iron, person, stone } from "./street";

const z = 0.237;
const ink = 0x252b36;
const smoke = 0x81908f;

// A translucent-looking vertical strip in a narrow brushed metal frame.
function mirror(m: Mesh, x: number, y: number, w: number, h: number) {
  m.box(x, y, z, w, 0.088, h, steel, 0.324);
  m.box(x + 0.044, y + 0.088, z + 0.067, w - 0.088, 0.018, h - 0.115, 0xb9c4bd, 0.106);
  const at = (u: number, v: number): V => [x + u * w, y + 0.109, z + v * h];
  m.face(at(0.045, 0.456), at(0.955, 0.797), at(0.955, 0.857), at(0.045, 0.516), 0xdce0d8, 0);
  m.face(at(0.045, 0.554), at(0.955, 0.895), at(0.955, 0.914), at(0.045, 0.573), stone, 0);
}

// The hems, sleeves and turned shoulders distinguish hanging apparel from
// folded items, even at the scale of the street plan.
function garment(m: Mesh, x: number, color: number, id: number) {
  const hem = 0.314 + (id % 4) * 0.131;
  m.post(x, 0, 1.804, 0.163, 0.021, brass, 4);
  const at = (u: number, h: number, t = 0): V => [x - 0.206 * u + t, u, h];
  for (const s of [-1, 1]) {
    m.face(at(0, 1.849), at(s * 0.279, 1.714), at(s * 0.347, hem, -0.064), at(0, hem, 0.031), color, 0.18, 7);
    m.face(
      at(s * 0.279, 1.714),
      at(s * 0.443, 1.598),
      at(s * 0.513, Math.max(hem + 0.186, 0.86), 0.079),
      at(s * 0.293, 1.122, 0.022),
      color,
      0.148,
      7,
    );
    m.rod(at(0, 1.832), at(s * 0.357, 1.67), 0.069, color, 5, 0.099, 0.069);
  }
}

function rails(m: Mesh, length: number, groups: [number, number[]][]) {
  // Slender portals bolted through a stone shelf. Separate groups by colour.
  m.box(-0.061, -0.412, 0, length + 0.122, 0.824, 0.128, 0xb9afa0, 0.244);
  for (const x of [0, length]) {
    m.box(x - 0.038, -0.41, 0.128, 0.076, 0.82, 0.044, iron);
    m.box(x - 0.03, -0.031, 0.132, 0.06, 0.062, 1.895, iron, 0.15);
  }
  m.box(-0.028, -0.032, 1.956, length + 0.056, 0.064, 0.064, iron, 0.17);
  for (const [start, colors] of groups) colors.forEach((color, i) => garment(m, start + 0.253 * i, color, i));
}

function changingRooms(m: Mesh) {
  // Two rectangular booths. The drawn curtain leaves the bench and mirror visible in plan.
  for (const x of [17.59, 20.023, 22.474]) m.box(x, -1.555, z, 0.114, 2.748, 2.437, linen, 0.248);
  for (let i = 0; i < 2; i++) {
    const x = 17.692 + 2.441 * i;
    m.slab(x, -1.549, z, 2.349, 2.728, 0xc4af97, 0.054);
    m.box(x, -1.57, z, 2.329, 0.143, 2.44, walnut, 0.184);
    mirror(m, x + 0.802, -1.42, 1.29, 2.273);
    m.box(x + 0.094, -0.991, z, 0.562, 1.176, 0.476, oak, 0.168);
    m.box(x + 0.099, -0.978, z + 0.477, 0.554, 1.166, 0.106, moss, 0.168);
    m.box(x, 1.082, z + 2.327, 2.365, 0.064, 0.067, iron, 0.135);
    const n = i === 0 ? 9 : 14;
    const point = (j: number, h: number): V => [
      x + 2.365 - (i === 0 ? 0.114 : 0.122) * j,
      1.095 + 0.136 * (j % 2),
      z + h,
    ];
    for (let j = 0; j < n; j++)
      m.face(
        point(j, 0.032),
        point(j + 1, 0.032),
        point(j + 1, 2.33),
        point(j, 2.33),
        j % 2 ? 0x883b32 : 0xb25440,
        0.138,
        5,
      );
  }
  // The back bar runs all the way to the fitting rooms.
  m.box(13.81, -1.502, z, 3.67, 0.451, 1.846, oxblood, 0.124);
  for (let i = 0; i < 3; i++) {
    const h = z + 0.514 + i * 0.579;
    m.box(13.776, -1.528, h, 3.749, 0.584, 0.064, oak, 0.128);
    for (let j = 0; j < 3; j++)
      m.box(14.02 + j * 1.074, -1.371, h + 0.066, 0.852, 0.398, 0.296, j === i ? walnut : linen, 0.154);
  }
  m.box(18.583, 2.283, z, 2.083, 0.655, 0.366, walnut);
  m.box(18.47, 2.218, z + 0.368, 2.306, 0.785, 0.187, linen, 0.181);
}

function bag(m: Mesh, x: number, y: number, h: number, color: number) {
  m.box(x, y, h, 0.657, 0.375, 0.424, color, 0.25);
  m.box(x - 0.017, y + 0.204, h + 0.257, 0.691, 0.183, 0.114, color, 0.128);
  m.box(x + 0.278, y + 0.377, h + 0.171, 0.103, 0.027, 0.151, brass, 0.156);
  for (const i of [0.092, 0.251]) {
    for (const u of [0.136, 0.49]) m.box(x + u, y + i, h + 0.421, 0.04, 0.041, 0.232, color, 0.197);
    m.box(x + 0.135, y + i, h + 0.647, 0.394, 0.041, 0.041, color, 0.197);
  }
}

// This is the dry end of the same plinth as the coffee register. A small
// step between worktop heights separates liquids and folded textiles.
function counterDisplay(m: Mesh) {
  m.box(13.309, 3.805, z, 3.839, 1.687, 0.594, walnut, 0.238);
  m.box(13.309, 3.698, z + 0.594, 3.987, 1.889, 0.106, stone, 0.212);
  m.box(13.416, 3.709, z + 0.698, 0.134, 1.844, 0.417, brass, 0.211);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const x = 13.815 + i * 0.741,
        y = 3.93 + j * 0.519;
      for (let n = 0; n <= (j + i) % 3; n++)
        m.box(
          x + n * 0.016,
          y + n * 0.016,
          z + 0.706 + n * 0.08,
          0.561,
          0.382,
          0.079,
          [ink, linen, oxblood, oak][(i + j * 2) % 4],
          0.135,
        );
    }
  m.box(16.082, 3.934, z + 0.702, 1.04, 1.441, 0.258, smoke, 0.12);
  bag(m, 16.342, 4.22, z + 0.962, oxblood);
  bag(m, 16.16, 4.871, z + 0.962, ink);
}

// A headless tailor's mannequin with a nipped waist and contrasting lapels.
function form(m: Mesh, coat: number, long: boolean) {
  m.box(-0.33, -0.227, 0, 0.66, 0.454, 0.044, brass);
  m.post(0, 0, 0.04, 1.714, 0.032, brass, 6);
  const seam = (i: number, h: number, dx: number, dy: number): V => [
    dx * Math.cos((i * Math.PI) / 5),
    dy * Math.sin((i * Math.PI) / 5),
    h,
  ];
  for (let j = 0; j < 10; j++) {
    const a = (n: number) => seam(n, long ? 0.206 : 0.642, long ? 0.453 : 0.342, long ? 0.304 : 0.22);
    const b = (n: number) => seam(n, 1.026, 0.204, 0.155);
    const c = (n: number) => seam(n, 1.486, 0.317, 0.207);
    const d = (n: number) => seam(n, 1.628, 0.106, 0.099);
    m.face(a(j), a(j + 1), b(j + 1), b(j), coat, 0.11, 1);
    m.face(b(j), b(j + 1), c(j + 1), c(j), coat, 0.106, 1);
    m.face(c(j), c(j + 1), d(j + 1), d(j), coat, 0.09, 4);
  }
  for (const s of [-1, 1]) {
    m.rod([s * 0.24, 0, 1.424], [s * 0.442, 0.085, 0.749], 0.118, coat, 6, 0.076, 0.134);
    m.triangle(
      [0, 0.184, 1.082],
      [s * 0.186, 0.202, 1.482],
      [s * 0.069, 0.127, 1.599],
      long ? walnut : linen,
      0.152,
    );
  }
  m.post(0, 0, 1.613, 0.153, 0.11, oak);
  m.post(0, 0, 1.767, 0.048, 0.123, brass);
}

export function retail(m: Mesh) {
  m.mark("bar");
  counterDisplay(m);
  m.mark("store");
  // Coats face the wall mirror. The other side is a two-table banquette.
  m.place(1.58, 0.559, z, Math.PI / 2, () =>
    rails(m, 4.757, [
      [0.428, [iron, ink, ink, smoke, smoke]],
      [2.198, [walnut, oak, linen, stone, linen, oxblood, oxblood, iron, ink]],
    ]),
  );
  m.place(-0.909, 4.721, 0, -Math.PI / 2, () => mirror(m, 0, 0, 3.896, 2.26));
  // The reading table ends on a stepped shelf, flush with the dining edge.
  m.box(3.728, 6.526, z, 1.451, 1.586, 0.816, walnut);
  m.box(3.627, 6.503, z + 0.817, 1.556, 1.647, 0.129, oak);
  books(m, 4.383, 7.475, z + 0.949, 4);
  bag(m, 3.964, 6.759, z + 0.949, iron);
  // Opposite windows alternate between places to sit and pieces on display.
  m.place(4.134, 10.736, z, 0, () =>
    rails(m, 4.284, [
      [0.359, [moss, moss, linen, linen, chalk, chalk]],
      [2.515, [iron, ink, ink, oxblood, walnut, walnut]],
    ]),
  );
  m.place(14.137, 8.166, z, 0, () =>
    rails(m, 4.039, [
      [0.252, [stone, linen, oak, oak, oxblood]],
      [2.123, [ink, ink, iron, iron, smoke, smoke]],
    ]),
  );
  m.place(4.871, 0.128, 0, 0, () => {
    m.box(13.973, 9.135, z, 2.782, 1.757, 0.194, linen, 0.248);
    m.box(14.011, 9.173, z + 0.198, 1.371, 1.684, 0.211, 0xc4b29a, 0.197);
    m.place(14.656, 10.047, z + 0.414, -0.306, () => form(m, ink, true));
    m.place(16.071, 9.912, z + 0.198, 0.144, () => form(m, stone, false));
  });
  changingRooms(m);
  foliage(m, 17.006, -0.07, z, 0.847);
  foliage(m, 4.771, -0.649, z, 0.901);
  m.box(0.216, -1.401, z, 3.57, 0.688, 0.417, walnut);
  m.box(0.21, -1.405, z + 0.421, 3.582, 0.691, 0.095, linen);
  books(m, 2.874, -1.287, z + 0.518, 3);
}

export function shoppers(m: Mesh) {
  person(m, 0.545, 2.567, z, -0.131, linen, 0, false, true);
  person(m, 16.083, 3.111, z, 1.307, iron, 0.077);
  person(m, 14.81, 6.083, z, -1.56, ink, 0, false, true);
  person(m, 19.482, 2.594, z, 1.538, walnut, 0, true);
  person(m, 8.084, 9.687, z, 1.473, ink, 0.088);
}
