"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortraitShader, type PortraitState } from "@/lib/gl/portrait-shader";

const revealDuration = 1.15;

export default function PartnerPortrait({
  src,
  alt,
  focusX = 0.68,
  children,
}: {
  src: string;
  alt: string;
  focusX?: number;
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const img = imageRef.current;
    if (!stage || !img) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const { signal } = controller;
    let renderer: ReturnType<typeof createPortraitShader> = null;
    let canvas: HTMLCanvasElement | null = null;
    let sizing: ResizeObserver | null = null;
    let visible = false;
    let entered = false;
    let frame = 0;
    let previous = 0;
    let elapsed = reduced.matches ? revealDuration : 0;

    const state: PortraitState = {
      x: 0.65,
      y: 0.38,
      hover: 0,
      time: 0,
      reveal: reduced.matches ? 1 : 0,
    };
    let targetX = state.x;
    let targetY = state.y;
    let targetHover = 0;

    const requestDraw = () => {
      if (!frame && visible && renderer && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      frame = 0;
      if (!renderer || !visible || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - previous) / 1000));
      previous = now;

      if (entered && elapsed < revealDuration) {
        elapsed = Math.min(revealDuration, elapsed + dt);
      }
      state.reveal = reduced.matches ? 1 : 1 - (1 - Math.min(1, elapsed / revealDuration)) ** 3;

      const follow = 1 - Math.exp(-dt * 8);
      state.x += (targetX - state.x) * follow;
      state.y += (targetY - state.y) * follow;
      state.hover += (targetHover - state.hover) * (1 - Math.exp(-dt * (targetHover ? 6.5 : 4.5)));
      if (!reduced.matches) state.time += dt * (0.28 + state.hover * 0.85);

      renderer.draw(state);

      const moving =
        Math.abs(targetX - state.x) +
        Math.abs(targetY - state.y) +
        Math.abs(targetHover - state.hover);
      if (state.reveal < 1 || targetHover > 0 || moving > 0.0015) {
        frame = requestAnimationFrame(render);
      }
    };

    const resize = () => {
      if (!renderer || !stage.clientWidth || !stage.clientHeight) return;
      renderer.resize(stage.clientWidth, stage.clientHeight);
      renderer.draw(state);
    };

    const mountShader = () => {
      if (renderer || signal.aborted || !img.complete || !img.naturalWidth) return;
      canvas = document.createElement("canvas");
      canvas.className = "partner-shader";
      canvas.setAttribute("aria-hidden", "true");
      renderer = createPortraitShader(canvas, img, focusX);
      if (!renderer) {
        canvas = null;
        return;
      }
      stage.prepend(canvas);
      stage.dataset.shader = "ready";
      resize();
      sizing = new ResizeObserver(resize);
      sizing.observe(stage);
      canvas.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          renderer?.destroy();
          renderer = null;
          delete stage.dataset.shader;
        },
        { signal },
      );
      requestDraw();
    };

    const onMove = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType === "touch") return;
      const rect = stage.getBoundingClientRect();
      targetX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      targetY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      if (state.hover < 0.005) {
        state.x = targetX;
        state.y = targetY;
      }
      targetHover = 1;
      requestDraw();
    };

    const onLeave = () => {
      if (!targetHover) return;
      targetHover = 0;
      requestDraw();
    };

    const onMotionChange = () => {
      if (reduced.matches) {
        elapsed = revealDuration;
        targetHover = 0;
        state.hover = 0;
        state.reveal = 1;
      }
      requestDraw();
    };

    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preload.disconnect();
        if (img.complete && img.naturalWidth) mountShader();
        else img.addEventListener("load", mountShader, { once: true, signal });
      },
      { rootMargin: "320px" },
    );

    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.15) entered = true;
        if (!visible) onLeave();
        requestDraw();
      },
      { threshold: [0, 0.15] },
    );

    preload.observe(stage);
    visibility.observe(stage);
    stage.addEventListener("pointermove", onMove, { signal });
    stage.addEventListener("pointerleave", onLeave, { signal });
    stage.addEventListener("pointercancel", onLeave, { signal });
    window.addEventListener("blur", onLeave, { signal });
    document.addEventListener("visibilitychange", requestDraw, { signal });
    reduced.addEventListener("change", onMotionChange, { signal });

    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      preload.disconnect();
      visibility.disconnect();
      sizing?.disconnect();
      renderer?.destroy();
      canvas?.remove();
      delete stage.dataset.shader;
    };
  }, [focusX, src]);

  return (
    <div ref={stageRef} className="partner-stage">
      <Image
        ref={imageRef}
        className="partner-fallback"
        width={1120}
        height={1340}
        src={src}
        alt={alt}
        draggable={false}
        unoptimized
      />
      <div className="partner-overlay">{children}</div>
    </div>
  );
}
