import type Lenis from "lenis";
import type { Drawing } from "./drawing";
import { createPlates } from "./stills";
import { site, step, upstairs } from "./step";
import { mountPrologue } from "./prologue";
import { createLettering } from "./lettering";

const fullFrame = { x: 0.5, y: 0.5, w: 1, h: 1 };

// Short rests at the vacant lot and open section.
// The projection remains centred and has only one push, from city to plot.
function sceneAt(t: number) {
  return (
    -0.45 * (1 - step(t, 0, 0.18)) +
    site.reading * step(t, 0.18, 1.84) +
    (1 - site.reading) * step(t, 2.4, 3.58) +
    (upstairs - 1) * step(t, 3.84, 4.75) +
    (1.54 - upstairs) * step(t, 5.1, 6.36) +
    0.46 * step(t, 6.99, 8.08) +
    step(t, 8.08, 10.07)
  );
}

function setInk(node: HTMLElement | null | undefined, top = 1, end = 0, height = 0) {
  if (!node) return;
  if (end <= top || height === 0 || top > 0.47) {
    node.style.removeProperty("--paper-top");
    node.style.removeProperty("--paper-bottom");
    return;
  }
  node.style.setProperty("--paper-top", top * height + "px");
  node.style.setProperty("--paper-bottom", end * height + "px");
}

function play(root: HTMLElement, lenis: Lenis) {
  const stage = root.querySelector<HTMLElement>(".approach-stage")!;
  const canvas = stage.querySelector("canvas")!;
  const intro = root.querySelector<HTMLElement>(".approach-intro")!;
  const brand = root.closest(".home-experience")?.querySelector<HTMLElement>(".brand-header");
  const menu = root.closest(".home-experience")?.querySelector<HTMLElement>(".home-navigation");
  const plates = stage.querySelector<HTMLElement>(".approach-plates")!;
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
  const prologue = mountPrologue(stage, intro, lenis);
  const lettering = createLettering(stage);
  let height = 0;
  let clearance = 0,
    introHeight = 0;
  let frame = 0,
    resizing = true,
    visible = false;
  let displayed = Number.NaN,
    previousTime = 0;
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
      drawing?.resize();
      clearance = (brand?.getBoundingClientRect().bottom ?? 80) + 9;
      introHeight = intro.getBoundingClientRect().height;
      lettering.measure(fullFrame, clearance, canvas.style.display === "none");
      displayed = Number.NaN;
    }

    const y = Math.max(-bounds.top, 0);
    const stageTop = introHeight + bounds.top;
    const top = Math.max(0, stageTop / height);
    const bottom = Math.min(1, bounds.bottom / height);
    setInk(brand, top, bottom, height);
    setInk(menu, top, bottom, height);
    const readingStart = y + clearance;
    intro.style.maskImage =
      y > 0 && y < introHeight ? `linear-gradient(transparent ${readingStart}px, #000 ${readingStart + 18}px)` : "";

    const t = prologue.sync(stageTop) ? -stageTop / height : 0;
    const target = sceneAt(t);

    // Dampen wheel notches without a spring. Geometry, people, shadows and
    // the lens sample the same instant, even when scrolling in reverse.
    if (target === displayed) {
      // Give the final paragraph its own exit after the last guest arrives.
      if (displayed === 3) lettering.paint(displayed, fullFrame, t);
      return;
    }
    const elapsed = Math.min(32, Math.max(1, now - previousTime));
    previousTime = now;
    const delta = target - displayed;
    if (!Number.isFinite(delta) || Math.abs(delta) < 0.00008 || stageTop >= 0 || bounds.bottom <= 0) {
      displayed = target;
    } else {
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
    drawing?.paint(displayed, fullFrame);
    lettering.paint(displayed, fullFrame, t);
  }
  const language = new MutationObserver(measure);
  language.observe(root, { attributes: true, attributeFilter: ["data-language"] });
  const resizeObserver = new ResizeObserver(measure);
  for (const item of [root, stage, intro]) resizeObserver.observe(item);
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
    language.disconnect();
    resizeObserver.disconnect();
    observer.disconnect();
    removeEventListener("scroll", request);
    removeEventListener("resize", measure);
    canvas.removeEventListener("webglcontextlost", lost);
    disposed = true;
    drawing?.destroy();
    canvas.style.removeProperty("display");
    setInk(brand);
    setInk(menu);
    intro.style.removeProperty("mask-image");
    prologue.destroy();
    lettering.destroy();
    delete root.dataset.running;
  };
}

export function mountApproach(root: HTMLElement, lenis: Lenis) {
  const motion = matchMedia(
    "(prefers-reduced-motion: reduce), (max-height: 318px), (max-width: 315px), (max-width: 575px) and (max-height: 535px) and (max-aspect-ratio: 5/4)",
  );
  let cleanup: (() => void) | undefined;
  const update = () => {
    cleanup?.();
    cleanup = motion.matches ? undefined : play(root, lenis);
  };
  motion.addEventListener("change", update);
  update();
  return () => {
    cleanup?.();
    motion.removeEventListener("change", update);
  };
}
