"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortraitShader, type PortraitState } from "@/lib/gl/portrait-shader";

const hoverDurationMs = 600;

// Exact cubic-bezier(0.4, 0, 0.2, 1) matching bybang.co's hover transition.
function easeStandard(t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let u = t;
  for (let i = 0; i < 5; i++) {
    const inv = 1 - u;
    const x = 3 * inv * inv * u * 0.4 + 3 * inv * u * u * 0.2 + u * u * u;
    const dx = 3 * inv * inv * 0.4 + 6 * inv * u * (0.2 - 0.4) + 3 * u * u * (1 - 0.2);
    if (Math.abs(dx) < 1e-5) break;
    u = Math.max(0, Math.min(1, u - (x - t) / dx));
  }
  const inv = 1 - u;
  return 3 * inv * u * u + u * u * u;
}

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
    let frame = 0;
    let previous = 0;

    const state: PortraitState = { x: 0.5, y: 0.5, hover: 0 };
    let targetX = 0.5;
    let targetY = 0.5;
    let hovered = false;
    let pinned = false;
    let focused = false;
    let transitionFrom = 0;
    let transitionTo = 0;
    let transitionStart = 0;

    const isActive = () => hovered || pinned || focused;

    const startHoverTransition = () => {
      const next = isActive() ? 1 : 0;
      stage.dataset.active = next ? "true" : "false";
      if (next === transitionTo) return;
      transitionFrom = state.hover;
      transitionTo = next;
      transitionStart = performance.now();
      if (!next) {
        targetX = 0.5;
        targetY = 0.5;
      }
      requestDraw();
    };

    const requestDraw = () => {
      if (!frame && visible && renderer && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      frame = 0;
      if (!renderer || !visible || document.hidden) return;
      const dt = Math.min(100, Math.max(0.5, now - previous));
      previous = now;

      if (reduced.matches) {
        state.hover = transitionTo;
        state.x = targetX;
        state.y = targetY;
      } else {
        if (state.hover !== transitionTo) {
          const progress = Math.min(1, (now - transitionStart) / hoverDurationMs);
          state.hover = transitionFrom + (transitionTo - transitionFrom) * easeStandard(progress);
          if (progress >= 1) state.hover = transitionTo;
        }
        // Frame-rate-independent pointer damping matching bybang.co (0.84 per 16.67ms).
        const damp = 1 - Math.pow(0.84, dt / 16.67);
        state.x += (targetX - state.x) * damp;
        state.y += (targetY - state.y) * damp;
      }

      renderer.draw(state);

      const hoverMoving = state.hover !== transitionTo;
      const pointerMoving = Math.abs(targetX - state.x) + Math.abs(targetY - state.y) > 0.0008;
      if (!reduced.matches && (hoverMoving || pointerMoving)) {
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

    const readPointer = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      };
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const pos = readPointer(event);
      targetX = pos.x;
      targetY = pos.y;
      if (state.hover < 0.01) {
        state.x = pos.x;
        state.y = pos.y;
      }
      hovered = true;
      startHoverTransition();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const pos = readPointer(event);
      targetX = pos.x;
      targetY = pos.y;
      if (!hovered) {
        hovered = true;
        startHoverTransition();
      } else {
        requestDraw();
      }
    };

    const onLeave = () => {
      hovered = false;
      startHoverTransition();
    };

    const onTap = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      const pos = readPointer(event);
      pinned = !pinned;
      if (pinned) {
        targetX = pos.x;
        targetY = pos.y;
      }
      startHoverTransition();
    };

    const onFocus = () => {
      focused = true;
      targetX = 0.72;
      targetY = 0.36;
      startHoverTransition();
    };

    const onBlur = () => {
      focused = false;
      startHoverTransition();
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
        if (!visible && hovered) {
          hovered = false;
          startHoverTransition();
        }
        requestDraw();
      },
      { threshold: 0 },
    );

    stage.dataset.active = "false";
    preload.observe(stage);
    visibility.observe(stage);
    stage.addEventListener("pointerenter", onEnter, { signal });
    stage.addEventListener("pointermove", onMove, { signal });
    stage.addEventListener("pointerleave", onLeave, { signal });
    stage.addEventListener("pointercancel", onLeave, { signal });
    stage.addEventListener("pointerup", onTap, { signal });
    stage.addEventListener("focus", onFocus, { signal });
    stage.addEventListener("blur", onBlur, { signal });
    window.addEventListener("blur", onLeave, { signal });
    document.addEventListener("visibilitychange", requestDraw, { signal });
    reduced.addEventListener("change", requestDraw, { signal });

    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      preload.disconnect();
      visibility.disconnect();
      sizing?.disconnect();
      renderer?.destroy();
      canvas?.remove();
      delete stage.dataset.shader;
      delete stage.dataset.active;
    };
  }, [focusX, src]);

  return (
    <div ref={stageRef} className="partner-stage" tabIndex={0}>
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
