import type { PortfolioProject } from "@/lib/portfolio";
import { detailColors, detailSlots, detailSources, heroColors, heroSlots } from "@/lib/data/project-field.json";
import type { Tile } from "./orbit-layout";

export const heroSheet = "/images/project-field/covers.webp";
export const detailSheet = "/images/project-field/details.webp";
export const coverInk = heroColors.map(color => "#" + color);
export const detailInk = detailColors.map(color => "#" + color);
const ready = (image?: HTMLImageElement): image is HTMLImageElement => Boolean(image?.naturalWidth);

export function createImages(projects: PortfolioProject[], redraw: () => void) {
  let active = true;
  function load(url: string, settled?: () => void) {
    const image = new Image();
    image.decoding = "async";
    image.onload = image.onerror = () => {
      settled?.();
      if (active) redraw();
    };
    image.src = url;
    return image;
  }

  const covers = load(heroSheet);
  const details = load(detailSheet);
  const zoomed = new Map<string, HTMLImageElement>();
  let requests = 0;

  function original(url: string) {
    let image = zoomed.get(url);
    if (image) {
      zoomed.delete(url);
      zoomed.set(url, image);
    } else if (requests < 6) {
      requests++;
      image = load(url, () => requests--);
      zoomed.set(url, image);
      if (zoomed.size > 40) zoomed.delete(zoomed.keys().next().value!);
    }
    return image;
  }

  function paint(ctx: CanvasRenderingContext2D, tile: Tile, x: number, y: number, width: number, zoom: boolean) {
    const isCover = tile.kind === "cover";
    const cell = (isCover ? heroSlots : detailSlots)[tile.cell];
    if (cell < 0 || (zoom && width > (isCover ? 180 : 56))) {
      const photo = original(isCover ? projects[tile.project].image : detailSources[tile.cell]);
      if (photo && ready(photo)) {
        const sw = Math.min(photo.naturalWidth, photo.naturalHeight / 0.75);
        const sh = sw * 0.75;
        ctx.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2,
          sw, sh, x - width / 2, y - width * 0.375, width, width * 0.75);
        return true;
      }
    }
    const source = isCover ? covers : details;
    if (cell < 0 || !ready(source)) return false;
    const cols = isCover ? 6 : 21;
    const sw = isCover ? 240 : 64;
    const sh = sw * 0.75;
    const sx = cell % cols * sw;
    const sy = Math.floor(cell / cols) * sh;
    ctx.drawImage(source, sx, sy, sw, sh, x - width / 2, y - width * 0.375, width, width * 0.75);
    return true;
  }

  return {
    paint,
    get loaded() { return details.complete && covers.complete; },
    dispose() { active = false; zoomed.clear(); },
  };
}

export type FieldImages = ReturnType<typeof createImages>;
