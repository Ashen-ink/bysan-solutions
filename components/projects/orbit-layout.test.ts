import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { getPortfolio } from "../../lib/portfolio";
import { createWheelHandler, pairGeometry, transformPair } from "./field-gestures";
import field from "../../lib/data/project-field.json";
import {
  advanceCamera, dragRotation, entryCamera, focusCamera, homeCamera,
  makeView, orbitLayout, pinchDistance, wheelDistance,
} from "./orbit-layout";

const portfolio = getPortfolio();

function near(actual: number, expected: number, epsilon = 1e-6) {
  assert.ok(Math.abs(actual - expected) < epsilon, actual + " ≠ " + expected);
}

test("all projects own a cover and all cells in the local sheets are accounted for", () => {
  assert.equal(new Set(portfolio.map(project => project.slug)).size, portfolio.length);
  assert.equal(portfolio.length, field.heroColors.length);
  for (const p of portfolio) {
    assert.ok(existsSync("public" + p.image), p.image);
    assert.ok(p.topics.length > 0);
  }
  for (const name of ["covers", "details"]) {
    assert.ok(existsSync("public/images/project-field/" + name + ".webp"));
  }
  for (const project of portfolio) {
    if (project.gallery.count) assert.ok(existsSync("public/images/project-field/zoom/" + project.slug + ".webp"));
  }
  const { details: tiles } = orbitLayout(portfolio);
  assert.equal(tiles.length, field.detailColors.length);
  assert.equal(new Set(tiles.map(t => t.cell)).size, tiles.length);
  for (const tile of tiles) {
    const { start, count } = portfolio[tile.project].gallery;
    assert.ok(tile.cell >= start && tile.cell < start + count);
    assert.match(field.detailColors[tile.cell], /^[0-9a-f]{6}$/);
  }
});

test("dates, cities and topics do not affect the spatial layout", () => {
  const layout = orbitLayout(portfolio);
  const relabelled = portfolio.map(p => ({ ...p, period: "2030", city: "上海", topics: ["生活方式"] }));
  assert.deepEqual(layout, orbitLayout(relabelled));
  assert.equal(layout.covers.length, portfolio.length);
  const view = makeView(homeCamera(1440), 1440, 900);
  for (const { project, position, cell } of layout.covers) {
    const item = portfolio[project];
    assert.equal(cell, item.gallery.cover);
    const p = view.project(...position);
    assert.ok(p && p.x > 0 && p.x < 1440 && p.y > 0 && p.y < 900);
  }
});

test("a wheel burst changes the target immediately and the camera follows with damping", () => {
  const camera = homeCamera(1440);
  const target = { ...camera, distance: wheelDistance(camera.distance, -120) };
  const velocity = { distance: 0, yaw: 0, pitch: 0, roll: 0 };
  near(target.distance, 1.984);
  advanceCamera(camera, target, velocity);
  near(camera.distance, 2.196544);
  for (let i = 1; i < 31; i++) advanceCamera(camera, target, velocity);
  assert.ok(camera.distance < target.distance, "camera should overshoot slightly before returning");
  for (let i = 0; i < 145; i++) advanceCamera(camera, target, velocity);
  near(camera.distance, target.distance);
  const expected = [1.336, 0.796, 0.508, 0.35, 0.35, 0.566, 1.142, 2.402, 3.6];
  [-360, -300, -160, -90, -400, 120, 320, 700, 1200].forEach((delta, i) => {
    target.distance = wheelDistance(target.distance, delta);
    near(target.distance, expected[i]);
  });
});

test("nearby images move faster than distant ones and disappear behind the lens", () => {
  const view = (distance: number) => makeView({ yaw: 0, pitch: 0, roll: 0, distance }, 1440, 900);
  const before = view(2.2), after = view(1.1);
  near(before.scale, 368.18181818);
  const zoom = (z: number) => after.project(0.1, 0, z)!.f / before.project(0.1, 0, z)!.f;
  assert.ok(zoom(0.7) > zoom(-0.7));
  assert.equal(after.project(0, 0, 1.03), null);
  assert.equal(view(0.5).project(0, 0, 0.7), null);
  assert.ok(view(0.5).project(0, 0, -0.7));
});

test("entry, touch, drag and focus use the same view space", () => {
  const home = homeCamera(390);
  near(home.distance, 2.5);
  near(makeView(home, 390, 844).scale, 217.62);
  near(entryCamera(home, 0).distance, 0.3);
  near(entryCamera(home, 0.5).distance, 2.225);
  near(pinchDistance(2.5, 100, 200), 2.5 / 2 ** 1.125);
  near(pinchDistance(2.5, 100, 1), 3.6);
  near(pinchDistance(1, 100, 400), 0.35);
  near(dragRotation(home, 100, 500).yaw, -0.1);
  near(dragRotation(home, 100, 500).pitch, -1.2);
  const focus = focusCamera([0, 0, 0.5], 2 * Math.PI + 0.1);
  near(focus.yaw, 2 * Math.PI);
  near(focus.distance, 0.95);
});

