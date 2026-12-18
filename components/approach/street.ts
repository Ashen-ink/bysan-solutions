import { Mesh, type V } from "./mesh";
import { tree, planting } from "./trees";
import { step } from "./step";

export const iron = 0x292c2a,
  stone = 0xf8f6ed,
  chalk = 0xfffdf4,
  vermilion = 0xff4d24;
const wood = 0xb79373;
const tau = 2 * Math.PI;

// Feet, hips, shoulders and hands are in the pedestrian's own frame.
export function person(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  angle: number,
  coat = iron,
  stride = 0.25,
  seated = false,
  working = false,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const point = (i: number, j: number, h: number): V => [x + i * c - j * s, y + i * s + j * c, z + h];
  const hips = seated ? 0.51 : 0.9;
  const face = 0xc79677;
  for (const side of [-1, 1]) {
    const foot = point(seated ? 0.38 : stride * side, 0.091 * side, 0.07);
    const knee = point(seated ? 0.38 : 0.05 + stride * 0.48 * side, 0.1 * side, seated ? 0.5 : 0.48);
    m.rod(foot, knee, 0.054, iron, 5, 0.073, 0);
    m.rod(knee, point(0, 0.085 * side, hips), 0.073, iron, 5, 0.096, 0);
    m.rod(foot, [foot[0] + 0.12 * c, foot[1] + 0.12 * s, foot[2] - 0.01], 0.067, 0x151614, 5, 0.047, 0);
    const shoulder = point(0.02, 0.186 * side, hips + 0.46);
    const elbow = point(
      working ? 0.176 : seated ? 0.075 : -0.045 - side * stride * 0.52,
      0.216 * side,
      hips + (working ? 0.311 : 0.22),
    );
    const hand = point(
      working ? 0.471 : seated ? 0.32 : 0.11 - side * stride * 0.86,
      0.198 * side,
      working ? hips + (seated ? 0.408 : 0.24) : seated ? hips + 0.095 : hips + 0.025,
    );
    m.rod(shoulder, elbow, 0.079, coat, 5, 0.055, 0);
    m.rod(elbow, hand, 0.058, coat, 5, 0.045, 0);
    m.rod(hand, [hand[0], hand[1], hand[2] - 0.09], 0.048, face, 5, 0.04, 0);
  }
  m.rod(point(0, 0, hips - 0.046), point(0.02, 0, hips + 0.448), 0.189, coat, 7, 0.209, 0.12);
  m.rod(point(0.02, 0, hips + 0.448), point(0.03, 0, hips + 0.54), 0.209, coat, 7, 0.087, 0);
  const [i, j, h] = point(0.042, 0, hips + 0.669);
  m.crown(i, j, h, 0.12, 0.119, 0.16, face, 6);
  m.crown(i - 0.027 * c, j - 0.027 * s, h + 0.06, 0.14, 0.131, 0.119, 0x21211f, 6);
}

// The last stride comes to rest at (x,y,z). A guest already seated or
// working at the counter shifts their weight instead of sliding with a chair.
export function arrival(
  m: Mesh, x: number, y: number, z: number, heading: number, coat: number,
  start: number, distance: number, role: "walking" | "seated" | "working" | "stairs" = "walking",
) {
  const stairs = role === "stairs";
  const duration = stairs ? 0.84 : 0.235 + 0.073 * distance;
  const end = Math.min(3, start + duration);
  const c = Math.cos(heading), s = Math.sin(heading);
  m.group((p) => {
    const visible = step(p, start, Math.min(end, start + 0.225));
    const t = step(p, start, end);
    const d = (t - 1) * distance;
    const stride = distance ? 1 - step(t, 0.71, 1) : 0;
    const lean = (1 - stride) * visible * (role === "working" ? 0.086 : 0.048) *
      Math.sin(17 * (p - start) + x * 1.4);
    return {
      actor: [z, stride, lean, visible],
      walk: [x, y, heading, stairs ? d * (1.16 / 0.62) : d],
      offset: [c * d, s * d, stairs ? d * (4.61 / (26 * 0.31)) : 0],
    };
  }, z > 0.4 ? "terrace" : "square");
  person(m, x, y, z, heading, coat, 0, role === "seated", role === "working");
}

function cycle(m: Mesh, x: number, y: number) {
  for (let w = 0; w < 2; w++) {
    const rim = (i: number): V => [
      x + w * 1.12 + 0.32 * Math.sin((i * Math.PI) / 8),
      y,
      0.34 + 0.32 * Math.cos((i * Math.PI) / 8),
    ];
    for (let i = 0; i < 16; i++) {
      m.rod(rim(i), rim(i + 1), 0.022, iron, 4, 0.022, 0);
      if (i % 2 === 0) m.rod(rim(i), [x + w * 1.12, y, 0.34], 0.008, iron, 3, 0.008, 0);
    }
  }
  const frame: V[] = [
    [x, y, 0.34],
    [x + 0.41, y, 0.8],
    [x + 0.55, y, 0.33],
    [x, y, 0.34],
    [x + 0.41, y, 0.8],
    [x + 0.96, y, 0.81],
    [x + 0.55, y, 0.33],
    [x + 0.96, y, 0.81],
    [x + 1.12, y, 0.34],
  ];
  frame.slice(1).forEach((v, i) => m.rod(frame[i], v, 0.026, iron, 5));
  m.box(x + 0.235, y - 0.06, 0.84, 0.24, 0.12, 0.067, iron);
  m.rod([x + 0.91, y - 0.2, 0.935], [x + 0.91, y + 0.2, 0.935], 0.034, iron);
  m.rod([x + 0.91, y, 0.935], [x + 0.96, y, 0.8], 0.027, iron);
}

