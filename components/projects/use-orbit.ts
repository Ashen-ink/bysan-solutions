import { useLayoutEffect, useRef, useState } from "react";
import { englishLabel } from "@/lib/project-language";
import type { PortfolioProject } from "@/lib/portfolio";
import {
  advanceCamera, clamp, dragRotation, entryCamera, focusCamera, homeCamera,
  orbitLayout, pinchDistance, wheelDistance, type Camera, type FieldLayout,
} from "./orbit-layout";
import { createImages, type FieldImages } from "./field-images";
import { createWheelHandler, pairGeometry, transformPair } from "./field-gestures";
import { drawField } from "./draw-field";
import type { Pointer } from "./project-hit";

type OrbitState = {
  camera: Camera;
  target: Camera;
  returnTo: Camera | null;
  selected: number | null;
  time: number;
  progress: number;
};
type FieldAssets = { projects: PortfolioProject[]; images: FieldImages; layout: FieldLayout };
type Controls = {
  highlight: (index: number | null, immediate?: boolean) => void;
  select: (index: number) => void;
  clearSelection: () => void;
  redraw: () => void;
  dispose: () => OrbitState;
};
type Activity = { index: number | null; source: "canvas" | "list" | "selection" };
type Drag = { x: number; y: number; start: Camera; moved: boolean };
const stopped = () => ({ distance: 0, yaw: 0, pitch: 0, roll: 0 });

export function useOrbit(projects: PortfolioProject[], enabled: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  // Next keeps the archive in Activity while a project is open, but stops its effects.
  const saved = useRef<OrbitState | null>(null);
  const cache = useRef<FieldAssets | null>(null);
  const [activity, setActivity] = useState<Activity>({ index: null, source: "canvas" });

  useLayoutEffect(() => {
    if (!enabled) {
      cache.current?.images.dispose();
      cache.current = null;
      return;
    }
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    // Keep the focused photos ready while the detail covers the archive.
    // A pending load can only schedule a frame on the currently visible field.
    if (cache.current?.projects !== projects) {
      cache.current?.images.dispose();
      cache.current = {
        projects,
        layout: orbitLayout(projects),
        images: createImages(projects, () => controls.current?.redraw()),
      };
    }
    const orbit = mountField(element, ctx, hint.current!, cache.current, setActivity, saved.current);
    controls.current = orbit;
    return () => {
      controls.current = null;
      saved.current = orbit.dispose();
      if (saved.current.selected === null) {
        cache.current?.images.dispose();
        cache.current = null;
      }
    };
  }, [projects, enabled]);

  return { canvas, hint, controls, activity };
}

