import { deckLift, separation, roofLift } from "./step";
import type { V } from "./mesh";

// Same order as the editorial notes. The origin lies on the labelled part.
// The range in metres controls how far the printed colour has to travel.
const landmarks = [
  ["store", [4.353, 7.126, 1.324], 22.57],
  ["bar", [10.19, 2.416, 1.902], 12.666],
  ["passage", [11.407, 9.926, 0.242], 16.77],
  ["studio", [2.277, 2.246, 5.529], 6.51],
  ["classroom", [19.363, 1.986, 5.549], 7.9],
  ["lounge", [11.579, 5.796, 5.227], 17.6],
  ["arcade", [6.07, 13.86, 4.22], 16.9],
  ["roof", [18.946, 5.62, 9.724], 20.1],
  ["stair", [24.43, 11.19, 2.43], 7.6],
  ["awnings", [6.113, 14.68, 2.844], 16.3],
  ["terrace", [16.06, 11.83, 6.56], 15.7],
  ["square", [21.05, 15.6, 1.14], 21.7],
] as const;
export type Detail = (typeof landmarks)[number][0] | "shopfront" | "windows" | "pedestrians";

export function anchor(index: number, progress: number) {
  const [detail, [x, y, z], range] = landmarks[index];
  const lift =
    detail === "roof"
      ? roofLift * separation(progress, 0.73, 1)
      : detail === "studio" || detail === "classroom" || detail === "lounge"
        ? deckLift(progress)
        : 0;
  const point: V = [x, y, z + lift];
  return { detail, point, range };
}

export type Accent = ReturnType<typeof anchor> & { amount: number };
