import type { Detail } from "./anchors";

// Model space is in metres. x and y lie on the pavement, z is up.
// Barycentrics preserve drafted outlines without outlining triangle seams.
export type V = [number, number, number];
export const vadd = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => {
  const d = Math.hypot(...a) || 1;
  return [a[0] / d, a[1] / d, a[2] / d];
};
const up: V = [0, 0, 1];
export const stride = 11;

export type Pose = {
  walk?: [x: number, y: number, heading: number, distance: number];
  actor?: [floor: number, stride: number, lean: number, opacity: number];
  offset?: V;
  stretch?: V;
  fade?: number;
  ink?: number;
  guest?: boolean;
  layer?: "district" | "floor" | "upper";
};

export type Act = (position: number) => Pose;
export type Part = { first: number; count: number; pose: Act; detail?: Detail };

export class Mesh {
  // Write directly to interleaved GPU storage. The initial allocation accommodates
  // the nine blocks of ~150k triangles without a second copy during upload.
  private data = new Float32Array(184000 * 3 * stride);
  private used = 0;
  private detail?: Detail;

  get vertices() {
    return this.data.subarray(0, this.used);
  }
  readonly parts: Part[] = [];
  private pose: Act = () => ({});
  private begin = 0;

  group(next: Act = () => ({}), detail?: Detail) {
    const end = this.used / stride;
    if (end > this.begin)
      this.parts.push({ first: this.begin, count: end - this.begin, pose: this.pose, detail: this.detail });
    this.begin = end;
    this.pose = next;
    this.detail = detail;
  }

  mark(detail?: Detail) {
    if (detail !== this.detail) this.group(this.pose, detail);
  }

  // Build once in the furniture's local coordinates, then bake the transform
  // into the interleaved positions and normals. No per-chair draw calls.
  place(x: number, y: number, z: number, angle: number, draw: () => void) {
    const start = this.used;
    draw();
    const c = Math.cos(angle),
      s = Math.sin(angle),
      d = this.data;
    for (let k = start; k < this.used; k += stride) {
      const u = d[k],
        v = d[k + 1],
        nx = d[k + 3],
        ny = d[k + 4];
      d[k] = x + u * c - v * s;
      d[k + 1] = y + u * s + v * c;
      d[k + 2] += z;
      d[k + 3] = nx * c - ny * s;
      d[k + 4] = ny * c + nx * s;
    }
  }

  private point(v: V, n: V, e0: number, e1: number, e2: number, color: number, stroke: number) {
    const d = this.data;
    let i = this.used;
    d[i++] = v[0];
    d[i++] = v[1];
    d[i++] = v[2];
    d[i++] = n[0];
    d[i++] = n[1];
    d[i++] = n[2];
    d[i++] = e0;
    d[i++] = e1;
    d[i++] = e2;
    d[i++] = color;
    d[i++] = stroke;
    this.used = i;
  }

  // Three edge flags correspond to AB, BC, CA.
  triangle(a: V, b: V, c: V, color: number, stroke = 0.54, mask = 7) {
    const n = unit(cross(sub(b, a), sub(c, a)));
    const ab = mask & 1 ? 0 : 1,
      bc = mask & 2 ? 0 : 1,
      ca = mask & 4 ? 0 : 1;
    if (this.used + stride * 3 > this.data.length) {
      const next = new Float32Array(this.data.length * 2);
      next.set(this.data);
      this.data = next;
    }
    this.point(a, n, 1, ca, ab, color, stroke);
    this.point(b, n, bc, 1, ab, color, stroke);
    this.point(c, n, bc, ca, 1, color, stroke);
  }
  face(a: V, b: V, c: V, d: V, color: number, stroke = 0.54, mask = 15) {
    this.triangle(a, b, c, color, stroke, mask & 3);
    this.triangle(a, c, d, color, stroke, (mask & 12) >> 1);
  }
  slab(x: number, y: number, z: number, w: number, d: number, color: number, stroke = 0.4) {
    this.face([x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], color, stroke);
  }
  box(x: number, y: number, z: number, w: number, d: number, h: number, color: number, stroke = 0.52) {
    const a: V = [x, y, z],
      b: V = [x + w, y, z],
      c: V = [x + w, y + d, z],
      e: V = [x, y + d, z];
    const h1: V = [0, 0, h];
    const A = vadd(a, h1),
      B = vadd(b, h1),
      C = vadd(c, h1),
      E = vadd(e, h1);
    this.face(A, B, C, E, color, stroke);
    this.face(e, E, C, c, color, stroke);
    this.face(c, C, B, b, color, stroke);
    this.face(b, B, A, a, color, stroke);
    this.face(a, A, E, e, color, stroke);
    this.face(a, e, c, b, color, stroke);
  }
  rod(a: V, b: V, radius: number, color: number, n = 8, topRadius = radius, edge = 0.22) {
    const axis = unit(sub(b, a));
    const u = unit(cross(axis, Math.abs(axis[2]) < 0.96 ? up : [1, 0, 0]));
    const v = cross(axis, u);
    const rim = (ctr: V, r: number, i: number): V => {
      const x = Math.cos((i * Math.PI * 2) / n) * r,
        y = Math.sin((i * Math.PI * 2) / n) * r;
      return [ctr[0] + x * u[0] + y * v[0], ctr[1] + x * u[1] + y * v[1], ctr[2] + x * u[2] + y * v[2]];
    };
    let p = rim(a, radius, 0),
      q = rim(b, topRadius, 0);
    for (let i = 1; i <= n; i++) {
      const x = rim(a, radius, i),
        y = rim(b, topRadius, i);
      this.face(p, x, y, q, color, edge, 5);
      this.triangle(b, q, y, color, edge, 2);
      this.triangle(a, x, p, color, edge, 2);
      p = x;
      q = y;
    }
  }
  post(x: number, y: number, z: number, height: number, radius: number, color: number, steps = 10) {
    this.rod([x, y, z], [x, y, z + height], radius, color, steps);
  }
  // Low-poly crown with offset rings for irregular silhouettes.
  crown(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, steps = 8, seed = 0) {
    const p = (i: number, j: number): V => {
      const t = ((i + j * 0.4) * 2 * Math.PI) / steps;
      const f = (j / 4 - 0.5) * Math.PI;
      const r = Math.cos(f) * (1 + seed * 0.09 * Math.sin((i + j * 3) * 1.9));
      return [x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r, z + Math.sin(f) * rz];
    };
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < steps; i++) {
        const a = p(i, j),
          b = p(i + 1, j),
          c = p(i + 1, j + 1),
          d = p(i, j + 1);
        if (j > 0) this.triangle(a, b, c, color, 0);
        if (j < 3) this.triangle(a, c, d, color, 0);
      }
    }
  }
}