function lamp(m: Mesh, x: number, y: number) {
  m.post(x, y, 0, 0.15, 0.16, iron);
  m.rod([x, y, 0], [x, y, 4.3], 0.074, iron, 8, 0.046);
  m.rod([x, y, 4.28], [x, y + 0.83, 4.28], 0.044, iron);
  m.box(x - 0.12, y + 0.68, 4.21, 0.24, 0.63, 0.11, iron);
  m.box(x - 0.1, y + 0.74, 4.155, 0.2, 0.54, 0.055, chalk);
  m.rod([x, y, 3.77], [x + 0.84, y, 3.77], 0.027, iron);
  m.box(x + 0.075, y, 2.16, 0.71, 0.025, 1.56, iron, 0.21);
  for (let i = 0; i < 4; i++) m.box(x + 0.17, y + 0.03, 2.28 + 0.09 * i, 0.29 + i * 0.06, 0.01, 0.042, chalk, 0);
}

export function street(m: Mesh) {
  m.group();
  // The four roads and the opposing kerbs stay with the plot from the
  // first overhead view through the section and the occupied building.
  m.box(-9.2, -9.8, -0.57, 41.4, 37.2, 0.4, 0xadada5, 0.15);
  for (const x of [-9.2, 26]) {
    for (const y of [-14, 27.4]) m.box(x, y, -0.57, 6.2, 4.2, 0.4, 0xadada5, 0);
  }
  for (const y of [-9.8, 20.6]) {
    for (const x of [-13.4, 32.2]) m.box(x, y, -0.57, 4.2, 6.8, 0.4, 0xadada5, 0);
  }
  for (const [x, y, w, h] of [
    [-11.04, -3, 1.84, 23.6], [32.2, -3, 1.84, 23.6],
    [-3, -11.64, 29, 1.84], [-3, 27.4, 29, 1.84],
    [-11.04, -11.64, 1.84, 1.84], [32.2, -11.64, 1.84, 1.84],
    [-11.04, 27.4, 1.84, 1.84], [32.2, 27.4, 1.84, 1.84],
  ]) {
    m.box(x, y, -0.57, w, h, 0.572, 0xe2e0d5, 0.17);
    m.slab(x, y, 0.004, w, h, -1, 0.17);
  }
  m.box(-3, -3, -0.17, 29, 23.6, 0.169, 0xe2e0d5);
  m.slab(-3, -3, 0, 29, 23.6, -1, 0.4);
  m.box(-3, 20.59, -0.17, 29.08, 0.16, 0.18, chalk, 0.31);
  m.box(25.99, -3, -0.17, 0.149, 23.75, 0.18, chalk, 0.31);
  for (let i = 0; i < 7; i++) {
    m.slab(20.82 + i * 0.664, 20.98, -0.16, 0.405, 3.02, stone, 0.08);
    m.slab(26.38, 15.45 + i * 0.664, -0.16, 2.62, 0.42, stone, 0.08);
  }
  for (let i = 0; i < 6; i++) m.slab(-2 + i * 3.75, 23.47, -0.16, 1.97, 0.139, chalk, 0);
  for (let i = 0; i < 5; i++) m.slab(28.44, -2 + i * 3.61, -0.16, 0.139, 1.91, chalk, 0);
  for (const x of [-0.9, 16.22]) {
    for (let j = 0; j < 2; j++) m.box(x + j * 1.77, 18.71, 0.018, 0.09, 0.43, 0.425, iron);
    for (let j = 0; j < 4; j++) m.box(x - 0.23, 18.65 + 0.139 * j, 0.439, 2.32, 0.122, 0.062, wood, 0.21);
  }
  lamp(m, 6.595, 20.1);
  lamp(m, 25.28, 7.5);
  cycle(m, 2.45, 19.38);
  cycle(m, 2.83, 19.88);
  // Landscape is added after the section closes. Each trunk stays on
  // its own tree pit as the remaining branches appear.
  const plantingSites = [
    [-2.155, 6.941, 0.834, 3],
    [-1.57, 16.16, 1.063, 9],
    [3.996, 18.924, 0.804, 16],
    [25.213, -0.639, 1.04, 8],
    [9.12, -2.359, 0.898, 4],
    [20.556, 19.617, 0.819, 12],
  ];
  plantingSites.forEach(([x, y, size, seed], i) => {
    m.group((p) => {
      const t = step(p, 1.754 + i * 0.022, 1.972 + i * 0.022);
      const spread = 0.35 + 0.65 * t;
      return {
        ink: -1,
        fade: step(t, 0, 0.72),
        stretch: [spread, spread, t],
        offset: [x * (1 - spread), y * (1 - spread), 0],
      };
    });
    tree(m, x, y, size, seed);
  });
  for (const [i, route] of [
    [7.82, 19.73, 0.05, vermilion],
    [22.89, 22.84, -1.49, iron],
    [24.17, 17.99, -1.64, chalk],
    [12.45, 18.34, 2.96, iron],
    [13.55, 18.78, 2.91, chalk],
    [14.89, 19.985, -0.06, iron],
    [25.27, 14.8, 1.5, vermilion],
    [6.01, 17.09, 0.1, 0x907357],
    [-0.85, 15.88, -0.242, iron],
  ].entries()) {
    const [x, y, angle, coat] = route;
    m.group((p) => {
      const d = (p + 0.03) * (0.82 + (i % 3) * 0.19);
      return {
        actor: [y > 20.6 ? -0.17 : 0.01, 1, 0, 1],
        walk: [x, y, angle, d],
        offset: [
          Math.cos(angle) * d, Math.sin(angle) * d,
          y > 20.6 ? 0.18 * (1 - step(y + Math.sin(angle) * d, 20.45, 20.75)) : 0,
        ],
      };
    }, "pedestrians");
    person(m, x, y, y > 20.6 ? -0.17 : 0.01, angle, coat, 0);
  }
  m.group();
}

