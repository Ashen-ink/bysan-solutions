import type { Splide } from "@splidejs/splide";

export function bindNewsTrackpad(splide: Splide) {
  const { Elements, Move, Controller } = splide.Components;
  const interrupts = "move.trackpad drag.trackpad resize.trackpad";
  let snapTimer: number | undefined;

  function cancelSnap() {
    window.clearTimeout(snapTimer);
    snapTimer = undefined;
  }

  function wheel(event: WheelEvent) {
    if (event.ctrlKey || !event.deltaX || Math.abs(event.deltaX) < Math.abs(event.deltaY)) return;
    event.preventDefault();
    if (snapTimer === undefined) Move.cancel();
    const left = Math.max(Move.getLimit(true), Move.getPosition() - event.deltaX);
    Move.translate(Math.min(0, left));
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => Controller.go(Controller.toDest(Move.getPosition()), true), 100);
  }

  splide.on(interrupts, cancelSnap);
  Elements.track.addEventListener("wheel", wheel, { passive: false });
  return () => {
    cancelSnap();
    splide.off(interrupts);
    Elements.track.removeEventListener("wheel", wheel);
  };
}