function mountField(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, hint: HTMLElement,
  { projects, images, layout }: FieldAssets, onActivity: (activity: Activity) => void, saved: OrbitState | null): Controls {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const aborter = new AbortController();
  const { signal } = aborter;
  const stage = canvas.parentElement!;
  const root = stage.parentElement!;
  if (saved?.selected != null) root.dataset.resumed = "true";
  let viewport = root.clientWidth;
  let width = stage.clientWidth, height = stage.clientHeight, canvasWidth = canvas.clientWidth, pixelRatio = 0;
  let progress = motion.matches ? 1 : saved?.progress ?? 0;
  let target = saved?.target ?? homeCamera(viewport);
  let camera = saved?.camera ?? entryCamera(target, progress);
  let velocity = stopped();
  let idle = 0, time = saved?.time ?? 0, raf = 0;
  let pointer: Pointer | null = null;
  let preview: number | null = null;
  let hoverTimer: number | undefined;
  const visibility = new Float32Array(projects.length).fill(1);
  const previousVisibility = new Float32Array(projects.length);
  let fadeStart: number | null = null;
  let published: Activity = saved?.selected != null
    ? { index: saved.selected, source: "selection" }
    : { index: null, source: "canvas" };
  let drag: Drag | null = null;
  let pinch: { pair: ReturnType<typeof pairGeometry>; start: Camera } | null = null;
  let gesture: Camera | null = null;
  const fingers = new Map<number, Pointer>();
  let selected = saved?.selected ?? null;
  let returnTo = saved?.returnTo ?? null;
  let drawn: ReturnType<typeof drawField> | undefined;
  let lastHint = "";

  function schedule() {
    if (!raf && !signal.aborted && !document.hidden) raf = requestAnimationFrame(tick);
  }

  function resize() {
    const nextWidth = stage.clientWidth, nextHeight = stage.clientHeight;
    const nextCanvasWidth = canvas.clientWidth;
    if (!nextWidth || !nextHeight || !nextCanvasWidth) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const resizeBuffer = canvasWidth !== nextCanvasWidth || height !== nextHeight || ratio !== pixelRatio;
    if (!resizeBuffer && width === nextWidth && viewport === root.clientWidth) return;
    const previous = homeCamera(viewport);
    viewport = root.clientWidth;
    width = nextWidth;
    height = nextHeight;
    if (resizeBuffer) {
      canvasWidth = nextCanvasWidth;
      pixelRatio = ratio;
      const bufferWidth = Math.round(canvasWidth * ratio);
      const bufferHeight = Math.round(height * ratio);
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth;
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    for (const view of [target, returnTo]) {
      if (view?.distance === previous.distance) view.distance = homeCamera(viewport).distance;
    }
    // ResizeObserver runs after animation frames. Repaint the cleared buffer
    // before the browser displays each step of the sliding panel.
    draw();
    schedule();
  }

  function showHint(index: number | null) {
    if (index === null || !pointer || pointer.touch || drag?.moved || pinch) {
      hint.style.opacity = "0";
      return;
    }
    const project = projects[index];
    const en = hint.lang === "en";
    const name = en ? project.en : project.cn;
    const meta = [project.series?.name, ...project.topics, project.city, project.period]
      .filter((item): item is string => !!item)
      .map(item => en ? englishLabel(item) : item)
      .filter((item, i, all) => all.indexOf(item) === i).join(" · ");
    if (lastHint !== name + meta) {
      hint.firstElementChild!.textContent = name;
      hint.lastElementChild!.textContent = meta;
      lastHint = name + meta;
    }
    const left = pointer.x - hint.offsetWidth / 2;
    const top = pointer.y + 12;
    const x = clamp(left, 8, width - hint.offsetWidth - 8);
    const y = clamp(top, 8, height - hint.offsetHeight - 8);
    hint.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    hint.style.opacity = "1";
  }

  function highlight(index: number | null, immediate = false) {
    window.clearTimeout(hoverTimer);
    if (preview === index || (selected !== null && index !== null)) return;
    // Ignore rows crossed in passing. Only a click may reposition the camera.
    if (index !== null && !immediate) {
      hoverTimer = window.setTimeout(() => highlight(index, true), 75);
      return;
    }
    if (index !== null) {
      pointer = null;
      idle = 0;
    }
    previousVisibility.set(visibility);
    fadeStart = performance.now();
    preview = index;
    schedule();
  }

  function fadePreview() {
    if (fadeStart === null) return;
    const t = motion.matches ? 1 : clamp((performance.now() - fadeStart) / 180);
    const remaining = (1 - t) ** 3;
    for (let i = 0; i < visibility.length; i++) {
      const level = preview === null || preview === i ? 1 : 0;
      visibility[i] = level + (previousVisibility[i] - level) * remaining;
    }
    if (t === 1) fadeStart = null;
  }

  function draw() {
    // Keep the last frame visible when resuming until both sheets are available.
    if (saved?.progress === 1 && !images.loaded) return;
    const breath = 1 + 0.012 * Math.sin(2.4 * time);
    const opacity = Math.min(1, 6 * progress);
    fadePreview();
    drawn = drawField(ctx, images, layout, {
      width, canvasWidth, height, camera, time, breath, opacity, focus: preview === null ? selected : null,
      preview, visibility, narrow: viewport < 700, entering: progress < 1,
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
    showHint(source === "canvas" ? index : null);
  }

  function tick() {
    raf = 0;
    if (document.hidden) return;
    let moving = false;
    const hovering = preview !== null || (pointer !== null && published.source === "canvas" && published.index !== null);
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
    const atRest = hovering && published.index !== null && progress === 1 && fadeStart === null;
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
    if (event.key === "Escape" && event.repeat) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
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
  observer.observe(stage);
  observer.observe(canvas);
  resize();

  return {
    select,
    clearSelection: () => leaveFocus(true),
    highlight,
    redraw: schedule,
    dispose() {
      window.clearTimeout(hoverTimer);
      aborter.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
      return { camera, target, returnTo, selected, time, progress };
    },
  };
}