function parasol(m: Mesh, x: number, y: number, z: number, r: number, delay: number) {
  const cap = z + 2.59;
  m.post(x, y, z, 2.67, 0.035, wood);
  m.group(
    (p) => {
      const t = step(p, 2.31 + delay, 2.65 + delay);
      const closed = 1 - t;
      return {
        fade: step(t, 0, 0.14),
        stretch: [t, t, 1 + closed * 1.56],
        offset: [x * closed, y * closed, -cap * closed * 1.56],
      };
    },
    z > 0 ? "terrace" : "square",
  );
  for (let i = 0; i < 12; i++) {
    const point = (t: number, h: number): V => [
      x + Math.cos((t * tau) / 12) * r,
      y + Math.sin((t * tau) / 12) * r,
      cap - h,
    ];
    const color = i % 3 === 0 ? vermilion : chalk;
    m.triangle([x, y, cap], point(i, 0.51), point(i + 1, 0.51), color, 0.28);
    m.face(point(i, 0.51), point(i + 1, 0.51), point(i + 1, 0.62), point(i, 0.62), color, 0.18);
  }
}

export function cafe(m: Mesh, x: number, y: number, z: number, index: number, shade: boolean, delay: number) {
  m.post(x, y, z, 0.05, 0.21, iron);
  m.post(x, y, z, 0.69, 0.04, iron);
  m.post(x, y, z + 0.69, 0.065, 0.447, index % 2 ? wood : stone, 14);
  for (let i = 0; i < 2; i++) {
    const a = index * 0.61 + Math.PI * i;
    const c = Math.cos(a),
      s = Math.sin(a);
    const xx = x + c * 0.82,
      yy = y + s * 0.82;
    const color = (i + index) % 2 ? iron : vermilion;
    for (const side of [-1, 1]) {
      m.rod(
        [xx - 0.14 * c + s * side * 0.15, yy - 0.14 * s - c * side * 0.15, z],
        [xx + 0.21 * c + s * side * 0.15, yy + 0.21 * s - c * side * 0.15, z + 0.81],
        0.025,
        color,
        4,
      );
      m.rod(
        [xx + 0.16 * c + s * side * 0.15, yy + 0.16 * s - c * side * 0.15, z],
        [xx - 0.14 * c + s * side * 0.15, yy - 0.14 * s - c * side * 0.15, z + 0.44],
        0.026,
        color,
        4,
      );
    }
    m.rod(
      [xx + c * 0.19 + s * 0.175, yy + s * 0.19 - c * 0.175, z + 0.77],
      [xx + c * 0.19 - s * 0.175, yy + s * 0.19 + c * 0.175, z + 0.77],
      0.053,
      color,
    );
    m.post(xx, yy, z + 0.404, 0.044, 0.197, color, 9);
    m.post(x + c * 0.31, y + s * 0.31, z + 0.76, 0.1, 0.057, chalk, 6);
  }
  for (let i = index % 3 === 1 ? 1 : 0; i < 2; i++) {
    const a = index * 0.61 + Math.PI * i;
    arrival(m, x + Math.cos(a) * 0.82, y + Math.sin(a) * 0.82, z, a + Math.PI,
      i ? 0x55605d : chalk, 2.405 + delay + i * 0.047, 0, "seated");
  }
  if (shade) parasol(m, x, y, z, 1.416, delay);
}

export function planter(m: Mesh, x: number, y: number, z: number, w: number) {
  m.box(x, y, z, w, 0.53, 0.46, stone, 0.37);
  planting(m, x, y, z, w);
}
