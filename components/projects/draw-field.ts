import { projectAt, type Pointer } from "./project-hit";
import { coverInk, detailInk, type FieldImages } from "./field-images";
import { clamp, makeView, type Camera, type FieldLayout, type Projection, type Tile, type View } from "./orbit-layout";

const tau = 2 * Math.PI;
const relativeSize = { cover: 0.085, detail: 0.03 };
const thresholds = { cover: 16, detail: 11 };
type Context = CanvasRenderingContext2D;
type Photo = Projection & { tile: Tile; width: number; dotRadius: number };
export type Frame = {
  camera: Camera;
  width: number;
  // The lens uses the unobscured stage, while photos continue behind the glass.
  canvasWidth?: number;
  height: number;
  time: number;
  breath: number;
  opacity: number;
  entering: boolean;
  focus: number | null;
  preview: number | null;
  visibility?: Float32Array;
  narrow: boolean;
  pointer: Pointer | null;
  previous: number | null;
};

function dot(ctx: Context, x: number, y: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(x, y, radius, 0, tau);
  ctx.fill();
}

function projectPhotos(view: View, frame: Frame, layout: FieldLayout, richness: number, minCover: number) {
  const photos: Photo[] = [];
  const covers: Array<Photo | null> = [];
  for (const tiles of [layout.details, layout.covers]) {
    for (const tile of tiles) {
      const { position, phase, kind } = tile;
      const previewing = tile.project === frame.preview;
      if (kind === "detail" && richness < 0.02 && !previewing) continue;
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
      // Reveal the whole group at its projected sizes, even for distant thumbnails.
      const dotRadius = previewing || width > minWidth ? 0 : kind === "cover" ? Math.max(1.5, 0.12 * width) : Math.max(0.9, 0.007 * p.f);
      const photo = { ...p, tile, width, dotRadius };
      if (kind === "cover") covers[tile.project] = photo;
      if (p.x < -width / 2 || p.x > (frame.canvasWidth ?? view.width) + width / 2 ||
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

export function drawField(ctx: Context, images: FieldImages, layout: FieldLayout, frame: Frame) {
  const { width, height, camera, opacity, focus, pointer, preview } = frame;
  const view = makeView(camera, width, height, frame.narrow);
  const richness = view.narrow ? clamp((2.4 - camera.distance) / 0.3) : 1;
  // Short landscape screens would otherwise show dots for every cover.
  const minCover = thresholds.cover * clamp(view.scale * camera.distance / 540, 0.4, 1);
  const { photos, covers } = projectPhotos(view, frame, layout, richness, minCover);
  const active = preview ?? projectAt(photos, pointer, frame.previous);
  const related = active === null || preview !== null ? null : layout.related[active];
  const isolated = preview ?? focus;

  ctx.clearRect(0, 0, frame.canvasWidth ?? width, height);

  for (const photo of photos) {
    const { kind, project } = photo.tile;
    if (focus === project && kind === "cover") continue;
    const show = isolated !== null ? isolated === project : !related || related[project];
    const level = !related && focus === null && frame.visibility ? frame.visibility[project] : Number(show);
    const lit = kind === "cover" || project === preview ? 1 : richness * Math.min(0.95, 0.5 + photo.f / 900);
    const dim = kind === "detail" ? richness * 0.12 : related ? 0.22 : 0.15;
    const alpha = lit * level + dim * (1 - level);
    paintPhoto(ctx, images, photo, opacity * alpha, !frame.entering && show);
  }
  const focused = focus === null ? null : covers[focus];
  if (focused) paintPhoto(ctx, images, focused, opacity, true);
  ctx.globalAlpha = 1;
  return { active, covers };
}