test("trackpad motion, momentum, pinch and wheel notches remain distinct", () => {
  const handle = createWheelHandler();
  const view = homeCamera(1440);
  const send = (deltaX: number, deltaY: number, timeStamp: number, ctrlKey = false, deltaMode = 0) =>
    handle(view, { deltaX, deltaY, timeStamp, ctrlKey, deltaMode });
  send(3.5, -8, 10);
  send(0, -120, 25);
  send(0, -4, 40);
  near(view.distance, 2.2);
  near(view.yaw, 0.4175);
  near(view.pitch, -0.678);
  const { yaw, pitch } = view;
  send(0, -20, 80, true);
  near(view.distance, 2.2 * Math.exp(-0.225));
  send(0, 20, 120, true);
  near(view.distance, 2.2);
  near(view.yaw, yaw);
  near(view.pitch, pitch);
  send(0, -120, 500);
  near(view.distance, 1.984);
  send(0, 3, 600, false, 1);
  near(view.distance, 2.2);
});

test("two-finger translation and twisting preserve zoom, pinching preserves orientation", () => {
  const start = homeCamera(390);
  const initial = pairGeometry({ x: 0, y: 0 }, { x: 100, y: 0 });
  const slide = transformPair(start, initial, pairGeometry({ x: 50, y: 25 }, { x: 151, y: 24 }));
  near(slide.distance, start.distance);
  near(slide.roll, 0);
  assert.ok(slide.pitch < start.pitch && slide.yaw < start.yaw);
  const turn = transformPair(start, initial, pairGeometry({ x: 50, y: -50 }, { x: 50, y: 50 }));
  near(turn.distance, start.distance);
  near(turn.roll, Math.PI / 2);
  near(turn.pitch, start.pitch);
  const zoom = transformPair(start, initial, pairGeometry({ x: -50, y: 0 }, { x: 150, y: 0 }));
  near(zoom.distance, 2.5 / 2 ** 1.125);
  near(zoom.yaw, start.yaw);
  near(zoom.pitch, start.pitch);
  near(zoom.roll, 0);
});

test("series stay together and all thumbnail points belong to a nearby cover", () => {
  const layout = orbitLayout(portfolio);
  for (const tile of layout.details) {
    const cover = layout.covers[tile.project];
    const distance = Math.hypot(...tile.position.map((v, i) => v - cover.position[i]));
    assert.ok(distance >= 0.06 - 1e-6 && distance <= 0.11 + 1e-6);
  }
  for (const [w, h] of [[1440, 900], [390, 844], [320, 568]]) {
    const view = makeView(homeCamera(w), w, h);
    const projected = layout.covers.map(tile => view.project(...tile.position)!);
    projected.forEach((a, i) => {
      const half = a.f * 0.085 / 2;
      assert.ok(Math.min(a.x, w - a.x) >= half && Math.min(a.y, h - a.y) >= half * 0.75, "clipped cover " + i);
      for (let j = 0; j < i; j++) {
        const b = projected[j];
        const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
        const min = (a.f + b.f) * 0.085 / 2;
        assert.ok(dx > min || dy > min * 0.75, "cover overlap at " + i + " and " + j);
        const series = portfolio[i].series;
        if (series && series.name === portfolio[j].series?.name) {
          assert.ok(Math.hypot(dx, dy) <= view.scale * 0.27, series.name);
        }
      }
    });
  }
});

test("every project stays in the center when focused without leaving the collection", () => {
  for (const tile of orbitLayout(portfolio).covers) {
    const camera = focusCamera(tile.position, 5.9);
    const view = makeView(camera, 1440, 900);
    const p = view.project(...tile.position)!;
    near(p.x, 720);
    near(p.y, 450);
    near(p.depth, 0.45);
  }
});

test("only explicitly grouped projects connect, even across different cities", () => {
  const { related } = orbitLayout(portfolio);
  function links(slug: string) {
    const i = portfolio.findIndex(p => p.slug === slug);
    assert.ok(i >= 0 && related[i][i], slug);
    return portfolio.filter((_, j) => j !== i && related[i][j]).map(p => p.slug).sort();
  }
  assert.deepEqual(links("lu1885-luli-shanghai"), []);
  assert.deepEqual(links("sanlin-riverside-shanghai"), []);
  assert.deepEqual(links("beyond-pingwu-road-shanghai"), [
    "beyond-jinhe-original-cube-shanghai", "beyond-xiangde-li-shanghai",
  ]);
  assert.ok(links("poly-time-lane-hangzhou").includes("poly-time-lane-chengdu"));
  const identicalTags = portfolio.map(p => ({ ...p, city: "上海", topics: ["生活方式"] }));
  assert.deepEqual(orbitLayout(identicalTags).related, related);
  related.forEach((row, i) => row.forEach((connected, j) => {
    assert.equal(connected, related[j][i]);
    if (connected && i !== j) assert.ok(portfolio[i].series && portfolio[i].series?.name === portfolio[j].series?.name);
  }));
});
