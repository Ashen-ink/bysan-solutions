import { approachOrder, type ApproachChapter } from "@/lib/approach";
import { cameraAt, fullFrame, stackedFrame } from "./camera";
import type { Drawing } from "./drawing";
import { createPlates } from "./stills";
import { floorEdge, site, step, upstairs } from "./step";

const plotArrival = 1.25;
const strategyStart = 1.25;
const strategyReady = 1.75;
const slabStart = 1.95;
const planReady = 3.35;
const planAtRight = 3.85;

const range = (value: number, from: number, to: number) => Math.max(0, Math.min(1, (value - from) / (to - from)));

// One continuous reading strip driven directly by global scroll:
// the final chapter arrives at 1:1 scroll speed right as the sticky stage
// releases (t = 7.2), so it keeps scrolling upward seamlessly with no pause.
function readingPosition(t: number) {
  return 1 - range(t, planAtRight, 4.85) - range(t, 4.85, 6.2) - range(t, 6.2, 7.2);
}

// Each text block leaves before the next opens in the same reading space.
// The final chapter remains visible until the sticky stage scrolls away.
const reading: Record<ApproachChapter, [enter: number, ready: number, leave?: number, gone?: number]> = {
  research: [-1, 0, 0.55, 0.85],
  strategy: [strategyStart, strategyReady, slabStart, planReady],
  agreement: [planAtRight, 4.05, 4.85, 5.05],
  design: [5.05, 5.25, 6.2, 6.4],
  operations: [6.4, 6.65],
};

// Direct 1:1 scroll timeline (smoothing is handled globally by Lenis).
function sceneAt(t: number) {
  return (
    -0.45 * (1 - step(t, 0, 0.14)) +
    site.reading * step(t, 0.14, plotArrival) +
    (1 - site.reading) * range(t, slabStart, planReady) +
    (upstairs - 1) * step(t, 4.05, 4.65) +
    (1.54 - upstairs) * step(t, 4.85, 5.65) +
    0.46 * step(t, 5.8, 6.45) +
    step(t, 6.45, 7.2)
  );
}

