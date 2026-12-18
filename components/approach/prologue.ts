import type Lenis from "lenis";
import { step } from "./step";

// Consume the reading gesture at the exact start of the sticky city view.
// The document and the model share a stationary origin throughout the reveal.
export function mountPrologue(stage: HTMLElement, intro: HTMLElement, lenis: Lenis) {
  const veil = stage.querySelector<HTMLElement>(".approach-prologue")!;
  const copy = veil.querySelector<HTMLElement>(".approach-prologue-copy")!;
  let value = 0, goal = 0, frame = 0, lastFrame = 0;
  let lastWheel = -Infinity, landing = -Infinity, previousDelta = 0;
  let arrivingTouch = false, touchUntil = 0;

  function paint(next: number) {
    value = next;
    copy.style.opacity = String(1 - step(value, 0, 0.44));
    veil.style.opacity = String(1 - step(value, 0.48, 1));
    veil.style.pointerEvents = value === 1 ? "none" : "auto";
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(32, Math.max(1, now - lastFrame));
    lastFrame = now;
    const delta = goal - value;
    const amount = Math.min(dt / 440, Math.abs(delta) * (1 - Math.exp(-dt / 52)));
    paint(Math.abs(delta) < 0.001 ? goal : value + Math.sign(delta) * amount);
    if (value !== goal) frame = requestAnimationFrame(tick);
  }

  function sync(top: number) {
    if (Math.abs(top) <= 1) return false;
    // A touch fling can cross the boundary after the finger has lifted.
    if (top < 0 && value < 1 && performance.now() < touchUntil) {
      arrivingTouch = true;
      lenis.scrollTo(Math.round(window.scrollY + top), { immediate: true });
      return false;
    }
    const next = top > 0 ? 0 : 1;
    if (value !== next || goal !== next) {
      cancelAnimationFrame(frame);
      frame = 0;
      goal = next;
      paint(next);
    }
    return next === 1;
  }

  function consume(delta: number, source: "wheel" | "touch" | "key") {
    const now = performance.now();
    const top = intro.getBoundingClientRect().bottom;
    const down = delta > 0;
    const anchor = Math.round(window.scrollY + top);
    const pending = source === "wheel" ? lenis.targetScroll : window.scrollY;
    const gap = now - lastWheel;
    const coasting = delta < previousDelta || (delta === previousDelta && delta < 8);
    if (source === "wheel") {
      lastWheel = now;
      previousDelta = delta;
    }

    if (Math.abs(top) > 1) {
      if (down ? top < 0 || pending + delta < anchor : top > 0 || pending + delta > anchor) return false;
      // Stop the incoming gesture here instead of spending its momentum on the text.
      if (down && source === "wheel" && pending !== anchor) landing = now;
      arrivingTouch = down && source === "touch";
      lenis.scrollTo(anchor, { immediate: source !== "wheel", programmatic: false, lerp: 0.22 });
      return true;
    }

    if (down ? value === 1 && goal === 1 : value === 0 && goal === 0) return false;
    if (source === "touch" && arrivingTouch && down) return true;
    if (source === "wheel" && down && gap < 130 && (now - landing < 300 || (coasting && now - landing < 950))) return true;
    landing = -Infinity;
    const distance = Math.min(520, Math.max(240, stage.clientHeight * 0.55));
    goal = Math.max(0, Math.min(1, goal + delta / distance));
    if (!frame) {
      lastFrame = now;
      frame = requestAnimationFrame(tick);
    }
    return true;
  }

  const off = lenis.on("virtual-scroll", ({ deltaY, event }) => {
    if (event.type === "touchstart") {
      arrivingTouch = false;
      touchUntil = 0;
      return;
    }
    if (event.type === "touchend" || event.ctrlKey || event.defaultPrevented || lenis.isStopped) return;
    if (!deltaY) return;
    const touch = event.type === "touchmove";
    if (touch && "touches" in event && event.touches.length !== 1) return;
    touchUntil = touch && deltaY > 0 ? performance.now() + 1100 : 0;
    if (!consume(deltaY, touch ? "touch" : "wheel")) return;
    if (event.cancelable) event.preventDefault();
    Object.assign(event, { lenisStopPropagation: true });
  });

  function keydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || lenis.isStopped) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, button, [contenteditable]")) return;
    const page = stage.clientHeight * 0.9;
    const keys: Record<string, number> = {
      ArrowDown: 48, ArrowUp: -48, PageDown: page, PageUp: -page, " ": event.shiftKey ? -page : page,
    };
    const delta = keys[event.key];
    touchUntil = 0;
    if (delta && consume(delta, "key")) event.preventDefault();
  }
  window.addEventListener("keydown", keydown);
  paint(0);

  return {
    sync,
    destroy() {
      off();
      window.removeEventListener("keydown", keydown);
      cancelAnimationFrame(frame);
      copy.style.removeProperty("opacity");
      veil.style.removeProperty("opacity");
      veil.style.removeProperty("pointer-events");
    },
  };
}
