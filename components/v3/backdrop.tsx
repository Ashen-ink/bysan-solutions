"use client";

import { useEffect, useRef } from "react";
import { initGPU, premultipliedBlend } from "@/lib/webgpu";

const WGSL = `
struct U { res: vec2f, time: f32, pad: f32 };
@group(0) @binding(0) var<uniform> u: U;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(3.0, 1.0), vec2f(-1.0, 1.0));
  return vec4f(p[i], 0.0, 1.0);
}

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

fn blob(uv: vec2f, c: vec2f, r: f32) -> f32 {
  let d = length(uv - c) / r;
  return exp(-d * d);
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let asp = u.res.x / u.res.y;
  var uv = pos.xy / u.res;
  uv.x = uv.x * asp;
  let t = u.time * 0.05;

  let w1 = blob(uv, vec2f(asp * 0.84 + 0.08 * cos(t * 0.9), 0.74 + 0.08 * sin(t * 1.2)), 0.55);

  let warm = vec3f(0.93, 0.905, 0.865);
  let aW = 0.26 * w1;
  let a = clamp(aW, 0.0, 0.5);
  var col = warm * aW;

  let n = (hash(floor(pos.xy) + fract(u.time) * 61.0) - 0.5) * 0.018;
  col = col + vec3f(n) * (0.35 + a);
  return vec4f(col, max(a, abs(n)));
}
`;

export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let raf = 0;
    let alive = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    initGPU(canvas).then((gpu) => {
      if (!gpu || !alive) return;
      const { device, context, format } = gpu;
      const shader = device.createShaderModule({ code: WGSL });
      const pipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: { module: shader, entryPoint: "vs" },
        fragment: { module: shader, entryPoint: "fs", targets: [{ format, blend: premultipliedBlend }] },
        primitive: { topology: "triangle-list" },
      });
      const ubuf = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      const bind = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: ubuf } }],
      });
      canvas.dataset.ready = "true";
      const t0 = performance.now();

      const frame = () => {
        const w = Math.max(1, Math.round(canvas.clientWidth * 0.5));
        const h = Math.max(1, Math.round(canvas.clientHeight * 0.5));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        device.queue.writeBuffer(ubuf, 0, new Float32Array([w, h, (performance.now() - t0) / 1000, 0]));
        const enc = device.createCommandEncoder();
        const pass = enc.beginRenderPass({
          colorAttachments: [
            { view: context.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] },
          ],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bind);
        pass.draw(3);
        pass.end();
        device.queue.submit([enc.finish()]);
        if (!still && alive) raf = requestAnimationFrame(frame);
      };
      frame();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="v3-backdrop" />;
}
