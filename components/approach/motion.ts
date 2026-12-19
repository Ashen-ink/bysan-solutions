import { approachOrder, type ApproachChapter } from "@/lib/approach";
import { cameraAt } from "./camera";
import type { Drawing } from "./drawing";
import { createPlates } from "./stills";
import { floorEdge, site, step, upstairs } from "./step";

const fullFrame = { x: 0.5, y: 0.5, w: 1, h: 1 };
const plotArrival = 1.84;
const strategyStart = 1.86;
const strategyReady = 2.54;
const slabStart = 2.94;
const planReady = 4.74;
const planAtRight = 5.32;

const range = (value: number, from: number, to: number) => Math.max(0, Math.min(1, (value - from) / (to - from)));

// One continuous reading strip: each milestone brings the next full-height
// chapter through the middle of the column, without swapping text in place.
function readingPosition(t: number) {
  return 1 - range(t, planAtRight, 6.72) - range(t, 6.72, 8.78) - range(t, 8.78, 11);
}

// Each text block leaves before the next opens in the same reading space.
// The final chapter remains visible until the sticky stage scrolls away.
const reading: Record<ApproachChapter, [enter: number, ready: number, leave?: number, gone?: number]> = {
  research: [-1, 0, 1.04, 1.24],
  strategy: [strategyStart, strategyReady, slabStart, planReady],
  agreement: [planAtRight, 5.48, 5.78, 5.96],
  design: [5.96, 6.24, 9.22, 9.45],
  operations: [9.45, 9.78],
};

// Short rests at the vacant lot, agreed ground-floor plan and open section.
// The site stays centred until the slab has swept away the strategy copy.
function sceneAt(t: number) {
  return (
    -0.45 * (1 - step(t, 0, 0.18)) +
    site.reading * step(t, 0.18, plotArrival) +
    (1 - site.reading) * range(t, slabStart, planReady) +
    (upstairs - 1) * step(t, 5.66, 6.35) +
    (1.54 - upstairs) * step(t, 6.7, 7.96) +
    0.46 * step(t, 8.59, 9.68) +
    step(t, 9.68, 11.67)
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
  let displayed = Number.NaN,
    lastShift = Number.NaN,
    readingOffset = 1,
    previousTime = 0,
    previousScroll = Number.NaN;
  const request = () => {
    if (!frame && visible) frame = requestAnimationFrame(render);
  };
  const measure = () => {
    resizing = true;
    request();
  };

  function render(now = performance.now()) {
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
      displayed = Number.NaN;
    }

    const y = Math.max(-bounds.top, 0);
    const stageTop = introHeight + bounds.top;
    const readingStart = y + clearance;
    intro.style.maskImage =
      y > 0 && y < introHeight ? `linear-gradient(transparent ${readingStart}px, #000 ${readingStart + 18}px)` : "";

    const t = Math.max(0, -stageTop / height);
    const target = sceneAt(t);
    const jumped = Math.abs(t - previousScroll) > 1;
    previousScroll = t;

    // Dampen wheel notches without a spring. Geometry, people, shadows and
    // the lens sample the same instant, even when scrolling in reverse.
    const needsPaint = target !== displayed;
    const elapsed = Math.min(32, Math.max(1, now - previousTime));
    previousTime = now;
    const delta = target - displayed;
    if (jumped || !Number.isFinite(delta) || Math.abs(delta) < 0.00008 || stageTop >= 0 || bounds.bottom <= 0) {
      displayed = target;
    } else if (needsPaint) {
      const amount = Math.abs(delta) * (1 - Math.exp(-elapsed / 72));
      const limit = Math.max(elapsed * 0.0036, Math.abs(delta) - 0.64);
      const next = displayed + Math.sign(delta) * Math.min(amount, limit);
      // Even a full wheel notch must pass through the staggered arrivals.
      const stride = elapsed * 0.00105;
      displayed = next > 2 && delta > 0
        ? Math.min(next, Math.max(2, displayed) + stride)
        : displayed > 2 && delta < 0
          ? Math.max(next, displayed - stride)
          : next;
      request();
    }
    const onPlot = rightFrame !== fullFrame;
    // The plan can finish after the scroll has already reached the end of the
    // rightward move. Ease the camera separately so that catch-up can't turn
    // the pan and zoom into a cut.
    const shiftTarget = onPlot && displayed >= 1 ? step(t, planReady, planAtRight) : 0;
    let shift = shiftTarget;
    if (onPlot && Number.isFinite(lastShift) && stageTop < 0 && bounds.bottom > 0) {
      const remaining = shiftTarget - lastShift;
      if (Math.abs(remaining) > 0.001) {
        const travel = Math.min(Math.abs(remaining) * (1 - Math.exp(-elapsed / 100)), elapsed / 850);
        shift = lastShift + Math.sign(remaining) * travel;
        request();
      }
    }
    if (onPlot) {
      const targetOffset = shift === 1 ? readingPosition(t) : 1;
      const distance = targetOffset - readingOffset;
      // Catch up in the same scroll direction without teleporting the text
      // when a fast gesture gets ahead of the camera.
      if (Math.abs(distance) > 0.001 && stageTop < 0 && bounds.bottom > 0) {
        const travel = Math.min(Math.abs(distance) * (1 - Math.exp(-elapsed / 70)), elapsed / 660);
        readingOffset += Math.sign(distance) * travel;
        request();
      } else {
        readingOffset = targetOffset;
      }
      const position = String(readingOffset);
      if (track.style.getPropertyValue("--reading-position") !== position) track.style.setProperty("--reading-position", position);
    }
    chapters.forEach((chapter, index) => {
      const key = approachOrder[index];
      const [enter, ready, leave, gone] = reading[key];
      const besideBuilding = key === "agreement" || key === "design" || key === "operations";
      if (besideBuilding && onPlot) return;
      const arrived =
        key !== "strategy"
          ? 1
          : step(displayed, site.reading - 0.05, site.reading - 0.005) * (1 - step(shift, 0, 0.05));
      const exit =
        key === "strategy" && onPlot
          ? Number(displayed < 1)
          : leave !== undefined && gone !== undefined
            ? 1 - step(t, leave, gone)
            : 1;
      const ink = String(step(t, enter, ready) * arrived * exit);
      if (chapter.style.getPropertyValue("--chapter-ink") !== ink) chapter.style.setProperty("--chapter-ink", ink);
    });
    if (!needsPaint && shift === lastShift) return;
    lastShift = shift;
    const view = {
      ...fullFrame,
      x: fullFrame.x + (rightFrame.x - fullFrame.x) * shift,
      w: fullFrame.w + (rightFrame.w - fullFrame.w) * shift,
    };
    drawing?.paint(displayed, view);

    if (onPlot && displayed < site.reading) {
      strategy.style.setProperty("--plot-wipe", "0px");
    } else if (onPlot && displayed <= 1) {
      const camera = cameraAt(site.reading, art.clientWidth, art.clientHeight, fullFrame);
      // The slab rises from the bottom of the overhead plan. Clip each line
      // at that same edge without resizing or reflowing the text.
      const edge = art.offsetTop + camera.project([site.x, floorEdge(displayed), 0.008]).y;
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
