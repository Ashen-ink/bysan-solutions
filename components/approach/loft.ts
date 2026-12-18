import type { Act, Mesh, V } from "./mesh";
import { books, chair, cup, foliage, linen, moss, oak, oxblood, rounded, steel, walnut } from "./fittings";
import { deckLift, step } from "./step";
import { chalk, iron, person, planter, stone, vermilion } from "./street";

export const deck = 4.61;
const z = deck + 0.031;
const pi = Math.PI;

// The slab, its contents, and the corresponding leaders all move together.
export const floorPose: Act = (p) => ({
  layer: "upper",
  offset: [0, 0, deckLift(p)],
  ink: -2,
  fade: p > 1.015 ? 1 : 0,
});

function boom(m: Mesh, x: number, y: number, s: number) {
  const joint: V = [x + 0.51 * s, y, z + 1.614];
  const tip: V = [x + 1.046 * s, y - 0.282 * s, z + 1.431];
  m.post(x, y, z + 0.853, 0.183, 0.066, iron, 7);
  for (const d of [-0.034, 0.034]) {
    m.rod([x, y + d, z + 1.026], [joint[0], joint[1] + d, joint[2]], 0.024, iron, 5);
    m.rod([joint[0], joint[1] + d, joint[2]], [tip[0], tip[1] + d, tip[2]], 0.024, iron, 5);
  }
  m.crown(...joint, 0.077, 0.077, 0.077, iron, 6);
  m.rod(tip, [tip[0] + 0.168 * s, tip[1], z + 1.182], 0.109, iron, 10, 0.086);
  m.rod([tip[0] + 0.065 * s, tip[1], z + 1.344], [tip[0] + 0.087 * s, tip[1], z + 1.308], 0.11, vermilion);
}

function studio(m: Mesh) {
  // Opposed doorways open into the shared room. The side facing the
  // street has a deep sill, framed by acoustic panels on the studio side.
  m.box(-0.877, -1.38, z, 6.023, 0.262, 1.952, walnut);
  for (let i = 0; i < 27; i++) m.box(-0.716 + 0.218 * i, -1.124, z, 0.087, 0.132, 1.947, oak, 0.138);
  for (const v of [-1.103, 3.119]) {
    m.box(-0.877, v, z, 0.26, 1.426, 1.683, walnut);
    m.box(-0.62, v + 0.078, z + 0.139, 0.12, 1.243, 1.36, moss, 0.18);
  }
  m.box(-0.878, 0.321, z, 0.36, 2.804, 0.748, oak);
  m.box(-0.857, 0.322, z + 0.748, 0.101, 2.801, 0.059, iron, 0.181);
  for (const y of [0.325, 1.72, 3.083]) m.box(-0.845, y, z + 0.797, 0.086, 0.064, 1.079, walnut, 0.18);
  m.box(-0.844, 0.32, z + 1.875, 0.089, 2.827, 0.066, walnut);
  m.box(4.981, -1.305, z, 0.187, 3.951, 1.347, stone);
  m.box(4.98, 4.098, z, 0.189, 0.528, 1.347, stone);
  for (let i = 0; i < 3; i++) m.box(4.845, -1.155 + 1.251 * i, z + 0.229, 0.142, 1.122, 0.907, walnut, 0.178);
  m.box(-0.869, 4.433, z, 6.033, 0.202, 0.899, stone);
  m.box(-0.861, 4.422, z + 0.896, 6.024, 0.217, 0.048, oak, 0.169);
  rounded(m, 0.228, -0.729, z, 4.38, 0.825, 0.797, 0.107, oak, walnut);
  for (const x of [0.386, 3.764]) {
    m.box(x, -0.62, z + 0.797, 0.521, 0.451, 0.764, iron);
    for (const h of [1.009, 1.352])
      m.rod([x + 0.26, -0.178, z + h], [x + 0.26, -0.106, z + h], h > 1.28 ? 0.09 : 0.157, linen, 10);
  }
  m.box(1.142, -0.685, z + 0.806, 2.357, 0.596, 0.146, iron);
  for (let i = 0; i < 11; i++)
    m.box(
      1.242 + i * 0.208,
      -0.56 + 0.116 * Math.sin(i),
      z + 0.955,
      0.086,
      0.241,
      0.018,
      i % 3 ? stone : vermilion,
      0.051,
    );

  m.place(-0.16, -0.587, 0, 0, () => {
    rounded(m, 1.012, 1.272, z + 0.773, 2.986, 2.545, 0.122, 0.048, stone, walnut);
    m.post(2.505, 2.544, z, 0.773, 0.604, walnut, 16);
    chair(m, 0.622, 2.604, z, pi, iron, 0.39);
    chair(m, 4.362, 2.454, z, -0.172, iron, 0.39);
    for (const s of [-1, 1]) {
      boom(m, 2.502 + 0.088 * s, 2.544 + 0.433 * s, s);
      const x = 2.512 + 0.774 * s,
        y = 2.543 + 0.785 * s;
      const arc = (i: number): V => [
        x + Math.cos((i * pi) / 8) * 0.211,
        y + s * Math.sin((i * pi) / 8) * 0.223,
        z + 0.948,
      ];
      for (let i = 0; i < 8; i++) m.rod(arc(i), arc(i + 1), 0.031, iron, 4);
      for (const u of [-0.186, 0.186]) m.post(x + u, y, z + 0.893, 0.147, 0.093, iron, 7);
    }
    m.slab(2.266, 2.235, z + 0.896, 0.455, 0.661, iron, 0.131);
    for (let i = 0; i < 4; i++)
      m.slab(2.296 + 0.109 * i, 2.298, z + 0.899, 0.056, 0.138 + 0.118 * (i % 3), vermilion, 0.019);
  });
  foliage(m, 0.172, 3.891, z, 0.558);
}

