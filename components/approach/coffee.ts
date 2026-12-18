import type { Mesh } from "./mesh";
import { books, brass, chair, cup, foliage, linen, moss, oak, oxblood, steel, walnut } from "./fittings";
import { chalk, iron, person, stone, vermilion } from "./street";

const z = 0.237;
const pi = Math.PI;
const soapstone = 0x494a43;
const maple = 0xddb987;

// The bar faces the shared door. A lower oak leaf extends past the service
// counter to form three pour-over seats. The left end is open for staff.
function backBar(m: Mesh) {
  // The rear credenza contains a merchandising niche and a separate wet bench.
  m.box(2.876, -1.533, z, 7.924, 0.806, 0.893, walnut, 0.2);
  m.box(2.778, -1.547, z + 0.893, 8.107, 0.872, 0.083, steel, 0.265);
  for (let i = 1; i < 10; i++) m.box(2.876 + i * 0.79, -0.731, z + 0.09, 0.018, 0.012, 0.8, iron, 0.08);
  m.box(3.112, -1.501, z + 0.976, 4.193, 0.09, 1.387, oxblood, 0.176);
  for (const u of [3.082, 5.175, 7.271]) m.box(u, -1.488, z + 0.976, 0.057, 0.39, 1.436, walnut, 0.163);
  for (let i = 0; i < 2; i++) {
    const shelf = z + 1.588 + i * 0.748;
    m.box(3.04, -1.496, shelf, 4.337, 0.441, 0.068, maple, 0.19);
    for (let j = 0; j < 8; j++) {
      const x = 3.362 + j * 0.472;
      const h = shelf - 0.434 + (i ? 0.044 : 0);
      m.box(x, -1.36, h, 0.306, 0.217, 0.429, j < 3 ? linen : j < 6 ? oxblood : iron, 0.096);
      m.box(x + 0.035, -1.147, h + 0.14, 0.231, 0.014, 0.168, j < 3 ? vermilion : chalk, 0.04);
    }
  }
  m.box(8.354, -1.435, z + 0.978, 1.161, 0.643, 0.014, soapstone);
  m.rod([8.911, -1.49, z + 0.978], [8.911, -1.49, z + 1.438], 0.033, iron, 6);
  m.rod([8.911, -1.49, z + 1.438], [8.911, -1.087, z + 1.438], 0.036, iron, 6);
  foliage(m, 10.411, -1.083, z + 0.977, 0.518);
}
function coffeeBar(m: Mesh) {
  // Stone, stained ash and a narrow shadow gap. Guests order on the east side.
  m.box(3.488, 1.218, z, 6.845, 0.943, 0.935, oxblood, 0.215);
  m.box(9.373, 2.157, z, 0.96, 2.61, 0.935, oxblood, 0.228);
  for (let i = 0; i < 32; i++) m.box(3.531 + i * 0.213, 2.146, z + 0.123, 0.043, 0.044, 0.745, walnut, 0.044);
  for (let i = 0; i < 16; i++) m.box(10.328, 1.245 + i * 0.224, z + 0.116, 0.047, 0.055, 0.752, walnut, 0.063);
  m.box(3.08, 1.07, z + 0.935, 7.415, 1.232, 0.114, stone, 0.263);
  m.box(9.193, 2.302, z + 0.935, 1.302, 2.594, 0.114, stone, 0.267);
  m.box(3.08, 1.07, z, 0.221, 1.232, 0.935, stone, 0.219);
  m.box(9.193, 4.689, z, 1.302, 0.207, 0.935, stone, 0.219);
  m.box(2.925, 2.061, z + 0.82, 3.854, 0.598, 0.094, maple, 0.198);
  for (const x of [3.264, 6.48]) m.box(x, 2.212, z, 0.077, 0.339, 0.824, walnut, 0.146);
  m.rod([3.306, 2.464, z + 0.271], [6.531, 2.464, z + 0.271], 0.035, brass);
  for (const x of [3.697, 4.832, 5.967]) {
    highStool(m, x, 2.957);
    m.post(x, 1.684, z + 1.05, 0.026, 0.204, walnut);
    m.post(x, 1.684, z + 1.076, 0.218, 0.117, soapstone, 8);
    m.rod([x, 1.684, z + 1.295], [x, 1.684, z + 1.528], 0.054, chalk, 9, 0.179);
  }
  cup(m, 4.815, 2.456, z + 0.915);
  // Laid out in order of service, from the espresso machine to the pastry case.
  const top = z + 1.049;
  m.box(6.671, 1.185, top, 1.402, 0.824, 0.087, iron);
  m.box(6.7, 1.67, top + 0.083, 1.352, 0.332, 0.381, iron);
  m.box(6.623, 1.216, top + 0.418, 1.495, 0.81, 0.181, steel);
  m.box(6.622, 2.019, top + 0.27, 1.497, 0.062, 0.319, soapstone);
  m.box(7.077, 2.081, top + 0.417, 0.574, 0.024, 0.061, brass, 0.051);
  for (let i = 0; i < 3; i++) {
    const x = 6.898 + i * 0.47;
    m.post(x, 1.417, top + 0.325, 0.107, 0.092, iron, 7);
    m.rod([x, 1.417, top + 0.361], [x - 0.08, 1.141, top + 0.361], 0.028, walnut, 5);
    m.post(x, 1.734, top + 0.601, 0.144, 0.113, chalk, 9);
  }
  for (const x of [8.441, 8.946]) {
    m.post(x, 1.644, top, 0.382, 0.133, iron, 9);
    m.rod([x, 1.644, top + 0.382], [x, 1.644, top + 0.699], 0.069, walnut, 9, 0.175);
    m.post(x, 1.644, top + 0.699, 0.041, 0.178, iron);
  }
  m.box(9.497, 2.128, top, 0.742, 1.499, 0.081, walnut);
  for (const x of [9.504, 10.211]) for (const y of [2.142, 3.616]) m.post(x, y, top, 0.55, 0.024, iron, 4);
  for (const x of [9.504, 10.211]) m.box(x - 0.017, 2.119, top + 0.534, 0.034, 1.529, 0.032, brass, 0.106);
  for (const y of [2.142, 3.616]) m.box(9.488, y - 0.015, top + 0.534, 0.736, 0.03, 0.031, brass, 0.122);
  for (let i = 0; i < 8; i++)
    m.crown(
      9.701 + (i % 2) * 0.321,
      2.361 + Math.floor(i / 2) * 0.354,
      top + 0.172,
      0.12,
      0.146,
      0.081,
      i % 3 ? oak : maple,
      6,
    );
  m.box(9.354, 4.046, top, 0.373, 0.506, 0.055, iron);
  m.box(9.555, 4.036, top + 0.044, 0.069, 0.524, 0.35, iron);
  cup(m, 10.106, 4.444, top);

  // Two posts carry the work light. Keep the sightline above the pickup clear.
  for (const x of [3.369, 9.947]) m.post(x, 1.22, top, 1.456, 0.032, brass, 5);
  m.box(3.084, 1.153, z + 2.444, 7.143, 0.131, 0.095, brass, 0.119);
  for (const x of [4.22, 5.38, 6.54, 7.7, 8.86]) {
    m.post(x, 1.219, z + 2.205, 0.246, 0.024, iron, 5);
    m.box(x - 0.205, 1.02, z + 2.167, 0.41, 0.398, 0.087, linen, 0.125);
  }
}

