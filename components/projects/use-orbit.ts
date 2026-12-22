import { useEffect, useRef, useState } from "react";
import type { PortfolioProject } from "@/lib/portfolio";
import {
  advanceCamera, clamp, dragRotation, entryCamera, focusCamera, homeCamera,
  makeView, orbitLayout, pinchDistance, wheelDistance, type Camera,
} from "./orbit-layout";
import { createImages } from "./field-images";
import { createWheelHandler, pairGeometry, transformPair } from "./field-gestures";
import { drawField } from "./draw-field";
import type { Pointer } from "./project-hit";

type Controls = {
  highlight: (index: number | null) => void;
  select: (index: number) => void;
  dispose: () => void;
};
type Activity = { index: number | null; source: "canvas" | "list" | "selection" };
type Drag = { x: number; y: number; start: Camera; moved: boolean };
const stopped = () => ({ distance: 0, yaw: 0, pitch: 0, roll: 0 });

export function useOrbit(projects: PortfolioProject[]) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const [activity, setActivity] = useState<Activity>({ index: null, source: "canvas" });

  useEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    const orbit = mountField(element, ctx, hint.current!, projects, setActivity);
    controls.current = orbit;
    return () => {
      controls.current = null;
      orbit.dispose();
    };
  }, [projects]);

  return { canvas, hint, controls, activity };
}

