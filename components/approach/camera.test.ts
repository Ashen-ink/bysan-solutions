import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraAt, fullFrame, stackedFrame } from "./camera";
import { Mesh, stride, type V } from "./mesh";
import { street } from "./street";

test("the stacked drawing keeps both ends of the street in frame as the building rotates", () => {
  const mesh = new Mesh();
  street(mesh);
  const vertices = mesh.vertices;
  const perimeter: V[] = [];
  // Only the outermost road and kerb vertices can cross the sides of the frame.
  const { x0, y0 } = cameraAt(1, 335, 470, fullFrame);
  for (let i = 0; i < vertices.length; i += stride) {
    const x = vertices[i], y = vertices[i + 1];
    if (Math.hypot(x - x0, y - y0) > 25) perimeter.push([x, y, vertices[i + 2]]);
  }
  assert.ok(perimeter.length);
  assert.deepEqual(stackedFrame(1), fullFrame, "the overhead plan keeps its original scale");
  for (const [width, height] of [[288, 345], [335, 470], [393, 366], [512, 490], [720, 435]]) {
    for (let i = 100; i <= 300; i++) {
      const p = i / 100;
      const camera = cameraAt(p, width, height, stackedFrame(p));
      for (const point of perimeter) {
        const { x } = camera.project(point);
        if (x < 0 || x > width) assert.fail(`Street clipped at progress ${p} in ${width}×${height}`);
      }
    }
  }
});