function workshop(m: Mesh) {
  // Six places around one making table. No row faces away from the tutor.
  // Right-hand classroom opens west to the salon and looks east. The
  // pinboard stays behind the table instead of defining a front row.
  m.box(16.397, -1.346, z, 0.183, 3.987, 1.35, stone);
  m.box(16.397, 4.093, z, 0.183, 0.528, 1.35, stone);
  m.box(16.407, 4.433, z, 6.068, 0.204, 0.898, stone);
  m.box(16.401, 4.422, z + 0.896, 6.077, 0.217, 0.047, oak, 0.18);
  for (const y of [-1.298, 3.164]) m.box(22.333, y, z, 0.139, 1.398, 1.572, linen);
  for (const y of [0.105, 1.624, 3.106]) m.box(22.313, y, z + 0.822, 0.092, 0.063, 1.106, walnut, 0.156);
  for (const h of [0.774, 1.92]) m.box(22.297, 0.099, z + h, 0.125, 3.067, 0.067, walnut, 0.178);
  const x = 19.476,
    y = 1.903;
  const positions = [
    [-1.177, -1.202, -1.622],
    [0.026, -1.24, -1.56],
    [1.208, -1.218, -1.411],
    [-1.19, 1.214, 1.619],
    [0.062, 1.222, 1.621],
    [1.173, 1.236, 1.359],
  ];
  for (const u of [x - 1.201, x + 1.127]) m.box(u, y - 0.774, z, 0.129, 1.526, 0.745, walnut);
  m.box(x - 1.862, y - 0.927, z + 0.746, 3.724, 1.854, 0.118, oak);
  m.box(x - 1.847, y - 0.913, z + 0.863, 3.694, 1.826, 0.014, chalk, 0.174);
  positions.forEach(([dx, dy, a], i) => {
    chair(m, x + dx, y + dy, z, a, i === 1 ? oxblood : linen, 0.324);
    const u = x + dx - 0.288,
      v = y + dy * 0.49 - 0.198;
    m.slab(u, v, z + 0.886, 0.576, 0.407, linen, 0.252);
    m.slab(u + 0.125, v + 0.067, z + 0.89, 0.31, 0.165, i % 3 ? oak : moss, 0.126);
    m.box(u + 0.073, v + 0.289, z + 0.891, 0.245, 0.033, 0.032, iron, 0.034);
  });
  for (let i = 0; i < 6; i++)
    m.box(
      18.298 + i * 0.271,
      y - 0.167,
      z + 0.883,
      0.222,
      0.346,
      0.054,
      [walnut, oak, moss, vermilion, iron, linen][i],
      0.128,
    );
  books(m, 20.346, 1.696, z + 0.88, 2);
  // Full-length pin-up surface and storage on the back wall.
  m.box(16.749, -1.286, z, 5.579, 0.623, 0.875, oak);
  for (let i = 0; i < 5; i++) m.box(16.784 + i * 1.098, -0.658, z + 0.179, 1.064, 0.032, 0.59, linen, 0.266);
  m.box(16.756, -1.321, z + 0.885, 5.568, 0.124, 1.495, walnut);
  m.box(16.871, -1.214, z + 0.976, 5.328, 0.045, 1.311, linen, 0.209);
  for (let i = 0; i < 6; i++) {
    const xp = 17.041 + 0.86 * i;
    m.box(xp, -1.161, z + 1.175, 0.682, 0.015, 0.937, [oak, stone, moss, stone, vermilion, stone][i], 0.138);
    m.box(xp + 0.289, -1.146, z + 2.059, 0.129, 0.015, 0.09, walnut);
  }
  for (const u of [17.03, 17.577, 20.875]) books(m, u, -1.128, z + 0.88, 3);
  foliage(m, 21.866, 4.067, z, 0.623);
}

