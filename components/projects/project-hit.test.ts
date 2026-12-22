import assert from "node:assert/strict";
import { test } from "node:test";
import { projectAt } from "./project-hit";

function photo(project: number, x: number, y: number, kind: "cover" | "detail" = "detail", dotRadius = 0) {
  return { tile: { project, kind }, x, y, width: kind === "cover" ? 32 : 16, dotRadius };
}
const mouse = (x: number, y: number) => ({ x, y, touch: false });

test("a project can be hovered directly in a gap between its cover and thumbnails", () => {
  const photos = [photo(0, 30, 30, "cover"), photo(0, 90, 70), photo(0, 25, 95, "detail", 2)];
  assert.equal(projectAt(photos, mouse(65, 45)), 0);
  assert.equal(projectAt(photos, mouse(50, 95)), 0);
  assert.equal(projectAt(photos, mouse(50, 98), 0), null);
  assert.equal(projectAt(photos, mouse(99, 50)), null);
  assert.equal(projectAt(photos, null, 0), null);
});

test("visible images win over shared gaps, with the last painted image on top", () => {
  const photos = [photo(0, 40, 45, "cover"), photo(0, 90, 45), photo(1, 50, 45)];
  assert.equal(projectAt(photos, mouse(45, 45), 0), 1);
  assert.equal(projectAt(photos, mouse(40, 45), 1), 0);
  assert.equal(projectAt(photos, mouse(58, 51), 0), 1);
  assert.equal(projectAt(photos, mouse(58, 52), 1), 0);
});

test("a shared gap keeps the hovered group until the pointer leaves or meets a photograph", () => {
  const photos = [photo(0, 10, 20), photo(0, 90, 20), photo(1, 40, 20), photo(1, 120, 20)];
  const gap = mouse(55, 20);
  assert.equal(projectAt(photos, gap), 1);
  assert.equal(projectAt(photos, gap, 0), 0);
  assert.equal(projectAt(photos, { ...gap, touch: true }, 0), 1);
  assert.equal(projectAt(photos, mouse(65, 20)), 1);
  assert.equal(projectAt(photos, mouse(75, 20), 1), 1);
  assert.equal(projectAt(photos, mouse(90, 20), 1), 0);
  assert.equal(projectAt(photos, mouse(100, 20), 0), 1);
});

test("the box follows the current projection and never bridges different projects", () => {
  const point = mouse(50, 30);
  assert.equal(projectAt([photo(3, 20, 30), photo(3, 80, 30)], point), 3);
  assert.equal(projectAt([photo(3, 20, 30), photo(4, 80, 30)], point, 3), null);
  assert.equal(projectAt([photo(3, 75, 30), photo(3, 135, 30)], point, 3), null);
  assert.equal(projectAt([], point, 3), null);
});

test("thumbnail dots keep their painted size and small covers stay easy to tap", () => {
  const photos = [photo(0, 50, 50, "cover", 2), photo(1, 80, 50, "detail", 2)];
  assert.equal(projectAt(photos, mouse(60, 50)), 0);
  assert.equal(projectAt(photos, mouse(61, 50)), null);
  assert.equal(projectAt(photos, { x: 72, y: 50, touch: true }), 0);
  assert.equal(projectAt(photos, { x: 73, y: 50, touch: true }), null);
  assert.equal(projectAt(photos, mouse(77, 50)), null);
  assert.equal(projectAt(photos, mouse(79, 50)), 1);
});
