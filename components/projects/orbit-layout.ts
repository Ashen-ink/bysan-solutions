import type { PortfolioProject } from "../../lib/portfolio";

export type Vec3 = [number, number, number];
export type Camera = { yaw: number; pitch: number; roll: number; distance: number };
export type Projection = { x: number; y: number; f: number; depth: number };
export const firstYear = 2017;
export const lastYear = 2026;
export const years = Array.from({ length: 2 * (lastYear - firstYear) + 1 }, (_, i) => firstYear + i / 2);
export const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(n, max));

export function age(year: number | null) {
  return year === null ? 0 : clamp((lastYear - year) / (lastYear - firstYear));
}

export function yearRadius(year: number) {
  return 1 - 0.78 * age(year);
}

export function homeCamera(width: number): Camera {
  return { yaw: 0.4, pitch: -0.15, roll: 0, distance: width < 700 ? 2.5 : 2.2 };
}

export function entryCamera(home: Camera, progress: number): Camera {
  const remaining = (1 - clamp(progress)) ** 3;
  return {
    yaw: home.yaw - 1.5 * remaining,
    pitch: home.pitch - 0.4 * remaining,
    roll: 0,
    distance: home.distance + (0.3 - home.distance) * remaining,
  };
}

const zoomSpeed = 1.125;
export function wheelDistance(target: number, deltaY: number) {
  return clamp(target + deltaY * 0.0016 * zoomSpeed, 0.35, 3.6);
}

export function pinchDistance(initial: number, gap: number, currentGap: number) {
  return clamp(initial * (Math.max(20, gap) / Math.max(20, currentGap)) ** zoomSpeed, 0.35, 3.6);
}

export function dragRotation(start: Camera, dx: number, dy: number) {
  const c = Math.cos(start.roll), s = Math.sin(start.roll);
  return {
    yaw: start.yaw - 0.005 * (dx * c + dy * s),
    pitch: clamp(start.pitch - 0.004 * (dy * c - dx * s), -1.2, 1.2),
  };
}

export function focusCamera(position: Vec3, yaw: number): Camera {
  const [x, y, z] = position;
  const radius = Math.hypot(x, y, z);
  const turn = Math.atan2(x, z) - yaw;
  return {
    yaw: yaw + Math.atan2(Math.sin(turn), Math.cos(turn)),
    // Focus stays on this canvas, so align the lens with the selected ray.
    pitch: Math.atan2(y, Math.hypot(x, z)),
    roll: 0,
    distance: radius + 0.45,
  };
}

// One tick of the field's damped camera. The target can change while in flight.
const axes = ["yaw", "pitch", "roll", "distance"] as const;
export function advanceCamera(camera: Camera, target: Camera, velocity: Camera) {
  let moving = false;
  for (const key of axes) {
    velocity[key] = 0.84 * velocity[key] + 0.016 * (target[key] - camera[key]);
    camera[key] += velocity[key];
    if (Math.abs(velocity[key]) + Math.abs(target[key] - camera[key]) < 1e-6) {
      velocity[key] = 0;
      camera[key] = target[key];
    } else moving = true;
  }
  return moving;
}

// Cache the view basis once per frame. Each photograph has its own divisor.
export function makeView(camera: Camera, width: number, height: number) {
  const narrow = width < 700;
  const focal = 0.9 * (narrow ? Math.min(width * 1.55, height * 0.92) : Math.min(width, height));
  const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
  const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
  const cr = Math.cos(camera.roll), sr = Math.sin(camera.roll);
  const distance = camera.distance;

  function project(x: number, y: number, z: number): Projection | null {
    const forward = x * sy + z * cy;
    const depth = distance - (y * sp + forward * cp);
    if (depth < 0.08) return null;
    const f = focal / depth;
    const u = x * cy - z * sy;
    const v = y * cp - forward * sp;
    return {
      x: width / 2 + (u * cr - v * sr) * f,
      y: height / 2 + (u * sr + v * cr) * f,
      f, depth,
    };
  }
  return { width, height, narrow, project, scale: focal / distance };
}

export type View = ReturnType<typeof makeView>;

const goldenAngle = 2.399963;
const topicOrder = ["商业空间", "社区营造", "生活方式", "城市更新", "公共空间", "产品研究", "文化艺术"];
// Deterministic offsets keep a project in the same place across visits.
function sample(seed: number) {
  const value = 233280 * Math.sin(seed * 9301 + 49297);
  return value - Math.floor(value);
}

function scatter(seed: number, scale = 1): Vec3 {
  return [(sample(seed) - 0.5) * scale, (sample(seed + 1) - 0.5) * scale, (sample(seed + 2) - 0.5) * scale];
}

function radial([x, y, z]: Vec3, radius: number): Vec3 {
  const factor = radius / (Math.hypot(x, y, z) || 1);
  return [x * factor, y * factor, z * factor];
}

function direction(i: number, total: number): Vec3 {
  const y = 1 - (2 * i + 1) / total;
  const r = Math.sqrt(1 - y * y);
  return [r * Math.cos(i * goldenAngle), y * 0.8, r * Math.sin(i * goldenAngle)];
}

