import type { Splide } from "@splidejs/splide";
import { gsap } from "gsap";

export function bindNewsTrackpad(splide: Splide) {
  const { Elements, Move, Controller } = splide.Components;
  const interrupts = "move.trackpad drag.trackpad resize.trackpad";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const position = { x: 0 };
  const glide = gsap.quickTo(position, "x", {
    duration: .24,
    ease: "power3.out",
    onUpdate: () => Move.translate(position.x),
  });
  let target = 0;
  let snapTimer: number | undefined;

  function cancelSnap() {
    glide.tween.pause();
    window.clearTimeout(snapTimer);
    snapTimer = undefined;
  }

  function wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey) return;
    const vertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
    if (vertical && !event.shiftKey) return;
    const delta = vertical ? event.deltaY : event.deltaX;
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();

    if (snapTimer === undefined) {
      Move.cancel();
      position.x = target = Move.getPosition();
    }
    // Accumulate the gesture independently of the eased position. Reversing
    // direction should respond immediately, even during a fast swipe.
    if ((target - position.x) * delta > 0) target = position.x;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? Elements.track.clientWidth : 1;
    target = Math.max(Move.getLimit(true), Math.min(0, target - delta * unit));
    if (reduced.matches) {
      glide.tween.pause();
      position.x = target;
      Move.translate(target);
    } else {
      glide(target, position.x);
    }
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => Controller.go(Controller.toDest(target), true), 160);
  }

  splide.on(interrupts, cancelSnap);
  Elements.track.addEventListener("wheel", wheel, { passive: false });
  return () => {
    cancelSnap();
    glide.tween.kill();
    splide.off(interrupts);
    Elements.track.removeEventListener("wheel", wheel);
  };
}
