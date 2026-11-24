"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { fitCanvas, initGPU, premultipliedBlend } from "@/lib/webgpu";

const WGSL = `
struct U {
  res: vec2f,
  mouse: vec2f,
  time: f32,
  reveal: f32,
  strength: f32,
  dpr: f32,
  focus: f32,
};
@group(0) @binding(0) var<uniform> u: U;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(3.0, 1.0), vec2f(-1.0, 1.0));
  return vec4f(p[i], 0.0, 1.0);
}

fn mod289v3(x: vec3f) -> vec3f { return x - floor(x * (1.0 / 289.0)) * 289.0; }
fn mod289v2(x: vec2f) -> vec2f { return x - floor(x * (1.0 / 289.0)) * 289.0; }
fn permute(x: vec3f) -> vec3f { return mod289v3(((x * 34.0) + 10.0) * x); }

// 2D simplex noise（Ashima Arts / Stefan Gustavson）
fn snoise(v: vec2f) -> f32 {
  let C = vec4f(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  var i = floor(v + dot(v, C.yy));
  let x0 = v - i + dot(i, C.xx);
  let i1 = select(vec2f(0.0, 1.0), vec2f(1.0, 0.0), x0.x > x0.y);
  var x12 = x0.xyxy + C.xxzz;
  x12 = vec4f(x12.xy - i1, x12.zw);
  i = mod289v2(i);
  let p = permute(permute(i.y + vec3f(0.0, i1.y, 1.0)) + i.x + vec3f(0.0, i1.x, 1.0));
  var m = max(0.5 - vec3f(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), vec3f(0.0));
  m = m * m;
  m = m * m;
  let x = 2.0 * fract(p * C.www) - 1.0;
  let h = abs(x) - 0.5;
  let ox = floor(x + 0.5);
  let a0 = x - ox;
  m = m * (1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h));
  let g = vec3f(a0.x * x0.x + h.x * x0.y, a0.yz * x12.xz + h.yz * x12.yw);
  return 130.0 * dot(m, g);
}

fn bump(q: vec2f, c: vec2f, h: f32, s: vec2f) -> f32 {
  let d = (q - c) / s;
  return h * exp(-dot(d, d));
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let uv = vec2f(pos.x / u.res.x, 1.0 - pos.y / u.res.y);
  let aspect = u.res.x / u.res.y;
  let q = vec2f((uv.x - 0.5) * aspect, uv.y);

  let s = min(1.0, aspect / 1.6);
  let pw = max(s, 0.62);
  var h = 0.0;
  h += bump(q, vec2f(0.0, 0.30), 1.0, vec2f(0.34 * pw, 0.40));
  h += bump(q, vec2f(-0.60 * s, 0.20), 0.68, vec2f(0.28 * pw, 0.32));
  h += bump(q, vec2f(0.60 * s, 0.20), 0.68, vec2f(0.28 * pw, 0.32));
  h += 0.055 * snoise(q * 2.0 + vec2f(0.0, u.time * 0.022));
  h += 0.02 * snoise(q * 5.2 - vec2f(u.time * 0.018, 0.0));

  let m = vec2f((u.mouse.x - 0.5) * aspect, u.mouse.y);
  let dm = q - m;
  let hill = u.strength * exp(-dot(dm, dm) / mix(0.012, 0.11, u.focus));
  h += 0.22 * hill * (1.0 - u.focus);

  let v = h * 24.0;
  let f = fract(v);
  let w = max(fwidth(v), 1e-4);
  let k = floor(v + 0.5);
  let major = select(0.0, 1.0, k - 5.0 * floor(k / 5.0) < 0.5);
  let width = mix(0.9, 1.8, major) * u.dpr;
  let d = min(f, 1.0 - f) / w;
  let line = 1.0 - smoothstep(width * 0.5 - 0.6, width * 0.5 + 0.6, d);

  let thr = u.reveal * 1.35;
  let rv = (1.0 - smoothstep(thr - 0.08, thr, h)) * smoothstep(0.0, 0.04, u.reveal);
  let fade = (1.0 - smoothstep(0.82, 1.0, uv.y)) * smoothstep(0.02, 0.12, h) * smoothstep(0.0, 0.05, uv.y);

  let a = line * mix(0.38, 0.92, major) * rv * fade;
  let ink = vec3f(0.039);
  let accent = vec3f(1.0, 0.239, 0.09);
  let col = mix(ink, accent, clamp(hill * 1.6, 0.0, 1.0));
  return vec4f(col * a, a);
}
`;

