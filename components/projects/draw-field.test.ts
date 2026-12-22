import assert from "node:assert/strict";
import { test } from "node:test";
import { portfolio } from "../../lib/portfolio";
import { drawField, type Frame } from "./draw-field";
import type { FieldImages } from "./field-images";
import { homeCamera, makeView, orbitLayout } from "./orbit-layout";

const layout = orbitLayout(portfolio);

function render(overrides: Partial<Frame>) {
  const frame: Frame = {
    width: 640, height: 720, narrow: false, camera: homeCamera(1280),
    time: 0, breath: 1, opacity: 1, entering: false, focus: null,
    preview: null, pointer: null, previous: null, pan: { x: 0, y: 0 },
    ...overrides,
  };
  const covers: { project: number; x: number; y: number; width: number }[] = [];
  const details: number[] = [];
  const ctx = {
    globalAlpha: 1,
    beginPath() {}, fill() {}, arc() {}, clearRect() {},
    stroke() { assert.fail("unexpected guide or connection"); },
    strokeRect() { assert.fail("unexpected photo outline"); },
    fillText() { assert.fail("unexpected label on canvas"); },
  };
  const images: FieldImages = {
    loaded: true,
    dispose() {},
    paint(context, tile, x, y, width) {
      if (tile.kind === "cover" && context.globalAlpha === 1) {
        covers.push({ project: tile.project, x, y, width });
      }
      if (tile.kind === "detail" && context.globalAlpha === 1) details.push(tile.cell);
      return true;
    },
  };
  const result = drawField(ctx as unknown as CanvasRenderingContext2D, images, layout, frame);
  return { covers, details, active: result.active };
}

test("list hover reveals each whole group without a separate enlargement, outline or links", () => {
  for (const [width, height, narrow] of [[640, 720, false], [390, 380, true]] as const) {
    const camera = homeCamera(narrow ? 390 : 1280);
    const view = makeView(camera, width, height, narrow);
    for (const { project, position } of layout.covers) {
      const point = view.project(...position)!;
      const pan = { x: width / 2 - point.x, y: height / 2 - point.y };
      const scene = render({ width, height, narrow, camera, pan, preview: project, previous: 0 });
      assert.equal(scene.active, project);
      const { start, count } = portfolio[project].gallery;
      assert.deepEqual(scene.details.sort((a, b) => a - b), Array.from({ length: count }, (_, i) => start + i));
      assert.equal(scene.covers.length, 1);
      const [cover] = scene.covers;
      assert.equal(cover.project, project);
      assert.equal(cover.width, point.f * 0.085);
      assert.ok(Math.abs(cover.x - width / 2) < 1e-6 && Math.abs(cover.y - height / 2) < 1e-6);
    }
  }
});

test("canvas hover highlights a series through opacity alone, without rings, lines or outlines", () => {
  const width = 1440, height = 900;
  const view = makeView(homeCamera(width), width, height);
  for (const [slug, count] of [["lu1885-luli-shanghai", 0], ["beyond-xiangde-li-shanghai", 2]] as const) {
    const index = portfolio.findIndex(p => p.slug === slug);
    const { x, y } = view.project(...layout.covers[index].position)!;
    const scene = render({ width, height, pointer: { x, y, touch: false } });
    assert.equal(scene.active, index);
    assert.equal(scene.covers.length, count + 1);
    const focused = render({ width, height, focus: index });
    assert.deepEqual(focused.covers.map(c => c.project), [index]);
  }
  const idle = render({ width, height, previous: 0 });
  assert.equal(idle.active, null);
  assert.equal(idle.covers.length, portfolio.length);
});
