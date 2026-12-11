"use client";

import { useEffect, type RefObject } from "react";
import covers from "@/lib/data/project-covers.json";

export default function useRibbonScroll(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const ribbon = root.current;
    const viewport = ribbon?.querySelector<HTMLDivElement>(".project-ribbon-viewport");
    const group = ribbon?.querySelector<HTMLDivElement>(".project-ribbon-group");
    const card = ribbon?.querySelector<HTMLElement>(".project-ribbon-card");
    if (!ribbon || !viewport || !group || !card) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let disposed = false;
    let initialized = false;
    let cycle = 0;
    let target = 0;
    let position = 0;
    let written = 0;
    let previousTime = 0;
    let inertia = 0;
    let autoSpeed = 0;
    let hovered = viewport.matches(":hover");
    let keyboardFocused = false;
    let pointer: number | null = null;
    let pointerX = 0;
    let pointerTime = 0;
    let pointerVelocity = 0;
    let size = { width: 0, cardWidth: 0, step: 0 };

    const place = (next: number) => {
      position = next;
      viewport.scrollLeft = next;
      written = viewport.scrollLeft;
    };

    const requestFrame = () => {
      if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(update);
    };

    function update(time: number) {
      frame = 0;
      const elapsed = Math.min(32, previousTime ? time - previousTime : 16.67);
      previousTime = time;
      const autoplay = !hovered && !keyboardFocused && !motion.matches && pointer === null;
      autoSpeed = autoplay ? autoSpeed + (28 - autoSpeed) * (1 - Math.exp(-elapsed / 450)) : 0;

      if (pointer === null) {
        if (Math.abs(inertia) > 5) {
          const decay = Math.exp(-elapsed / 110);
          target += inertia * .11 * (1 - decay);
          inertia *= decay;
        } else {
          inertia = 0;
        }
        target += autoSpeed * elapsed / 1000;
        const follow = motion.matches ? 1 : 1 - Math.exp(-elapsed / 40);
        const next = position + (target - position) * follow;
        place(Math.abs(target - next) < .1 ? target : next);
      }

      const shift = position < cycle * .5 ? cycle : position > cycle * 2.5 ? -cycle : 0;
      if (shift) {
        target += shift;
        place(position + shift);
      }

      if (autoplay || Math.abs(target - position) > .1 || Math.abs(inertia) > 5) {
        requestFrame();
      } else {
        previousTime = 0;
      }
    }

    const resize = () => {
      const measuredCycle = group.getBoundingClientRect().width;
      const measuredCard = card.getBoundingClientRect();
      if (initialized && measuredCycle === cycle && viewport.clientWidth === size.width && measuredCard.width === size.cardWidth) return;
      const center = initialized ? (viewport.scrollLeft - cycle + (size.width - size.cardWidth) / 2) / size.step : 0;
      cycle = measuredCycle;
      size = {
        width: viewport.clientWidth,
        cardWidth: measuredCard.width,
        step: cycle / covers.length,
      };
      target = cycle + ((center % covers.length + covers.length) % covers.length) * size.step - (size.width - size.cardWidth) / 2;
      place(target);
      inertia = 0;
      autoSpeed = 0;
      previousTime = 0;
      initialized = true;
      requestFrame();
    };

    const release = (cancelled: boolean) => {
      if (pointer === null) return;
      const id = pointer;
      pointer = null;
      delete ribbon.dataset.dragging;
      inertia = !cancelled && !motion.matches && performance.now() - pointerTime < 100 ? pointerVelocity : 0;
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      requestFrame();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      pointer = event.pointerId;
      pointerX = event.clientX;
      pointerTime = performance.now();
      pointerVelocity = 0;
      inertia = 0;
      autoSpeed = 0;
      keyboardFocused = false;
      target = viewport.scrollLeft;
      ribbon.dataset.dragging = "true";
      viewport.setPointerCapture(pointer);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointer !== event.pointerId) return;
      const time = performance.now();
      const delta = pointerX - event.clientX;
      const speed = Math.max(-1800, Math.min(1800, delta * 1000 / Math.max(1, time - pointerTime)));
      pointerVelocity = pointerVelocity * .3 + speed * .7;
      pointerX = event.clientX;
      pointerTime = time;
      place(viewport.scrollLeft + delta);
      target = viewport.scrollLeft;
      requestFrame();
    };

    const onPointerUp = () => release(false);
    const onPointerCancel = () => release(true);
    const onPointerEnter = () => {
      hovered = true;
      autoSpeed = 0;
      inertia = 0;
      target = viewport.scrollLeft;
      requestFrame();
    };
    const onPointerLeave = () => {
      hovered = false;
      requestFrame();
    };
    const onFocus = () => {
      keyboardFocused = viewport.matches(":focus-visible");
      if (keyboardFocused) {
        autoSpeed = 0;
        inertia = 0;
        target = viewport.scrollLeft;
      }
      requestFrame();
    };
    const onBlur = () => {
      keyboardFocused = false;
      requestFrame();
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const shifted = event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX);
      const delta = shifted ? event.deltaY : event.deltaX;
      if (!delta || (!shifted && Math.abs(event.deltaX) < Math.abs(event.deltaY))) {
        inertia = 0;
        target = viewport.scrollLeft;
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (pointer !== null) return;
      inertia = 0;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
      if ((target - viewport.scrollLeft) * delta < 0) target = viewport.scrollLeft;
      target += Math.max(-size.width * 2, Math.min(size.width * 2, delta * unit));
      requestFrame();
    };

    const onScroll = () => {
      if (viewport.scrollLeft === written) return;
      position = viewport.scrollLeft;
      target = position;
      inertia = 0;
      requestFrame();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      inertia = 0;
      keyboardFocused = true;
      target += (event.key === "ArrowRight" ? 1 : -1) * size.step;
      requestFrame();
    };

    const syncVisibility = () => {
      if (!visible || document.hidden) {
        release(true);
        cancelAnimationFrame(frame);
        frame = 0;
        inertia = 0;
        autoSpeed = 0;
        previousTime = 0;
        target = viewport.scrollLeft;
      } else {
        requestFrame();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    });
    const sizeObserver = new ResizeObserver(resize);
    resize();
    observer.observe(ribbon);
    sizeObserver.observe(viewport);
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointerenter", onPointerEnter);
    viewport.addEventListener("pointerleave", onPointerLeave);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerCancel);
    viewport.addEventListener("lostpointercapture", onPointerCancel);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("keydown", onKeyDown);
    viewport.addEventListener("focus", onFocus);
    viewport.addEventListener("blur", onBlur);
    window.addEventListener("blur", onPointerCancel);
    document.addEventListener("visibilitychange", syncVisibility);
    motion.addEventListener("change", requestFrame);

    return () => {
      disposed = true;
      release(true);
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizeObserver.disconnect();
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointerenter", onPointerEnter);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerCancel);
      viewport.removeEventListener("lostpointercapture", onPointerCancel);
      viewport.removeEventListener("wheel", onWheel);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("keydown", onKeyDown);
      viewport.removeEventListener("focus", onFocus);
      viewport.removeEventListener("blur", onBlur);
      window.removeEventListener("blur", onPointerCancel);
      document.removeEventListener("visibilitychange", syncVisibility);
      motion.removeEventListener("change", requestFrame);
    };
  }, [root]);
}