function salonSeat(m: Mesh, x: number, y: number, a: number, color: number) {
  m.place(x, y, z, a, () => {
    m.box(-0.507, -0.451, 0.083, 1.014, 0.896, 0.309, walnut);
    m.box(-0.579, -0.511, 0.301, 1.158, 1.022, 0.185, color);
    for (const u of [-0.639, 0.518]) m.box(u, -0.421, 0.349, 0.135, 1.061, 0.304, color);
    m.box(-0.596, 0.398, 0.374, 1.192, 0.253, 0.568, color);
    m.box(-0.471, 0.296, 0.524, 0.934, 0.178, 0.334, color, 0.14);
  });
}

// A low bookcase, deep sectional and loose chairs organise the shared
// living room. Neither door nor the path out to the terrace runs through it.
function sharedRoom(m: Mesh) {
  // Listening library and bench
  m.box(6.089, -1.338, z, 9.444, 0.639, 0.551, walnut, 0.195);
  m.box(6.017, -1.365, z + 0.551, 9.567, 0.771, 0.076, oak, 0.173);
  m.box(6.12, -1.375, z + 0.628, 9.329, 0.106, 1.65, walnut, 0.253);
  for (let i = 0; i < 8; i++) m.box(6.114 + i * 1.326, -1.287, z + 0.619, 0.064, 0.384, 1.657, oak);
  for (let i = 0; i < 3; i++) {
    const h = z + 0.623 + (i + 1) * 0.546;
    m.box(6.011, -1.342, h, 9.577, 0.494, 0.048, oak, 0.128);
    for (let j = 0; j < 7; j++) {
      const length = ((i * 17 + j * 3) % 8) + 2;
      if (length <= 3) continue;
      for (let k = 0; k < length; k++) {
        const u = 6.223 + j * 1.326 + k * 0.108;
        m.box(
          u,
          -1.196,
          h - 0.497,
          0.104,
          0.279,
          0.286 + 0.043 * ((k + i + j) % 4),
          [iron, linen, walnut, moss, linen, steel][(i + j + Math.floor(k / 3)) % 6],
          0.049,
        );
      }
    }
  }
  // Seats face each other across a broad woven rug. The aisle behind
  // them joins the two smaller rooms on the same threshold.
  m.slab(7.095, 1.214, z + 0.001, 7.266, 5.931, 0xd5b699, 0.186);
  for (const u of [7.15, 7.279, 14.103, 14.233]) m.slab(u, 1.233, z + 0.006, 0.031, 5.88, 0x945043, 0);
  for (let i = 0; i < 18; i++) m.slab(7.371 + i * 0.379, 1.302, z + 0.004, 0.016, 5.749, linen, 0);
  m.box(7.644, 5.356, z + 0.037, 6.071, 1.326, 0.389, walnut);
  m.box(7.492, 6.409, z + 0.276, 6.383, 0.352, 0.653, linen);
  m.box(7.51, 5.329, z + 0.267, 0.338, 1.256, 0.436, linen);
  m.box(13.444, 5.329, z + 0.267, 0.426, 1.256, 0.436, linen);
  for (let j = 0; j < 4; j++) {
    m.box(7.872 + 1.397 * j, 5.304, z + 0.399, 1.37, 1.116, 0.154, stone, 0.171);
    m.box(7.889 + 1.397 * j, 6.159, z + 0.553, 1.336, 0.262, 0.487, linen, 0.161);
  }
  m.box(7.847, 4.182, z + 0.079, 1.394, 1.136, 0.328, walnut);
  m.box(7.86, 4.169, z + 0.404, 1.375, 1.122, 0.149, stone, 0.176);
  m.box(8.112, 5.982, z + 0.563, 0.593, 0.18, 0.401, oxblood);
  m.box(12.773, 6.002, z + 0.555, 0.57, 0.156, 0.382, moss);
  salonSeat(m, 8.339, 2.236, 2.629, moss);
  salonSeat(m, 10.484, 2.016, 3.08, moss);
  salonSeat(m, 13.366, 3.013, -2.322, oxblood);
  m.box(9.776, 3.593, z, 2.283, 1.197, 0.352, walnut);
  m.box(9.572, 3.412, z + 0.348, 2.693, 1.518, 0.109, stone);
  m.box(12.302, 4.154, z, 0.81, 0.777, 0.472, oak);
  books(m, 9.858, 3.76, z + 0.469, 3);
  books(m, 10.368, 3.881, z + 0.469, 2);
  cup(m, 11.654, 3.709, z + 0.46);
  cup(m, 11.118, 4.5, z + 0.46);
  foliage(m, 12.732, 4.551, z + 0.476, 0.362);
  foliage(m, 5.983, 0.007, z, 0.971);
  foliage(m, 15.374, 7.733, z, 0.973);
  m.post(14.227, 6.05, z, 0.074, 0.263, walnut);
  m.post(14.227, 6.05, z + 0.07, 1.862, 0.028, iron);
  m.box(13.979, 5.807, z + 1.651, 0.496, 0.487, 0.384, linen, 0.238);
}