function highStool(m: Mesh, x: number, y: number) {
  for (const d of [-0.207, 0.207]) m.box(x + d - 0.033, y - 0.194, z, 0.065, 0.388, 0.619, walnut, 0.158);
  m.box(x - 0.244, y - 0.03, z + 0.267, 0.49, 0.06, 0.04, brass);
  m.box(x - 0.247, y - 0.224, z + 0.619, 0.494, 0.448, 0.075, maple, 0.27);
}

function windowTables(m: Mesh) {
  m.box(-1.051, -0.426, z, 0.881, 6.566, 0.348, walnut);
  m.box(-1.055, -0.49, z + 0.282, 0.198, 6.763, 0.911, moss);
  for (let i = 0; i < 3; i++) {
    const y = 0.633 + i * 2.213;
    m.box(-0.863, y - 1.031, z + 0.35, 0.696, 2.084, 0.139, 0x919576, 0.171);
    m.box(0.361, y - 0.225, z, 0.473, 0.45, 0.068, iron, 0.18);
    m.post(0.597, y, z, 0.741, 0.076, iron, 6);
    m.box(0.068, y - 0.53, z + 0.741, 1.026, 1.058, 0.078, stone, 0.262);
    chair(m, 1.357 + (i % 2) * 0.121, y + 0.076, z, 0.118 - 0.099 * i, walnut);
    if (i === 1) books(m, 0.343, y - 0.26, z + 0.826, 2);
    else cup(m, 0.621, y + 0.227, z + 0.823);
  }
}
function communalTable(m: Mesh) {
  // A drop-in rail holds books, a small plant and a work light along the spine.
  for (const x of [3.752, 7.238]) m.box(x, 4.972, z, 0.164, 1.301, 0.732, walnut);
  m.box(3.25, 4.822, z + 0.732, 4.81, 1.601, 0.093, maple, 0.25);
  m.box(3.464, 5.571, z + 0.827, 4.365, 0.112, 0.022, walnut, 0.158);
  for (let i = 0; i < 3; i++) {
    const x = 4.151 + i * 1.515;
    chair(m, x, 4.524, z, -pi / 2 + 0.05 - i * 0.08, linen, 0.31);
    chair(m, x + (i === 1 ? 0.178 : -0.051), 6.761, z, pi / 2 - 0.09 + i * 0.086, linen, 0.31);
  }
  for (const x of [3.602, 7.624]) m.post(x, 5.629, z + 0.833, 0.734, 0.029, iron, 5);
  m.box(3.503, 5.535, z + 1.552, 4.224, 0.19, 0.117, soapstone, 0.106);
  books(m, 3.83, 5.808, z + 0.827, 2);
  books(m, 6.348, 4.997, z + 0.826, 3);
  for (const x of [4.569, 7.456]) cup(m, x, 5.232, z + 0.829);
  cup(m, 5.419, 6.082, z + 0.828);
}
function windowBar(m: Mesh) {
  // Window seats face the street. Keep the end of the ledge out of the entry bay.
  m.box(4.164, 10.397, z + 0.906, 4.637, 0.801, 0.097, oak, 0.23);
  for (const x of [4.224, 8.635]) m.box(x, 10.418, z, 0.123, 0.766, 0.908, walnut, 0.221);
  for (const x of [4.986, 6.473, 7.953]) highStool(m, x, 10.086);
  cup(m, 6.657, 10.742, z + 1.009);
  books(m, 7.871, 10.561, z + 1.009, 1);
  foliage(m, 4.422, 10.727, z + 1.003, 0.324);
}

