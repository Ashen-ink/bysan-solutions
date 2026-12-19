import type { Drawing } from "./drawing";
import { cameraAt } from "./camera";

// Rendered from the same model at the five reading positions and the completed shell.
export const stills = [
  "/images/approach/street.webp",
  "/images/approach/plan.webp",
  "/images/approach/upper.webp",
  "/images/approach/assembly.webp",
  "/images/approach/arcade.webp",
  "/images/approach/terrace.webp",
] as const;

const positions = [0, 1, 1.18, 1.54, 2, 3];

export function createPlates(layer: HTMLElement): Drawing {
  let width = 0,
    height = 0;
  const boxes = positions.map((p, i) => {
    const [w, h] = [
      [890, 645],
      [850, 850],
      [940, 825],
      [906, 856],
      [890, 645],
      [890, 645],
    ][i];
    return w / cameraAt(p, w, h, { x: 0.5, y: 0.5, w: 1, h: 1 }).scale;
  });
  const images = stills.map((src) => {
    const image = new Image();
    image.src = src;
    image.alt = "";
    image.style.opacity = "0";
    layer.appendChild(image);
    return image;
  });
  return {
    paint(p, { x, y, w, h }) {
      const i = positions.findLastIndex((at) => at <= p);
      const current = Math.max(i, 0);
      const from = positions[current],
        to = positions[current + 1] ?? from + 1;
      const cross = Math.max(0, Math.min(1, ((p - from) / (to - from) - 0.33) * 3));
      images.forEach((image, k) => {
        const alpha = k === current ? 1 - cross : k === current + 1 ? cross : 0;
        image.style.opacity = String(alpha);
        if (!alpha) return;
        const lens = cameraAt(positions[k], width, height, { x, y, w, h });
        const size = k === 0 ? Math.max(w * width, h * height * (890 / 645)) : lens.scale * boxes[k];
        image.style.width = size + "px";
        image.style.left = x * 100 + "%";
        image.style.top = y * 100 + "%";
        image.style.transform = "translate(-50%, -50%)";
      });
      return positions[cross > 0.5 ? current + 1 : current];
    },
    resize() {
      width = layer.clientWidth;
      height = layer.clientHeight;
    },
    destroy() {
      layer.replaceChildren();
    },
  };
}
