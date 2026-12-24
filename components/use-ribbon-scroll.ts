"use client";

import { useEffect, useRef, type RefObject } from "react";
import covers from "@/lib/data/project-covers.json";

export default function useRibbonScroll(root: RefObject<HTMLDivElement | null>) {
  // Next hides the home page while a project is open. Retain the fractional
  // card index so the same image stays in view even after a viewport resize.
  const savedCenter = useRef(0);

  useEffect(() => {
    const ribbon = root.current;
    const viewport = ribbon?.querySelector<HTMLDivElement>(".project-ribbon-viewport");
    const group = ribbon?.querySelector<HTMLDivElement>(".project-ribbon-group");
    const card = ribbon?.querySelector<HTMLElement>(".project-ribbon-card");
    if (!ribbon || !viewport || !group || !card) return;
    const links = viewport.querySelectorAll<HTMLAnchorElement>(".project-ribbon-card");
    const announcement = viewport.querySelector<HTMLElement>("[data-ribbon-announcement]");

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
    let current: HTMLAnchorElement | undefined;
    let pointer: number | null = null;
    let pointerX = 0;
    let dragging = false;
    let pointerTime = 0;
    let pointerVelocity = 0;
    let touching = false;
    let resumeTimer = 0;
    let size = { width: 0, cardWidth: 0, step: 0 };

    // Keep the infinite ribbon at one tab stop, including its two visual copies.
    const markCurrent = () => {
      const middle = target + (size.width - size.cardWidth) / 2;
      const next = keyboardFocused ? links[Math.round(middle / size.step)] : undefined;
      if (current === next) return;
      current?.removeAttribute("data-current");
      current = next;
      current?.setAttribute("data-current", "");
      if (announcement) announcement.textContent = current?.getAttribute("aria-label") ?? "";
    };

    const place = (next: number) => {
      position = next;
      viewport.scrollLeft = next;
      written = viewport.scrollLeft;
    };

    const requestFrame = () => {
      if (!disposed && visible && !document.hidden && !frame && !touching && !resumeTimer) {
        frame = requestAnimationFrame(update);
      }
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
      if (keyboardFocused) markCurrent();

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
      if (!measuredCycle || !viewport.clientWidth) return;
      const center = initialized ? (viewport.scrollLeft - cycle + (size.width - size.cardWidth) / 2) / size.step : savedCenter.current;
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
      inertia = dragging && !cancelled && !motion.matches && performance.now() - pointerTime < 100 ? pointerVelocity : 0;
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      requestFrame();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      dragging = false;
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      pointer = event.pointerId;
      pointerX = event.clientX;
      pointerTime = performance.now();
      pointerVelocity = 0;
      inertia = 0;
      autoSpeed = 0;
      keyboardFocused = false;
      markCurrent();
      target = viewport.scrollLeft;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointer !== event.pointerId) return;
      if (!(event.buttons & 1)) return release(true);
      const time = performance.now();
      const delta = pointerX - event.clientX;
      // Capturing on press would send ordinary link clicks to the viewport.
      if (!dragging) {
        if (Math.abs(delta) < 5) return;
        dragging = true;
        ribbon.dataset.dragging = "true";
        viewport.setPointerCapture(event.pointerId);
      }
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
    const onClick = (event: MouseEvent) => {
      if (dragging && event.detail > 0) event.preventDefault();
    };
    const onPointerEnter = () => {
      hovered = true;
      autoSpeed = 0;
      inertia = 0;
      target = viewport.scrollLeft;
      requestFrame();
    };
    const onPointerLeave = () => {
      if (!dragging) release(true);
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
      markCurrent();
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

    // Writing scrollLeft during a native swipe stops momentum scrolling.
    const onTouchStart = () => {
      touching = true;
      window.clearTimeout(resumeTimer);
      cancelAnimationFrame(frame);
      resumeTimer = frame = previousTime = autoSpeed = inertia = 0;
    };
    const resumeAfterSwipe = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        resumeTimer = 0;
        position = target = viewport.scrollLeft;
        requestFrame();
      }, 320);
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (event.touches.length) return;
      touching = false;
      resumeAfterSwipe();
    };
    const onScroll = () => {
      if (viewport.scrollLeft === written) return;
      position = viewport.scrollLeft;
      target = position;
      inertia = 0;
      if (resumeTimer) resumeAfterSwipe();
      else requestFrame();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== viewport) return;
      if (event.key === "Enter") {
        event.preventDefault();
        if (event.repeat) return;
        keyboardFocused = true;
        markCurrent();
        current?.click();
        return;
      }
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
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("pointerenter", onPointerEnter);
    viewport.addEventListener("pointerleave", onPointerLeave);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerCancel);
    viewport.addEventListener("lostpointercapture", onPointerCancel);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive: true });
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("keydown", onKeyDown);
    viewport.addEventListener("focus", onFocus);
    viewport.addEventListener("blur", onBlur);
    window.addEventListener("blur", onPointerCancel);
    document.addEventListener("visibilitychange", syncVisibility);
    motion.addEventListener("change", requestFrame);

    return () => {
      if (initialized) savedCenter.current = (position - cycle + (size.width - size.cardWidth) / 2) / size.step;
      disposed = true;
      release(true);
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizeObserver.disconnect();
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("pointerenter", onPointerEnter);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerCancel);
      viewport.removeEventListener("lostpointercapture", onPointerCancel);
      viewport.removeEventListener("wheel", onWheel);
      window.clearTimeout(resumeTimer);
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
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
