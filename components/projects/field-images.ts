import type { PortfolioProject } from "@/lib/portfolio";
import { detailColors, heroColors } from "@/lib/data/project-field.json";
import { age, type Tile } from "./orbit-layout";

type ImageSource = HTMLImageElement | HTMLCanvasElement;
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
      if (zoomed.size > 10) zoomed.delete(zoomed.keys().next().value!);
    }
    return image;
  }

  // Each cell belongs to one project. Cache only its own tint, never four
  // full-resolution copies of the gallery atlas.
  const tints = new WeakMap<HTMLImageElement, Map<number, HTMLCanvasElement>>();
  const amount = projects.map(p => Math.round(age(p.year) * 4) / 8);
  function tinted(source: HTMLImageElement, tile: Tile, sx: number, sy: number, width: number, height: number) {
    const ratio = amount[tile.project];
    if (!ratio) return null;
    let map = tints.get(source);
    if (!map) tints.set(source, map = new Map());
    const cached = map.get(tile.cell);
    if (cached) return cached;
    const cell = document.createElement("canvas");
    cell.width = width;
    cell.height = height;
    const ctx = cell.getContext("2d");
    if (!ctx || !("filter" in ctx)) return null;
    ctx.filter = "sepia(" + ratio + ") saturate(" + (1 - ratio) + ")";
    ctx.drawImage(source, sx, sy, width, height, 0, 0, width, height);
    map.set(tile.cell, cell);
    return cell;
  }

  function paint(ctx: CanvasRenderingContext2D, tile: Tile, x: number, y: number, width: number, zoom: boolean) {
    const isCover = tile.kind === "cover";
    const project = projects[tile.project];
    let cols = isCover ? 6 : 21;
    let cell = tile.cell;
    let source: ImageSource = isCover ? covers : details;
    let sw = isCover ? 240 : 64;
    if (zoom && !isCover && width > 56) {
      const large = original("/images/project-field/zoom/" + project.slug + ".webp");
      if (ready(large)) {
        source = large;
        cols = 4;
        cell -= project.gallery.start;
        sw = 384;
      }
    }
    if (!ready(source)) return false;
    let sh = sw * 0.75;
    let sx = cell % cols * sw;
    let sy = Math.floor(cell / cols) * sh;
    if (zoom && isCover && width > 180) {
      const photo = original(project.image);
      if (ready(photo)) {
        source = photo;
        sw = Math.min(photo.naturalWidth, photo.naturalHeight / 0.75);
        sh = sw * 0.75;
        sx = (photo.naturalWidth - sw) / 2;
        sy = (photo.naturalHeight - sh) / 2;
      }
    }
    const filtered = tinted(source, tile, sx, sy, sw, sh);
    if (filtered) {
      source = filtered;
      sx = sy = 0;
    }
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
