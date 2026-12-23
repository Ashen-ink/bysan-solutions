"use client";

import { useEffect, useRef } from "react";
import { brand } from "@/lib/brand";
import { createRidges, drawStill, minTerrainAspect, type RidgeMotion } from "@/lib/gl/ridgeline";

const entranceDuration = 2.1;
const revealThreshold = .26;

function mountTerrain(root: HTMLElement, signal: AbortSignal) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const motion: RidgeMotion = {
    x: .5, y: .45, strength: 0, velocity: 0, time: 0, reveal: 0,
  };
  let terrain: ReturnType<typeof createRidges>;
  let still: HTMLCanvasElement | undefined;
  let targetX = motion.x;
  let targetY = motion.y;
  let targetStrength = 0;
  let visible = false;
  let previous = 0;
  let elapsed = 0;
  let frame = 0;

  function requestDraw() {
    if (!frame && visible && terrain && !document.hidden) frame = requestAnimationFrame(render);
  }

  function render(now: number) {
    frame = 0;
    if (!terrain || !visible || document.hidden) return;
    const dt = Math.min(.06, (now - previous) / 1000);
    previous = now;
    elapsed += dt;
    const follow = 1 - Math.exp(-dt * 9);
    motion.reveal = 1 - (1 - Math.min(1, elapsed / entranceDuration)) ** 4;
    motion.velocity += (Math.tanh((targetX - motion.x) * 9) - motion.velocity) * follow;
    motion.x += (targetX - motion.x) * follow;
    motion.y += (targetY - motion.y) * follow;
    motion.strength += (targetStrength - motion.strength) * (1 - Math.exp(-dt * (targetStrength ? 7 : 4.5)));
    if (!reduced.matches) motion.time += dt * (.32 + motion.strength * .7);
    terrain.draw(motion);
    const following = Math.abs(targetX - motion.x) + Math.abs(targetY - motion.y) + Math.abs(motion.velocity);
    if (motion.reveal < 1 || Math.abs(targetStrength - motion.strength) > .001 || following > .001) requestDraw();
  }

  function move(event: PointerEvent) {
    if (reduced.matches || !terrain || !visible) return;
    const rect = root.getBoundingClientRect();
    const stageWidth = Math.max(rect.width, rect.height * minTerrainAspect);
    const x = .5 + (event.clientX - rect.left - rect.width / 2) / stageWidth;
    const y = (event.clientY - rect.top) / rect.height;
    if (targetStrength && targetX === x && targetY === y) return;
    targetX = x;
    targetY = y;
    if (motion.strength < .001) {
      motion.x = targetX;
      motion.y = targetY;
    }
    targetStrength = 1;
    requestDraw();
  }

  function leave() {
    if (!targetStrength) return;
    targetStrength = 0;
    requestDraw();
  }

  function syncMotion() {
    if (reduced.matches) {
      elapsed = entranceDuration;
      targetStrength = 0;
      motion.velocity = 0;
      targetX = motion.x;
      targetY = motion.y;
      motion.strength = 0;
      motion.reveal = 1;
    }
    requestDraw();
  }

  function showStill() {
    if (still) return;
    still = document.createElement("canvas");
    still.setAttribute("aria-hidden", "true");
    still.width = 2560;
    still.height = 960;
    drawStill(still);
    root.append(still);
  }

  function setup() {
    terrain = createRidges(canvas);
    if (!terrain) return showStill();
    root.append(canvas);
    syncMotion();
    resize();
    sizing.observe(root);
    still?.remove();
    still = undefined;
  }

  function resize() {
    if (!terrain || !root.clientWidth || !root.clientHeight) return;
    terrain.resize(root.clientWidth, root.clientHeight);
    terrain.draw(motion);
  }

  const sizing = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= revealThreshold) root.classList.add("has-entered");
    visible = entry.isIntersecting && root.classList.contains("has-entered");
    if (!visible) leave();
    requestDraw();
  }, { threshold: [0, revealThreshold] });

  visibility.observe(root);
  reduced.addEventListener("change", syncMotion, { signal });
  document.addEventListener("visibilitychange", requestDraw, { signal });
  root.addEventListener("pointermove", move, { signal });
  root.addEventListener("pointerleave", leave, { signal });
  root.addEventListener("pointercancel", leave, { signal });
  window.addEventListener("blur", leave, { signal });
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    terrain = null;
    showStill();
  }, { signal });
  canvas.addEventListener("webglcontextrestored", setup, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    visibility.disconnect();
    sizing.disconnect();
    terrain?.destroy();
    canvas.remove();
    still?.remove();
  });
  setup();
}

export default function FooterTerrain() {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scene.current!;
    const controller = new AbortController();
    const { signal } = controller;
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      if (!signal.aborted) mountTerrain(root, signal);
    }, { rootMargin: "400px" });

    preload.observe(root);
    return () => {
      preload.disconnect();
      controller.abort();
    };
  }, []);

  return (
    <div className="footer-terrain" ref={scene}>
      <span className="footer-wordmark" role="img" aria-label="Bysan Solutions" lang="en">
        {/* Each viewBox frames one word in the existing bilingual logo. */}
        <svg viewBox="22 200 146 59" aria-hidden="true">
          <image href={brand.image} width={brand.width} height={brand.height} />
        </svg>
        <svg viewBox="210 200 250 59" aria-hidden="true">
          <image href={brand.image} width={brand.width} height={brand.height} />
        </svg>
      </span>
    </div>
  );
}
