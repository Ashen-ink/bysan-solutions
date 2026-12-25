import type { CloseUp } from "./rooms";
import type { V } from "./mesh";
import { site, step, upstairs } from "./step";

export type Frame = { x: number; y: number; w: number; h: number; closeUp?: CloseUp };

export const fullFrame = { x: 0.5, y: 0.5, w: 1, h: 1 };

// The 52 m plan turns into a 62 m street diagonal. Ease out during the lift
// so both crossings stay in view when the drawing sits above the text.
export function stackedFrame(progress: number) {
  return { ...fullFrame, w: 1 - 0.2 * step(progress, 1, upstairs) };
}

// Angles follow the same eased intervals as the floor and roof geometry.
// They travel in one direction. The lens reaches its final scale on floor one.
const range = (p: number, start: number, end: number) => Math.max(0, Math.min(1, (p - start) / (end - start)));

export function cameraAt(progress: number, width: number, height: number, frame: Frame) {
  const lift = range(progress, 1, upstairs);
  const section = range(progress, upstairs, 1.54);
  const street = range(progress, 2, 3);
  const room = frame.closeUp?.room;
  const zoom = frame.closeUp?.amount ?? 0;
  const move = (a: number, b: number) => a + (b - a) * zoom;
  const deg = Math.PI / 180;
  const az = (90 - 10 * lift - 20 * section - 5 * street) * deg;
  const elevation = (90 - 20 * lift - 40 * section - 3 * street) * deg;
  const azimuth = room ? move(az, room.angle * deg) : az;
  const pitch = room ? move(elevation, room.pitch * deg) : elevation;
  const sx = Math.sin(azimuth),
    sy = Math.cos(azimuth);
  const sp = Math.sin(pitch),
    cp = Math.cos(pitch);
  // One logarithmic push from the city to the plot. Every later stage shares
  // the same orthographic scale, ground anchor and projection centre.
  const plot = Math.min(frame.w * width / 52, frame.h * height / 44);
  const district = Math.max(frame.w * width / 310, frame.h * height / 267, Math.min(frame.w * width / 96, frame.h * height / 78));
  const arrival = range(progress, 0, site.reading);
  let scale = arrival === 1 ? plot : district * (plot / district) ** arrival;
  let x0 = 11.5, y0 = 8.8, z0 = 5.85;
  let crop: [number, number, number, number] | undefined;
  if (room && zoom > 0) {
    const [cx, cy, w, h] = room.footprint;
    // Measure the changing four-sided section on every frame, including
    // while the camera turns across north. Its diagonal can exceed both poses.
    const halfWidth = move(16.36, w);
    const halfDepth = move(13.95, h);
    x0 = move(x0, cx);
    y0 = move(y0, cy);
    z0 = move(z0, room.height);
    crop = [x0, y0, halfWidth, halfDepth];
    // Soften the change of sign at a straight-on view. A sharp absolute
    // value would cause a one-frame push in the middle of an orbit.
    const side = Math.hypot(sy, 0.096);
    const roomWidth = 2 * (halfWidth * sx + halfDepth * side) + 0.534;
    const roomHeight = 2 * (halfDepth * sx + halfWidth * side) * sp + 2.42 * cp + 0.905;
    const roomScale = Math.min((frame.w * width) / roomWidth, (frame.h * height) / roomHeight);
    scale += (roomScale - scale) * step(zoom, 0, 0.166);
  }
  function project([x, y, z]: V) {
    const u = x - x0,
      v = y - y0;
    return {
      x: frame.x * width + scale * (u * sx - v * sy),
      y: frame.y * height - scale * ((z - z0) * cp - (u * sy + v * sx) * sp),
    };
  }
  return { frame, scale, sx, sy, sp, cp, x0, y0, z0, crop, project };
}
export type Camera = ReturnType<typeof cameraAt>;
