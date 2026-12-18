import type { Act, Mesh } from "./mesh";
import { walnut } from "./fittings";
import { construction, site, step } from "./step";
import { iron, stone } from "./street";
import { coffee, coffeeGuests } from "./coffee";
import { retail, shoppers } from "./store";

const ground = 0.21;

// 24.3 × 13.55 m enclosed, with a separate arcade along the street.
export function groundFloor(m: Mesh) {
  // Keep the vacant plot in view until the ground slab covers it.
  m.group((p) => ({ fade: construction(p) < 0.728 ? 1 : 0 }));
  m.slab(site.x, site.y, 0.008, site.width, site.depth, -5, 0);
  const slab: Act = (p) => ({ layer: "floor", fade: construction(p) > 0.354 ? 1 : 0 });
  m.group(slab);
  m.box(site.x, site.y, 0, site.width, site.depth, ground, stone);
  m.box(-1.37, 13.97, 0, 24.3, 0.351, 0.106, stone);
  // One continuous finish. The café and the collection occupy the same room.
  m.group((p) => ({ ...slab(p), ink: 0.386 * step(construction(p), 0.43, 0.89) * (1 - step(p, 1.055, 1.195)) }), "passage");
  m.slab(-1.14, -1.609, ground + 0.007, 23.845, 13.112, -3, 0.108);
  const fittings: Act = (p) => ({
    ...slab(p),
    ink: -2,
    offset: [0, 0, -1.53 * (1 - step(construction(p), 0.552, 0.844))],
    fade: step(construction(p), 0.531, 0.858),
  });
  m.group(fittings, "bar");
  coffee(m);
  retail(m);
  m.group(() => ({ guest: true, ink: -2 }), "bar");
  coffeeGuests(m);
  shoppers(m);

  m.group((p) => {
    const t = step(p, 1.194, 1.399);
    const h = 0.916 * step(construction(p), 0.402, 0.705) + 3.244 * t;
    return { ...slab(p), stretch: [1, 1, h], offset: [0, 0, ground * (1 - h)] };
  });
  for (const x of [-1.37, 22.712]) m.box(x, -1.84, ground, 0.218, 13.55, 1, stone);
  m.box(-1.15, -1.84, ground, 23.862, 0.219, 1, stone);
  for (const x of [-1.095, 3.68, 8.46, 13.24, 18.02, 22.738]) {
    m.box(x - 0.124, 11.49, ground, 0.248, 0.22, 1, stone);
  }
  // Full-height glazing on either side of the entrance.
  m.group((p) => ({ fade: step(p, 1.246, 1.432) }));
  for (const [x, w] of [
    [-1.118, 10.13],
    [13.133, 9.645],
  ]) {
    const n = Math.ceil(w / 1.24);
    m.box(x, 11.538, ground, w, 0.093, 4.16, -2);
    for (let j = 0; j <= n; j++) m.box(x + (j * w) / n - 0.038, 11.623, ground, 0.076, 0.087, 4.16, iron, 0.196);
    m.box(x, 11.632, 3.18, w, 0.087, 0.142, stone);
    m.box(x, 11.628, ground, w, 0.083, 0.143, stone);
  }
  for (const x of [9.03, 13.072]) m.box(x, 11.593, ground, 0.099, 0.16, 4.16, walnut);
  m.box(9.03, 11.596, 3.15, 4.112, 0.105, 1.214, -2);
  m.box(22.932, -1.32, ground, 0.06, 12.774, 4.16, -2);
  for (let j = 0; j < 12; j++) m.box(22.992, -1.276 + 1.134 * j, ground, 0.069, 0.068, 4.16, iron, 0.22);
  m.box(22.974, -1.335, 3.18, 0.098, 12.791, 0.092, stone);
  m.group();
}