function lounge(m: Mesh) {
  // Low upholstered furniture and an inset rug in the quiet street corner.
  m.slab(-0.647, 7.421, z, 4.256, 3.328, 0xd7c5a8, 0.172);
  for (let i = 0; i < 8; i++) m.slab(-0.539 + 0.082 * i, 7.488, z + 0.008, 0.021, 3.194, walnut, 0);
  m.box(-0.998, 7.846, z, 0.977, 2.966, 0.256, walnut);
  m.box(-1.045, 7.857, z + 0.185, 0.193, 2.974, 0.704, oxblood);
  for (let j = 0; j < 3; j++) m.box(-0.858, 7.871 + j * 0.977, z + 0.258, 0.882, 0.955, 0.213, 0xbb5940, 0.199);
  for (const [a, b, angle] of [
    [2.482, 8.12, 0.207],
    [2.698, 9.833, -0.308],
  ]) {
    m.place(a, b, z, angle, () => {
      m.box(-0.457, -0.484, 0.224, 0.883, 0.968, 0.205, linen);
      m.box(0.299, -0.477, 0.383, 0.236, 0.957, 0.537, linen);
      for (const y of [-0.537, 0.467]) m.box(-0.421, y, 0, 0.898, 0.084, 0.586, walnut, 0.211);
    });
  }
  m.box(0.46, 8.41, z, 0.997, 1.689, 0.316, soapstone);
  m.box(0.316, 8.21, z + 0.318, 1.205, 2.044, 0.099, stone);
  books(m, 0.606, 8.488, z + 0.422, 3);
  cup(m, 0.781, 9.828, z + 0.418);
  foliage(m, -0.455, 7.027, z, 0.892);
}

export function coffee(m: Mesh) {
  m.place(2.82, 0, 0, 0, () => backBar(m));
  m.place(2.82, 0.69, 0, 0, () => coffeeBar(m));
  // This seat rail also forms the spine of a double-sided garment display.
  m.box(1.682, 0.57, z, 0.982, 4.71, 0.416, walnut);
  m.box(1.879, 0.552, z + 0.324, 0.22, 4.788, 0.613, walnut);
  for (let i = 0; i < 2; i++) {
    const y = 1.71 + i * 2.277;
    m.box(2.089, y - 1.094, z + 0.409, 0.687, 2.171, 0.108, moss);
    m.box(3.044, y - 0.218, z, 0.391, 0.433, 0.734, walnut);
    m.box(2.806, y - 0.488, z + 0.731, 0.943, 0.981, 0.071, stone);
    chair(m, 4.037, y - 0.048, z, i ? -0.073 : 0.11, oak);
    cup(m, 3.331, y + 0.066, z + 0.804);
  }
  // Continue the table in the shop display. Keep the street and the back
  // of the fitting rooms available for people who are sitting down.
  m.mark("store");
  m.place(1.918, 1.697, 0, 0, () => communalTable(m));
  m.place(9.536, 0, 0, 0, () => windowBar(m));
  m.place(21.587, 9.339, 0, Math.PI, () => windowTables(m));
  lounge(m);
}

export function coffeeGuests(m: Mesh) {
  person(m, 10.159, 1.462, z, 1.507, iron, 0, false, true);
  person(m, 11.837, 4.688, z, 0.045, linen, 0.03, false, true);
  person(m, 13.147, 6.175, z, -pi / 2, walnut, 0.038);
  person(m, 7.652, 3.647, z + 0.191, -pi / 2, moss, 0, true);
  person(m, 6.02, 8.428, z, -pi / 2, vermilion, 0, true, true);
  person(m, 9.096, 6.219, z, pi / 2, walnut, 0, true, true);
  person(m, 2.427, 3.994, z, 0, stone, 0, true);
  person(m, 4.012, 3.987, z, pi, iron, 0, true);
  person(m, 16.009, 10.086, z + 0.191, pi / 2, iron, 0, true, true);
  person(m, 2.647, 9.894, z, 2.813, moss, 0, true);
  person(m, 22.107, 6.496, z, pi, iron, 0, true);
  person(m, 20.086, 6.501, z, -0.044, vermilion, 0, true);
}
