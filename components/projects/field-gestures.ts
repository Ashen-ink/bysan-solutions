import { dragRotation, pinchDistance, wheelDistance, type Camera } from "./orbit-layout";

type Contact = { x: number; y: number };
type WheelInput = Pick<WheelEvent, "deltaX" | "deltaY" | "deltaMode" | "ctrlKey" | "timeStamp"> & { wheelDeltaY?: number };

export function pairGeometry(a: Contact, b: Contact) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    gap: Math.hypot(b.x - a.x, b.y - a.y),
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}

type Pair = ReturnType<typeof pairGeometry>;

// Translation rotates the view, twisting rolls it, and only a change in
// separation changes the lens distance. Filter small touch-sensor variations.
export function transformPair(start: Camera, initial: Pair, current: Pair): Camera {
  const dx = current.x - initial.x, dy = current.y - initial.y;
  const turn = current.angle - initial.angle;
  const delta = Math.atan2(Math.sin(turn), Math.cos(turn));
  const scaleChanged = Math.abs(initial.gap - current.gap) > Math.max(2, initial.gap * 0.015);
  return {
    ...dragRotation(start, dx, dy),
    roll: start.roll + (Math.abs(delta) < 0.018 ? 0 : delta),
    distance: scaleChanged ? pinchDistance(start.distance, initial.gap, current.gap) : start.distance,
  };
}

// WheelEvent has no device type. A continuous two-finger scroll often starts
// with tiny deltas. Keep its momentum in rotation mode even on large packets.
export function createWheelHandler() {
  let lastPan = -Infinity;
  return (target: Camera, event: WheelInput) => {
    const { deltaMode, deltaX, deltaY, timeStamp } = event;
    if (event.ctrlKey) {
      const scale = Math.exp(-deltaY / 100);
      target.distance = pinchDistance(target.distance, 100, 100 * scale);
      return;
    }
    const magnitude = Math.abs(deltaY);
    const legacy = Math.abs(event.wheelDeltaY ?? 0);
    const notched = deltaMode !== 0 || (deltaX === 0 && (
      (magnitude >= 50 && magnitude % 10 === 0) ||
      (legacy >= 120 && legacy % 120 === 0 && magnitude >= 32)
    ));
    if (!notched || (deltaMode === 0 && timeStamp - lastPan < 180)) {
      lastPan = timeStamp;
      // Scroll deltas are opposite to finger displacement on a natural trackpad.
      Object.assign(target, dragRotation(target, -deltaX, -deltaY));
    } else {
      const units = deltaMode === 1 ? 40 : deltaMode === 2 ? 360 : 1;
      target.distance = wheelDistance(target.distance, deltaY * units);
    }
  };
}
