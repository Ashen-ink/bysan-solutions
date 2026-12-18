import type { Accent } from "./anchors";
import { stride } from "./mesh";
import { floorEdge, step, upperEdge } from "./step";
import { cameraAt, type Frame } from "./camera";
import { makeBuilding } from "./building";
import { fragment, vertex } from "./shaders";

export type Drawing = {
  resize: () => void;
  paint: (p: number, frame: Frame, accent?: Accent) => number | void;
  destroy: () => void;
};

function setup(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  function attach(type: number, code: string) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message ?? "Shader unavailable");
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? "Shader unavailable");
  gl.useProgram(program);
  return program;
}

export function createDrawing(canvas: HTMLCanvasElement): Drawing {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) throw new Error("Hardware rendering unavailable");
  const gl = context;
  const program = setup(gl);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const walk = at("walk"),
    actor = at("actor"),
    focus = at("focus"),
    camera = at("camera"),
    view = at("view"),
    ratio = at("ratio"),
    slab = at("floorEdge"),
    upper = at("upperEdge"),
    p = at("p");
  const offset = at("offset"),
    stretch = at("stretch"),
    fade = at("fade"),
    tint = at("tint"),
    sun = at("shadow"),
    marker = at("marker"),
    layer = at("layer"),
    radius = at("sunRadius"),
    box = at("roomBox"),
    zoom = at("zoom"),
    emphasis = at("emphasis");

  const { vertices, parts } = makeBuilding();
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  let start = 0;
  [3, 3, 3, 1, 1].forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, start * 4);
    start += size;
  });
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const resolution = 1536;
  const depth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.DEPTH_COMPONENT24,
    resolution,
    resolution,
    0,
    gl.DEPTH_COMPONENT,
    gl.UNSIGNED_INT,
    null,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw new Error("Depth framebuffer unavailable");
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  function paint(progress: number, frame: Frame = { x: 0.5, y: 0.5, w: 1, h: 1 }, accent?: Accent) {
    const { width, height } = canvas;
    const { scale, sx, sy, sp, cp, x0, y0, z0, crop } = cameraAt(progress, width, height, frame);
    gl.uniform4f(camera, sx, sy, sp, cp);
    gl.uniform4f(view, (2 * scale) / width, (2 * scale) / height, y0 - 10, z0);
    gl.uniform3f(focus, 2 * frame.x - 1, 1 - 2 * frame.y, x0 - 12);
    gl.uniform1f(p, progress);
    gl.uniform1f(slab, floorEdge(progress));
    gl.uniform1f(upper, upperEdge(progress));
    // Include the visible city edges and the towers casting shadows into view.
    const cityRadius = Math.max(74, Math.max(width, height) / (2 * scale) + 13);
    gl.uniform1f(radius, 32 + (cityRadius - 32) * (1 - step(progress, 0.49, 0.965)));

    if (crop) gl.uniform4fv(box, crop);
    const zoomAmount = frame.closeUp?.amount ?? 0;
    gl.uniform1f(zoom, zoomAmount);
    if (accent) gl.uniform4f(marker, ...accent.point, accent.range);

    const states = parts.map((part) => part.pose(progress));
    function render(shadow: boolean) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow ? fb : null);
      gl.uniform1i(sun, shadow ? 1 : 0);
      gl.bindTexture(gl.TEXTURE_2D, shadow ? null : depth);
      gl.viewport(0, 0, shadow ? resolution : width, shadow ? resolution : height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const [index, part] of parts.entries()) {
        const state = states[index];
        let opacity = state.fade ?? 1;
        if (state.guest) {
          const room = frame.closeUp?.room.detail;
          const occupied = part.detail === room || (part.detail === "bar" && room === "store");
          opacity = occupied ? step(zoomAmount, 0.385, 0.947) : 0;
        }
        if (opacity <= 0.001 || state.actor?.[3] === 0) continue;
        gl.uniform4fv(actor, state.actor ?? [0, 0, 0, 1]);
        gl.uniform4fv(walk, state.walk ?? [0, 0, 0, 0]);
        gl.uniform3fv(offset, state.offset ?? [0, 0, 0]);
        gl.uniform3fv(stretch, state.stretch ?? [1, 1, 1]);
        gl.uniform1i(
          layer,
          state.layer === "district" ? 1 : state.layer === "floor" ? 2 : state.layer === "upper" ? 3 : 0,
        );
        gl.uniform1f(fade, opacity);
        gl.uniform1f(tint, state.ink ?? 0);
        if (!shadow) gl.uniform1f(emphasis, accent ? (part.detail === accent.detail ? 1 : -1) * accent.amount : 0);
        gl.drawArrays(gl.TRIANGLES, part.first, part.count);
      }
    }
    render(true);
    render(false);
  }
  return {
    paint,
    resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1, 2450 / Math.max(1, canvas.clientWidth));
      canvas.width = Math.ceil(dpr * canvas.clientWidth);
      canvas.height = Math.ceil(dpr * canvas.clientHeight);
      gl.uniform1f(ratio, dpr);
    },
    destroy() {
      gl.deleteFramebuffer(fb);
      gl.deleteTexture(depth);
      gl.deleteBuffer(buffer);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