function mountField(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, hint: HTMLElement,
  projects: PortfolioProject[], onActivity: (activity: Activity) => void): Controls {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const aborter = new AbortController();
  const { signal } = aborter;
  const root = canvas.parentElement!;
  let viewport = root.clientWidth;
  let width = canvas.clientWidth, height = canvas.clientHeight, pixelRatio = 0;
  const layout = orbitLayout(projects);
  let progress = motion.matches ? 1 : 0;
  let target = homeCamera(viewport);
  let camera = entryCamera(target, progress);
  let velocity = stopped();
  let idle = 0, time = 0, raf = 0;
  let pointer: Pointer | null = null;
  let preview: number | null = null, previewOrigin: Camera | null = null;
  let published: Activity = { index: null, source: "canvas" };
  const pan = { x: 0, y: 0 };
  let panAfter = 0;
  let drag: Drag | null = null;
  let pinch: { pair: ReturnType<typeof pairGeometry>; start: Camera } | null = null;
  let gesture: Camera | null = null;
  const fingers = new Map<number, Pointer>();
  let selected: number | null = null, returnTo: Camera | null = null;
  let drawn: ReturnType<typeof drawField> | undefined;
  let lastHint = "";
  const images = createImages(projects, schedule);

  function schedule() {
    if (!raf && !signal.aborted && !document.hidden) raf = requestAnimationFrame(tick);
  }

  function resize() {
    const nextWidth = canvas.clientWidth, nextHeight = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (width === nextWidth && height === nextHeight && ratio === pixelRatio && viewport === root.clientWidth) return;
    const previous = homeCamera(viewport);
    viewport = root.clientWidth;
    width = nextWidth;
    height = nextHeight;
    pixelRatio = ratio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const view of [target, previewOrigin, returnTo]) {
      if (view?.distance === previous.distance) view.distance = homeCamera(viewport).distance;
    }
    // ResizeObserver runs after animation frames. Repaint the cleared buffer
    // before the browser displays each step of the sliding panel.
    draw();
    schedule();
  }

  function showHint(index: number | null) {
    const photo = index !== null && drawn?.covers[index];
    const origin = selected === null && pointer ? pointer : photo;
    if (index === null || !origin || drag?.moved || pinch || (selected === null && pointer?.touch)) {
      hint.style.opacity = "0";
      return;
    }
    const project = projects[index];
    const name = project.cn;
    const meta = [project.series?.name, ...project.topics, project.city, project.period]
      .filter((item, i, all) => item && all.indexOf(item) === i).join(" · ");
    if (lastHint !== name + meta) {
      hint.firstElementChild!.textContent = name;
      hint.lastElementChild!.textContent = meta;
      lastHint = name + meta;
    }
    const anchored = selected !== null;
    const left = origin.x - hint.offsetWidth / 2;
    const top = anchored && photo ? origin.y + photo.width * 0.375 + 10 : origin.y + 12;
    const x = clamp(left, 8, width - hint.offsetWidth - 8);
    const y = clamp(top, 8, height - hint.offsetHeight - 8);
    hint.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    hint.style.opacity = "1";
  }

  function highlight(index: number | null) {
    if (preview === index) return;
    if (index !== null) {
      // Keep a single return point for the whole visit to the list.
      if (preview === null) {
        previewOrigin = target;
        const view = returnTo ?? target;
        target = { ...view, distance: Math.max(1.8, view.distance) };
      }
      pointer = null;
      idle = 0;
      panAfter = performance.now() + 140;
    } else if (previewOrigin) {
      target = previewOrigin;
      previewOrigin = null;
    }
    preview = index;
    schedule();
  }

  function updatePan(breath: number) {
    // Highlight immediately but wait for the pointer to settle before moving
    // the view. Scrolling through many rows should not spin the collection.
    let x = 0, y = 0;
    if (preview !== null) {
      if (!motion.matches && performance.now() < panAfter) return;
      const view = makeView(camera, width, height, viewport < 700);
      const [px, py, pz] = layout.covers[preview].position;
      const point = view.project(px * breath, py * breath, pz * breath);
      if (!point || point.depth < 0.5) return;
      x = width / 2 - point.x;
      y = height / 2 - point.y;
    }
    const ease = motion.matches ? 1 : 0.12;
    pan.x = Math.abs(x - pan.x) < 0.1 ? x : pan.x + (x - pan.x) * ease;
    pan.y = Math.abs(y - pan.y) < 0.1 ? y : pan.y + (y - pan.y) * ease;
  }

  function draw() {
    const breath = 1 + 0.012 * Math.sin(2.4 * time);
    const opacity = Math.min(1, 6 * progress);
    updatePan(breath);
    drawn = drawField(ctx, images, layout, {
      width, height, camera, time, breath, opacity, focus: preview === null ? selected : null,
      preview, pan, narrow: viewport < 700, entering: progress < 1,
      pointer: drag?.moved || pinch || selected !== null || (drag && pointer?.touch) ? null : pointer,
      previous: drawn?.active ?? null,
    });
    canvas.style.opacity = String(0.15 + 0.85 * opacity);
    canvas.style.cursor = drag || pinch ? "grabbing" : selected !== null ? "zoom-out" : drawn.active !== null ? "pointer" : "grab";
    const index = preview ?? selected ?? drawn.active;
    const source = preview !== null ? "list" : selected !== null ? "selection" : "canvas";
    if (index !== published.index || source !== published.source) {
      published = { index, source };
      onActivity(published);
    }
    showHint(preview === null ? index : null);
  }

  function tick() {
    raf = 0;
    if (document.hidden) return;
    let moving = false;
    const hovering = pointer !== null && published.source === "canvas" && published.index !== null;
    if (!motion.matches && !hovering) time += 0.004;
    if (progress < 1) {
      if (images.loaded) progress = Math.min(1, progress + 1 / 84);
      camera = entryCamera(target, progress);
    } else {
      moving = advanceCamera(camera, target, velocity);
    }
    idle = hovering ? 0 : Math.min(1, idle + 0.004);
    if (!drag && !pinch && !gesture && selected === null && preview === null && !motion.matches && progress === 1) {
      target.yaw += 0.0006 * idle * idle;
    }
    draw();
    const atRest = hovering && published.index !== null && pan.x === 0 && pan.y === 0 && progress === 1;
    if ((!motion.matches && !atRest) || moving) schedule();
  }

  function interrupt() {
    idle = 0;
    highlight(null);
    if (progress < 1) {
      progress = 1;
      target = { ...camera };
    }
    schedule();
  }

  function leaveFocus(restore = false) {
    if (restore && returnTo) {
      target = returnTo;
      velocity = stopped();
    }
    selected = returnTo = null;
    schedule();
  }

  function reset() {
    interrupt();
    leaveFocus();
    pointer = null;
    const home = homeCamera(viewport);
    const angle = home.yaw - camera.yaw;
    target = { ...home, yaw: camera.yaw + Math.atan2(Math.sin(angle), Math.cos(angle)) };
  }

  function select(index: number) {
    interrupt();
    pointer = null;
    if (selected === index) {
      leaveFocus(true);
      return;
    }
    returnTo ??= { ...target };
    selected = index;
    target = focusCamera(layout.covers[index].position, camera.yaw);
  }

  const getPoint = (e: PointerEvent): Pointer => ({ x: e.clientX, y: e.clientY, touch: e.pointerType !== "mouse" });
  function currentPair() {
    const [a, b] = fingers.values();
    return pairGeometry(a, b);
  }

  const handleWheel = createWheelHandler();
  canvas.addEventListener("wheel", event => {
    event.preventDefault();
    if (gesture || pinch) return;
    interrupt();
    leaveFocus();
    pointer = null;
    handleWheel(target, event);
  }, { passive: false, signal });

  // WebKit reports a native trackpad pinch/twist as GestureEvents. Touch
  // devices already have both contacts, so do not apply those events twice.
  canvas.addEventListener("gesturestart", event => {
    event.preventDefault();
    if (fingers.size) return;
    interrupt();
    leaveFocus();
    pointer = null;
    gesture = { ...target };
  }, { passive: false, signal });
  canvas.addEventListener("gesturechange", event => {
    event.preventDefault();
    if (!gesture || fingers.size) return;
    const { scale, rotation } = event as Event & { scale: number; rotation: number };
    target.roll = gesture.roll + (rotation || 0) * Math.PI / 180;
    target.distance = pinchDistance(gesture.distance, 100, 100 * (scale || 1));
    schedule();
  }, { passive: false, signal });
  canvas.addEventListener("gestureend", event => {
    event.preventDefault();
    gesture = null;
  }, { passive: false, signal });

  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || fingers.size >= 2) return;
    gesture = null;
    interrupt();
    canvas.setPointerCapture(event.pointerId);
    pointer = getPoint(event);
    fingers.set(event.pointerId, pointer);
    if (fingers.size === 2) {
      leaveFocus();
      pinch = { pair: currentPair(), start: { ...target } };
      drag = null;
    } else {
      drag = { ...pointer, start: { ...target }, moved: false };
    }
  }, { signal });

  canvas.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" && !fingers.has(event.pointerId)) return;
    highlight(null);
    pointer = getPoint(event);
    if (fingers.has(event.pointerId)) fingers.set(event.pointerId, pointer);
    if (pinch) {
      target = transformPair(pinch.start, pinch.pair, currentPair());
      idle = 0;
    } else if (drag) {
      const dx = pointer.x - drag.x, dy = pointer.y - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (drag.moved) {
        leaveFocus();
        Object.assign(target, dragRotation(drag.start, dx, dy));
      }
    }
    schedule();
  }, { signal });

  function release(event: PointerEvent) {
    if (!fingers.delete(event.pointerId)) return;
    const tap = event.type === "pointerup" && drag && !drag.moved;
    pinch = drag = null;
    if (tap) {
      pointer = getPoint(event);
      draw();
      const hit = drawn?.active ?? null;
      if (selected !== null) leaveFocus(true);
      else if (hit !== null) select(hit);
    }
    if (event.pointerType !== "mouse") pointer = null;
    schedule();
  }
  canvas.addEventListener("pointerup", release, { signal });
  canvas.addEventListener("pointercancel", release, { signal });
  canvas.addEventListener("lostpointercapture", release, { signal });
  canvas.addEventListener("pointerleave", () => {
    if (!fingers.size) pointer = null;
    schedule();
  }, { signal });

  window.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Escape" && preview !== null) highlight(null);
    else if (event.key === "Escape" && selected !== null) leaveFocus(true);
    else if (event.key === "Escape" || event.key === "0") reset();
    if (["+", "=", "-"].includes(event.key)) {
      event.preventDefault();
      interrupt();
      leaveFocus();
      target.distance = wheelDistance(target.distance, event.key === "-" ? 240 : -240);
    }
  }, { signal });
  motion.addEventListener("change", () => {
    if (motion.matches) {
      progress = 1;
      camera = { ...target };
      velocity = stopped();
      time = 0;
    }
    schedule();
  }, { signal });
  document.addEventListener("visibilitychange", schedule, { signal });
  window.addEventListener("resize", resize, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    select,
    highlight,
    dispose() {
      aborter.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
      images.dispose();
    },
  };
}
