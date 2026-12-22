export type Pointer = { x: number; y: number; touch: boolean };
type ProjectedImage = {
  tile: { project: number; kind: "cover" | "detail" };
  x: number;
  y: number;
  width: number;
  dotRadius: number;
};

type Bounds = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  nearest: number;
};

// The images arrive in paint order, far to near. Build a box per project from
// the current projection so hidden and off-screen images cannot extend it.
export function projectAt(
  photos: readonly ProjectedImage[],
  pointer: Pointer | null,
  previous: number | null = null,
): number | null {
  if (!pointer) return null;
  const boxes = new Map<number, Bounds>();
  for (let i = photos.length - 1; i >= 0; i--) {
    const { tile, x, y, width, dotRadius } = photos[i];
    const dx = Math.abs(pointer.x - x), dy = Math.abs(pointer.y - y);
    const halfWidth = dotRadius || width / 2;
    const halfHeight = dotRadius || width * 0.375;
    // A visible image always wins over the empty part of another box.
    if (dotRadius ? dx * dx + dy * dy <= dotRadius ** 2 : dx <= halfWidth && dy <= halfHeight) {
      return tile.project;
    }
    const min = tile.kind === "cover" ? (pointer.touch ? 22 : 10) : 0;
    const w = Math.max(min, halfWidth), h = Math.max(min, halfHeight);
    const distance = Math.max(0, dx - halfWidth) ** 2 + Math.max(0, dy - halfHeight) ** 2;
    const box = boxes.get(tile.project);
    if (box) {
      box.left = Math.min(box.left, x - w);
      box.right = Math.max(box.right, x + w);
      box.top = Math.min(box.top, y - h);
      box.bottom = Math.max(box.bottom, y + h);
      box.nearest = Math.min(box.nearest, distance);
    } else {
      boxes.set(tile.project, { left: x - w, right: x + w, top: y - h, bottom: y + h, nearest: distance });
    }
  }

  let best: number | null = null, nearest = Infinity;
  for (const [project, box] of boxes) {
    if (pointer.x < box.left || pointer.x > box.right || pointer.y < box.top || pointer.y > box.bottom) continue;
    // Keep the current group across shared gaps. On first entry choose the
    // nearest image edge, breaking exact ties in favour of the front layer.
    if (previous === project && !pointer.touch) return project;
    if (box.nearest < nearest) {
      best = project;
      nearest = box.nearest;
    }
  }
  return best;
}