export type Tile = {
  kind: "cover" | "detail";
  project: number;
  cell: number;
  position: Vec3;
  phase: number;
};

// A series shares a direction, but each dated project keeps its own radius.
// Pick nearby positions on that sphere only once, at layout time. Repelling in
// screen space each frame would flatten the parallax as the viewer moves.
function gatherSeries(projects: PortfolioProject[], positions: Vec3[]) {
  const desktop = makeView(homeCamera(1440), 1440, 900);
  const phone = makeView(homeCamera(390), 390, 844);
  const placed: { desktop: Projection; phone: Projection; family?: string }[] = [];
  const bySlug = new Map(projects.map((p, i) => [p.slug, i]));
  const anchors = projects.flatMap((p, i) => p.series?.lead === p.slug ? [i] : []);
  anchors.sort((a, b) => desktop.project(...positions[a])!.depth - desktop.project(...positions[b])!.depth);
  const order = [
    ...anchors,
    ...projects.flatMap((p, i) => p.series && p.series.lead !== p.slug ? [i] : []),
    ...projects.flatMap((p, i) => !p.series ? [i] : []),
  ];

  function crowding(a: Projection, b: Projection, clearance: number) {
    const width = 0.085 * (a.f + b.f) / 2;
    const separation = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y) / 0.75) / width;
    return Math.max(0, clearance - separation) ** 2;
  }

  for (const index of order) {
    const { series, year } = projects[index];
    const lead = series ? bySlug.get(series.lead) ?? index : index;
    const origin = positions[lead];
    const anchor = desktop.project(...origin)!;
    const radius = year === null && lead !== index
      ? clamp(Math.hypot(...origin) + 0.09 * (sample(index + 100) - 0.5), 0.22, 1)
      : Math.hypot(...positions[index]);
    const center = radial(origin, radius);
    const [x, y, z] = radial(origin, 1);
    const right = radial([z, 0, -x], 1);
    const up: Vec3 = [y * right[2], z * right[0] - x * right[2], -y * right[0]];
    let bestScore = Infinity, best = center;
    // A small golden-angle spiral on the local tangent plane.
    for (let k = 0; k < 192; k++) {
      const offset = 0.026 * Math.sqrt(k);
      const angle = index + goldenAngle * k;
      const u = offset * Math.cos(angle), v = offset * Math.sin(angle);
      const trial = radial([
        center[0] + right[0] * u + up[0] * v,
        center[1] + up[1] * v,
        center[2] + right[2] * u + up[2] * v,
      ], radius);
      const a = desktop.project(...trial)!, b = phone.project(...trial)!;
      let score = 32 * offset * offset;
      if (lead !== index) score += ((a.x - anchor.x) ** 2 + (a.y - anchor.y) ** 2) / 1600;
      for (const other of placed) {
        if (score >= bestScore) break;
        const clearance = series && series.name === other.family ? 1.16 : 1.55;
        score += 90 * crowding(a, other.desktop, clearance) + 35 * crowding(b, other.phone, clearance);
      }
      if (score < bestScore) {
        best = trial;
        bestScore = score;
      }
      if (bestScore === 0) break;
    }
    positions[index] = best;
    placed.push({ desktop: desktop.project(...best)!, phone: phone.project(...best)!, family: series?.name });
  }
}

export function orbitLayout(projects: PortfolioProject[]) {
  // The hovered project's series takes precedence over its broader topics.
  const related = projects.map(({ series, topics }) => projects.map(other => series
    ? series.name === other.series?.name
    : other.topics.some(key => topics.includes(key))));
  const groups = topicOrder.map((name, i) => ({
    name, direction: direction(i, topicOrder.length + 1),
  }));
  const covers: Tile[] = [], details: Tile[] = [];

  const positions = projects.map(({ year, topics }, i) => {
    // Undated work gets a stable depth but never a year label or highlighted tick.
    const radius = year === null ? 0.45 + 0.55 * sample(i + 100) : yearRadius(year);
    const vector = scatter(i + 1, 0.45);
    for (const g of groups) {
      if (!topics.includes(g.name)) continue;
      const weight = g.name !== topics[0] ? 0.55 : 1;
      vector[0] += weight * g.direction[0];
      vector[1] += weight * g.direction[1];
      vector[2] += weight * g.direction[2];
    }
    return radial(vector, radius);
  });
  gatherSeries(projects, positions);

  projects.forEach(({ gallery }, i) => {
    const position = positions[i];
    covers.push({ project: i, kind: "cover", position, cell: gallery.cover, phase: 0 });
    for (let j = 0; j < gallery.count; j++) {
      const y = 2 * sample(31 * i + j) - 1;
      const angle = goldenAngle * j + i;
      const radius = 0.06 + 0.05 * sample(17 * i + j);
      const r = Math.sqrt(1 - y * y) * radius;
      details.push({
        project: i, cell: gallery.start + j, kind: "detail", phase: 6.28 * sample(7 * i + j),
        position: [position[0] + r * Math.cos(angle), position[1] + y * radius, position[2] + r * Math.sin(angle)],
      });
    }
  });
  return { related, covers, details };
}

export type FieldLayout = ReturnType<typeof orbitLayout>;