export default function ContourField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let disposed = false;
    let dispose = () => {};

    (async () => {
      const gpu = await initGPU(canvas);
      if (!gpu || disposed) {
        if (!gpu) canvas.style.display = "none";
        return;
      }
      const { device, context, format } = gpu;
      const shader = device.createShaderModule({ code: WGSL });
      const pipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: { module: shader, entryPoint: "vs" },
        fragment: { module: shader, entryPoint: "fs", targets: [{ format, blend: premultipliedBlend }] },
        primitive: { topology: "triangle-list" },
      });
      const ubuf = device.createBuffer({ size: 48, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      const bind = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: ubuf } }],
      });

      const s = {
        reveal: 0,
        strength: 0,
        target: 0,
        mx: 0.5,
        my: 0.4,
        tx: 0.5,
        ty: 0.4,
        visible: false,
        focus: 0,
        focused: false,
      };
      const data = new Float32Array(12);

      const onFocus = (e: Event) => {
        s.focused = (e as CustomEvent<boolean>).detail;
      };
      window.addEventListener("contour:focus", onFocus);
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      const st = ScrollTrigger.create({
        trigger: canvas,
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap.to(s, { reveal: 1, duration: reduce ? 0 : 3.4, ease: "power2.out" });
        },
      });

      const io = new IntersectionObserver(([e]) => {
        s.visible = e.isIntersecting;
      });
      io.observe(canvas);

      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        s.tx = (e.clientX - r.left) / r.width;
        s.ty = 1 - (e.clientY - r.top) / r.height;
        s.target = inside ? 1 : 0;
      };
      window.addEventListener("pointermove", onMove);

      const frame = (time: number, dt: number) => {
        if (!s.visible) return;
        const { w, h, dpr } = fitCanvas(canvas);
        const f = dt / (1000 / 60);
        const follow = 1 - Math.pow(1 - 0.07, f);
        const fx = s.focused ? 0.5 : s.tx;
        const fy = s.focused ? 0.3 : s.ty;
        s.focus += ((s.focused ? 1 : 0) - s.focus) * (1 - Math.pow(1 - 0.06, f));
        s.mx += (fx - s.mx) * follow;
        s.my += (fy - s.my) * follow;
        s.strength += ((s.focused ? 1 : s.target) - s.strength) * (1 - Math.pow(1 - 0.05, f));
        data.set([w, h, s.mx, s.my, reduce ? 0 : time, s.reveal, s.strength, dpr, s.focus, 0, 0, 0]);
        device.queue.writeBuffer(ubuf, 0, data);
        const enc = device.createCommandEncoder();
        const pass = enc.beginRenderPass({
          colorAttachments: [
            {
              view: context.getCurrentTexture().createView(),
              loadOp: "clear",
              storeOp: "store",
              clearValue: { r: 0, g: 0, b: 0, a: 0 },
            },
          ],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bind);
        pass.draw(3);
        pass.end();
        device.queue.submit([enc.finish()]);
      };

      const safeFrame = (time: number, dt: number) => {
        try {
          frame(time, dt);
        } catch (err) {
          gsap.ticker.remove(safeFrame);
          console.warn("[contour-field] stopped:", err);
        }
      };
      gsap.ticker.add(safeFrame);

      dispose = () => {
        gsap.ticker.remove(safeFrame);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("contour:focus", onFocus);
        io.disconnect();
        st.kill();
        ubuf.destroy();
      };
    })();

    return () => {
      disposed = true;
      dispose();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block ${className}`} />;
}
