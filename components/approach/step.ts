export function step(p: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// The plan is printed on this plot. Let the lens reach the site before
// laying the slab, independently of traffic and the surrounding streets.
export const site = { x: -1.37, y: -1.84, width: 24.3, depth: 15.81, reading: 0.8 };

export function construction(p: number) {
  return p >= 1 ? p : Math.max(0, (p - 0.72) / 0.28);
}

// One cut in world coordinates for the floor, its shadow and the lettering.
export function floorEdge(p: number) {
  return 14.371 - 17.681 * step(construction(p), 0.354, 0.721);
}

export function upperEdge(p: number) {
  return 30 - 38 * step(p, 1.015, 1.165);
}

export function separation(p: number, from: number, to: number) {
  return step(p, 1.195, 1.462) * (1 - step(p, 1.49 + from * 0.198, 1.71 + to * 0.276));
}

// Shared dimensions for the exploded upper floor and folded roof.
export const upstairs = 1.18;
export const roofLift = 9.68;
export function deckLift(p: number) {
  return 5.12 * separation(p, 0.31, 0.62);
}
