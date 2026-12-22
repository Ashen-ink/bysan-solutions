import { projectAt, type Pointer } from "./project-hit";
import { coverInk, detailInk, type FieldImages } from "./field-images";
import { clamp, makeView, yearRadius, years, type Camera, type FieldLayout, type Projection, type Tile, type View } from "./orbit-layout";
import type { PortfolioProject } from "@/lib/portfolio";

const tau = 2 * Math.PI;
const ink = "#151413";
const mono = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const relativeSize = { cover: 0.085, detail: 0.03 };
const thresholds = { cover: 16, detail: 11 };
type Context = CanvasRenderingContext2D;
type Photo = Projection & { tile: Tile; width: number; dotRadius: number };
export type Frame = {
  camera: Camera;
  width: number;
  height: number;
  time: number;
  breath: number;
  opacity: number;
  entering: boolean;
  focus: number | null;
  keyboard: number | null;
  pointer: Pointer | null;
  previous: number | null;
};

function dot(ctx: Context, x: number, y: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(x, y, radius, 0, tau);
  ctx.fill();
}

function guides(ctx: Context, view: View, frame: Frame, active: number | null) {
  const cx = view.width / 2, cy = view.height / 2;
  ctx.font = (view.narrow ? "9px " : "10px ") + mono;
  ctx.textAlign = "left";
  for (const year of years) {
    const distance = yearRadius(year) * frame.breath;
    const radius = view.scale * distance;
    if (radius < 14) continue;
    const past = distance > frame.camera.distance;
    const highlight = active === year;
    const major = year % 2 === 0;
    ctx.globalAlpha = frame.opacity * (highlight ? 0.7 : past ? 0.06 : 0.22);
    ctx.strokeStyle = highlight ? ink : "#a89e8c";
    ctx.lineWidth = highlight ? 1 : 0.75;
    ctx.setLineDash(major ? [] : [2, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, tau);
    ctx.stroke();
    if (highlight || (major && !view.narrow)) {
      ctx.globalAlpha = frame.opacity * (highlight ? 0.95 : past ? 0.12 : 0.5);
      ctx.fillStyle = highlight ? ink : "#7b7468";
      ctx.fillText(String(year), cx + radius * 0.71 + 4, cy - radius * 0.71 - 2);
    }
  }
  ctx.setLineDash([]);
}

function projectPhotos(view: View, frame: Frame, layout: FieldLayout, richness: number, minCover: number) {
  const photos: Photo[] = [];
  const covers: Array<Photo | null> = [];
  for (const tiles of [layout.details, layout.covers]) {
    if (tiles === layout.details && richness < 0.02) continue;
    for (const tile of tiles) {
      const { position, phase, kind } = tile;
      let [x, y, z] = position;
      if (kind === "detail") {
        const t = frame.time + phase;
        x += 0.006 * Math.sin(t);
        y += 0.006 * Math.sin(t + 1);
        z += 0.006 * Math.sin(t + 2);
      }
      const b = frame.breath;
      const p = view.project(x * b, y * b, z * b);
      if (!p) continue;
      const width = relativeSize[kind] * p.f;
      const minWidth = kind === "cover" ? minCover : thresholds.detail;
      const dotRadius = width > minWidth ? 0 : kind === "cover" ? Math.max(1.5, 0.12 * width) : Math.max(0.9, 0.007 * p.f);
      const photo = { ...p, tile, width, dotRadius };
      if (kind === "cover") covers[tile.project] = photo;
      if (p.x < -width / 2 || p.x > view.width + width / 2 ||
          p.y < -width * 0.375 || p.y > view.height + width * 0.375) continue;
      photos.push(photo);
    }
  }
  photos.sort((a, b) => b.depth - a.depth);
  return { photos, covers };
}

function paintPhoto(ctx: Context, images: FieldImages, photo: Photo, opacity: number, zoom: boolean) {
  const { x, y, tile, width, dotRadius } = photo;
  const kind = tile.kind;
  ctx.globalAlpha = opacity;
  if (!dotRadius && images.paint(ctx, tile, x, y, width, zoom)) return;
  const colors = kind === "cover" ? coverInk : detailInk;
  dot(ctx, x, y, dotRadius || 1.5, colors[tile.cell]);
}

function outerGuide(ctx: Context, view: View, frame: Frame) {
  const { camera, opacity, breath } = frame;
  if (view.narrow || camera.distance <= 1.1 || frame.focus !== null) return;
  const radius = 1.1 * breath * view.scale;
  const rx = Math.max(radius, Math.min(0.43 * view.width, 1.45 * radius));
  const ry = Math.min(radius, 0.44 * view.height);
  const cx = view.width / 2, cy = view.height / 2;
  const alpha = opacity * clamp((camera.distance - 1.1) * 4);
  ctx.globalAlpha = 0.35 * alpha;
  ctx.strokeStyle = "#a89e8c";
  ctx.lineWidth = 0.75;
  ctx.setLineDash([1, 6]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, tau);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawField(ctx: Context, projects: PortfolioProject[], images: FieldImages, layout: FieldLayout, frame: Frame) {
  const { width, height, camera, opacity, focus, pointer, keyboard } = frame;
  const view = makeView(camera, width, height);
  const richness = view.narrow ? clamp((2.4 - camera.distance) / 0.3) : 1;
  // Short landscape screens would otherwise show dots for every cover.
  const minCover = thresholds.cover * clamp(view.scale * camera.distance / 540, 0.4, 1);
  const { photos, covers } = projectPhotos(view, frame, layout, richness, minCover);
  const active = keyboard ?? projectAt(photos, pointer, frame.previous);
  const related = active === null ? null : layout.related[active];

  ctx.clearRect(0, 0, width, height);
  if (focus === null) guides(ctx, view, frame, active === null ? null : projects[active].year);
  outerGuide(ctx, view, frame);

  for (const photo of photos) {
    const { kind, project } = photo.tile;
    if (focus === project && kind === "cover") continue;
    const show = focus !== null ? focus === project : !related || related[project];
    let alpha = show ? 1 : focus !== null ? 0.15 : 0.22;
    if (kind === "detail") alpha = richness * (show ? Math.min(0.95, 0.5 + photo.f / 900) : 0.12);
    paintPhoto(ctx, images, photo, opacity * alpha, !frame.entering && show);
  }
  const focused = focus === null ? null : covers[focus];
  if (focused) paintPhoto(ctx, images, focused, opacity, true);
  if (active !== null && related && covers[active]) {
    const point = covers[active];
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    covers.forEach((other, index) => {
      if (index === active || !related[index] || !other) return;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
      ctx.lineTo(other.x, other.y);
      ctx.stroke();
      if (!other.dotRadius) {
        ctx.globalAlpha = 0.8;
        ctx.strokeRect(other.x - other.width / 2 - 2, other.y - other.width * 0.375 - 2, other.width + 4, other.width * 0.75 + 4);
      }
    });
  }
  ctx.globalAlpha = 1;
  return { active, covers };
}