function play(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".approach-stage")!;
  const art = stage.querySelector<HTMLElement>(".approach-art")!;
  const canvas = stage.querySelector("canvas")!;
  const intro = root.querySelector<HTMLElement>(".approach-intro")!;
  const brand = root.closest(".home-experience")?.querySelector<HTMLElement>(".brand-header");
  const plates = stage.querySelector<HTMLElement>(".approach-plates")!;
  const copy = stage.querySelector<HTMLElement>(".approach-chapters")!;
  const readingOverlay = copy.querySelector<HTMLElement>(".approach-reading")!;
  const track = readingOverlay.querySelector<HTMLElement>(".approach-reading-track")!;
  const strategy = copy.querySelector<HTMLElement>('[data-chapter="strategy"]')!;
  const chapters = [...stage.querySelectorAll<HTMLElement>(".approach-chapter")];
  let drawing: Drawing | undefined;
  let preparing = false,
    disposed = false;
  function fallback() {
    drawing?.destroy();
    drawing = createPlates(plates);
    canvas.style.display = "none";
    measure();
  }
  async function prepare() {
    if (preparing || drawing || disposed) return;
    preparing = true;
    try {
      const { createDrawing } = await import("./drawing");
      if (disposed) return;
      drawing = createDrawing(canvas);
      measure();
    } catch {
      if (!disposed) fallback();
    }
  }
  root.dataset.running = "";
  let height = 0;
  let clearance = 0,
    introHeight = 0,
    rightFrame = fullFrame;
  let frame = 0,
    resizing = true,
    visible = false;
  let lastProgress = Number.NaN,
    lastShift = Number.NaN;
  const request = () => {
    if (!frame && visible) frame = requestAnimationFrame(render);
  };
  const measure = () => {
    resizing = true;
    request();
  };

  function render() {
    frame = 0;
    const bounds = root.getBoundingClientRect();
    if (resizing) {
      resizing = false;
      height = stage.clientHeight;
      if (!stage.clientWidth || !height) return;
      clearance = (brand?.getBoundingClientRect().bottom ?? 80) + 9;
      introHeight = intro.getBoundingClientRect().height;
      stage.style.setProperty("--approach-top", `${Math.ceil(clearance)}px`);
      rightFrame = fullFrame;
      if (getComputedStyle(art).position === "absolute" && art.clientWidth) {
        const margin = readingOverlay.offsetLeft / art.clientWidth;
        const left = (readingOverlay.offsetLeft + readingOverlay.offsetWidth) / art.clientWidth + margin;
        const right = 1 - margin;
        // The rotated street corners extend beyond the building footprint.
        // Allow room for that diagonal and the shadows, not just the walls.
        rightFrame = { ...fullFrame, x: (left + right) / 2, w: (right - left) * 0.73 };
      }
      // Lay out the text only for the settled, overhead parcel, never for
      // intermediate zoom frames. Recalculate on viewport resize only.
      const camera = cameraAt(site.reading, art.clientWidth, art.clientHeight, fullFrame);
      const plot = camera.project([site.x + site.width / 2, site.y + site.depth / 2, 0.008]);
      strategy.style.setProperty("--plot-x", `${art.offsetLeft + plot.x}px`);
      strategy.style.setProperty("--plot-y", `${art.offsetTop + plot.y}px`);
      strategy.style.setProperty("--plot-width", `${site.width * camera.scale * 0.84}px`);
      drawing?.resize();
      lastProgress = Number.NaN;
      lastShift = Number.NaN;
    }

    const y = Math.max(-bounds.top, 0);
    const stageTop = introHeight + bounds.top;
    const readingStart = y + clearance;
    intro.style.maskImage =
      y > 0 && y < introHeight ? `linear-gradient(transparent ${readingStart}px, #000 ${readingStart + 18}px)` : "";

    const t = Math.max(0, -stageTop / height);
    const progress = sceneAt(t);
    const onPlot = rightFrame !== fullFrame;
    const shift = onPlot ? step(t, planReady, planAtRight) : 0;

    if (onPlot) {
      const position = String(readingPosition(t));
      if (track.style.getPropertyValue("--reading-position") !== position) {
        track.style.setProperty("--reading-position", position);
      }
    }

    chapters.forEach((chapter, index) => {
      const key = approachOrder[index];
      const [enter, ready, leave, gone] = reading[key];
      const besideBuilding = key === "agreement" || key === "design" || key === "operations";
      if (besideBuilding && onPlot) return;
      const exit =
        key === "strategy" && onPlot
          ? Number(t < planReady)
          : leave !== undefined && gone !== undefined
            ? 1 - step(t, leave, gone)
            : 1;
      const ink = String(step(t, enter, ready) * exit);
      if (chapter.style.getPropertyValue("--chapter-ink") !== ink) chapter.style.setProperty("--chapter-ink", ink);
    });

    if (progress === lastProgress && shift === lastShift) return;
    lastProgress = progress;
    lastShift = shift;
    const view = onPlot ? {
      ...fullFrame,
      x: fullFrame.x + (rightFrame.x - fullFrame.x) * shift,
      w: fullFrame.w + (rightFrame.w - fullFrame.w) * shift,
    } : stackedFrame(progress);
    drawing?.paint(progress, view);

    if (onPlot && progress < site.reading) {
      strategy.style.setProperty("--plot-wipe", "0px");
    } else if (onPlot && progress <= 1) {
      const camera = cameraAt(site.reading, art.clientWidth, art.clientHeight, fullFrame);
      // The slab rises from the bottom of the overhead plan. Clip each line
      // at that same edge without resizing or reflowing the text.
      const edge = art.offsetTop + camera.project([site.x, floorEdge(progress), 0.008]).y;
      const bottom = Math.max(0, Math.min(strategy.offsetHeight, strategy.offsetTop + strategy.offsetHeight / 2 - edge));
      strategy.style.setProperty("--plot-wipe", `${bottom}px`);
    }
  }
  const resizeObserver = new ResizeObserver(measure);
  for (const item of [stage, art, intro, ...(brand ? [brand] : [])]) resizeObserver.observe(item);
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) void prepare();
      request();
    },
    { rootMargin: "140% 0px" },
  );
  observer.observe(root);
  const lost = () => {
    fallback();
  };
  canvas.addEventListener("webglcontextlost", lost);
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", measure);
  render();
  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    observer.disconnect();
    removeEventListener("scroll", request);
    removeEventListener("resize", measure);
    canvas.removeEventListener("webglcontextlost", lost);
    disposed = true;
    drawing?.destroy();
    canvas.style.removeProperty("display");
    intro.style.removeProperty("mask-image");
    stage.style.removeProperty("--approach-top");
    track.style.removeProperty("--reading-position");
    for (const name of ["--plot-x", "--plot-y", "--plot-width", "--plot-wipe"]) strategy.style.removeProperty(name);
    for (const chapter of chapters) chapter.style.removeProperty("--chapter-ink");
    delete root.dataset.running;
  };
}

export function mountApproach(root: HTMLElement) {
  const motion = matchMedia(
    "(prefers-reduced-motion: reduce), (max-height: 560px), (max-width: 315px), (max-height: 620px) and (max-aspect-ratio: 5/4)",
  );
  let cleanup: (() => void) | undefined;
  const update = () => {
    cleanup?.();
    cleanup = motion.matches ? undefined : play(root);
  };
  motion.addEventListener("change", update);
  update();
  return () => {
    cleanup?.();
    motion.removeEventListener("change", update);
  };
}
