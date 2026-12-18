import type { Detail } from "./anchors";
import { step, upstairs } from "./step";

// Dimensions in metres. A room inspection uses the exact same mesh as the
// plans. Its four cut planes move in ahead of the lens so no labels are covered.
type Room = {
  footprint: [centerX: number, centerY: number, halfWidth: number, halfDepth: number];
  angle: number;
  pitch: number;
  height: number;
  detail: Detail;
};
const shop: Room["footprint"] = [10.78, 4.934, 12.177, 6.805];
export const rooms: Partial<Record<Detail, Room>> = {
  // The two ground-floor views orbit one continuous shop. Both keep the
  // cashier, merchandise, seats and fitting rooms in view.
  bar: { detail: "bar", footprint: shop, angle: 71, pitch: 37, height: 1.33 },
  store: { detail: "store", footprint: shop, angle: 116, pitch: 47, height: 1.33 },
  studio: { detail: "studio", footprint: [2.141, 1.579, 3.088, 3.105], angle: 61, pitch: 36, height: 5.589 },
  classroom: { detail: "classroom", footprint: [19.427, 1.579, 3.112, 3.105], angle: 116, pitch: 39, height: 5.66 },
  lounge: { detail: "lounge", footprint: [10.782, 3.951, 5.586, 5.48], angle: 76, pitch: 42, height: 5.632 },
};
export type CloseUp = { room: Room; index: number; amount: number };

export function inspectionLens(redraw: () => void) {
  let current: CloseUp | undefined;
  let target: CloseUp | undefined;
  let orbitFrom: Room | undefined;
  let at = 0;
  let start = 0;
  function select(index: number, detail?: Detail) {
    const room = detail && rooms[detail];
    target = room ? { index, room, amount: 0 } : undefined;
    // Switching between annotations within the same shop only moves the
    // lens. Upstairs, release the cut planes before entering another room.
    orbitFrom = room?.footprint === shop && current?.room.footprint === shop ? current.room : undefined;
    at = performance.now();
    start = current?.amount ?? 0;
    redraw();
  }
  return {
    select,
    read(progress: number) {
      const now = performance.now();
      if (current && !orbitFrom && current.index !== target?.index) {
        const t = step(now - at, 0, 164 + start * 111);
        current.amount = start * (1 - t);
        if (t === 1) {
          current = undefined;
          at = now;
          start = 0;
        }
      } else if (target) {
        const t = step(now - at, 0, 745);
        const room = target.room;
        if (t === 1) orbitFrom = undefined;
        current = {
          index: target.index,
          amount: start + (1 - start) * t,
          room: orbitFrom
            ? {
                ...room,
                angle: orbitFrom.angle + (room.angle - orbitFrom.angle) * t,
                pitch: orbitFrom.pitch + (room.pitch - orbitFrom.pitch) * t,
              }
            : room,
        };
      }
      if (!current && !target) return;
      if (orbitFrom || !current || current.index !== target?.index || current.amount < 1) redraw();
      if (!current) return;
      // A fast swipe can skip a whole storey in a frame.
      const delta = Math.abs(progress - (current.room.footprint === shop ? 1 : upstairs));
      const retention = Math.min(1, Math.max(0, 1.36 - delta * 17));
      return { ...current, amount: retention * current.amount };
    },
  };
}