function sideDesks(m: Mesh) {
  // A reading table beside the west windows and a kitchenette near the landing.
  for (const x of [0.201, 4.691]) m.box(x, 7.141, z, 0.138, 1.179, 0.741, walnut);
  m.box(-0.429, 7.076, z + 0.741, 5.91, 1.311, 0.109, oak);
  for (let i = 0; i < 4; i++) {
    const x = 0.377 + i * 1.403;
    chair(m, x, 6.722, z, -pi / 2 + 0.077 * Math.cos(2 * i), linen);
    if (i === 1 || i === 3) {
      m.box(x - 0.352, 7.218, z + 0.861, 0.704, 0.451, 0.051, iron);
      m.box(x - 0.346, 7.625, z + 0.914, 0.692, 0.049, 0.419, iron);
    } else books(m, x - 0.206, 7.35, z + 0.856, i + 2);
  }
  foliage(m, 0.014, 5.582, z, 0.772);
  m.box(16.763, 4.841, z, 4.337, 0.653, 0.887, walnut);
  m.box(16.669, 4.814, z + 0.89, 4.53, 0.754, 0.061, stone);
  for (let i = 0; i < 5; i++) m.box(16.776 + i * 0.858, 5.494, z + 0.142, 0.834, 0.029, 0.686, oak, 0.2);
  m.box(17.095, 4.942, z + 0.954, 0.972, 0.451, 0.024, iron);
  m.box(17.482, 5.081, z + 0.977, 0.095, 0.277, 0.293, steel);
  for (let i = 0; i < 4; i++) cup(m, 18.535 + i * 0.383, 5.321, z + 0.952);
  foliage(m, 20.73, 5.141, z + 0.957, 0.442);
  m.box(17.69, 8.262, z, 4.055, 0.916, 0.378, walnut);
  m.box(17.638, 8.216, z + 0.381, 4.201, 0.989, 0.122, moss);
  m.box(17.65, 9.056, z + 0.355, 4.195, 0.186, 0.546, walnut);
  books(m, 18.104, 8.39, z + 0.512, 2);
  foliage(m, 16.869, 8.77, z, 0.648);
}
export function upperFloor(m: Mesh) {
  // The enclosed part of the second storey is 23.8 × 11.4 m.
  m.group(floorPose);
  m.box(-1.467, -1.894, 4.37, 24.697, 15.9, deck - 4.37, stone);
  for (let i = 0; i < 44; i++) m.slab(-1.179 + 0.556 * i, 9.763, deck + 0.009, 0.012, 3.989, 0xbfbdb4, 0);
  m.box(-1.46, 13.98, deck - 0.086, 24.748, 0.106, 0.086, chalk);
  m.box(23.17, -1.903, deck - 0.086, 0.109, 15.942, 0.086, chalk);
  m.box(-1.1, -1.66, deck, 0.199, 11.4, 0.82, stone);
  m.box(-0.899, -1.66, deck, 23.59, 0.203, 0.82, stone);
  for (const [y, d] of [
    [-1.461, 6.398],
    [7.259, 2.481],
  ])
    m.box(22.488, y, deck, 0.207, d, 0.82, stone);
  for (let j = 0; j < 5; j++) m.box(-0.997 + j * 5.895, 9.486, deck, 0.171, 0.246, 0.788, stone);
  const floor =
    (ink: number): Act =>
    (p) => ({ ...floorPose(p), ink: ink * (1 - step(p, 1.198, 1.467)) });
  m.group(floor(0.348), "lounge");
  m.slab(-0.895, -1.421, deck + 0.019, 23.38, 10.917, -3, 0.105);
  m.group(floor(0.724), "studio");
  m.slab(-0.893, -1.42, deck + 0.024, 6.072, 6.077, -3, 0.139);
  m.group(floor(0.724), "classroom");
  m.slab(16.389, -1.42, deck + 0.024, 6.091, 6.077, -3, 0.139);
  m.group(floorPose, "studio");
  studio(m);
  m.mark("classroom");
  workshop(m);
  m.mark("lounge");
  sharedRoom(m);
  sideDesks(m);
  m.group(floorPose, "terrace");
  for (const x of [-0.94, 6.963, 17.899]) {
    planter(m, x, 12.947, deck, 2.9);
    rounded(m, x + 0.033, 12.438, deck, 2.816, 0.467, 0.436, 0.136, oak);
  }
  foliage(m, -0.616, 11.165, z, 1.053);
  foliage(m, 22.412, 10.653, z, 0.831);

  m.group(() => ({ guest: true, ink: -2 }), "studio");
  for (const [x, y, a, color] of [
    [0.462, 2.017, 0, moss],
    [4.202, 1.867, pi - 0.14, walnut],
  ]) {
    person(m, x, y, z, a, color, 0, true, true);
    for (const s of [-1, 1]) m.crown(x, y + 0.131 * s, z + 1.183, 0.077, 0.051, 0.098, iron, 7);
  }
  m.mark("classroom");
  for (const [x, y, a, color] of [
    [18.299, 0.701, 1.478, iron],
    [19.502, 0.663, 1.61, stone],
    [20.684, 0.685, 1.747, vermilion],
    [18.286, 3.117, -1.557, walnut],
    [20.649, 3.139, -1.693, moss],
  ])
    person(m, x, y, z, a, color, 0, true, true);
  person(m, 21.834, 1.913, z, 3.192, iron, 0, false, true);
  m.mark("lounge");
  person(m, 8.28, 2.291, z, 1.033, stone, 0, true);
  person(m, 10.492, 2.107, z, 1.477, iron, 0, true);
  person(m, 10.272, 5.729, z, -1.496, walnut, 0, true);
  person(m, 12.909, 5.778, z, -2.157, moss, 0, true);
  m.group();
}
