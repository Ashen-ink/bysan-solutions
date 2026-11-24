"use client";

import { gsap } from "@/lib/gsap";
import {
  fitCanvas,
  initGPU,
  loadTexture,
  optimized,
  premultipliedBlend,
  type GPUImage,
} from "@/lib/webgpu";

const WGSL = `
struct U {
  res: vec2f,
  center: vec2f,
  size: vec2f,
  vel: vec2f,
  imgA: vec2f,
  imgB: vec2f,
  mixv: f32,
  alpha: f32,
  scale: f32,
  time: f32,
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var texA: texture_2d<f32>;
@group(0) @binding(3) var texB: texture_2d<f32>;

struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs(@location(0) uv: vec2f) -> VOut {
  let PI = 3.14159265;
  var p = (uv - 0.5) * u.size * u.scale;
  p.x += sin(uv.y * PI) * u.vel.x * 0.28;
  p.y += sin(uv.x * PI) * u.vel.y * 0.28;
  let s = u.center + p;
  var o: VOut;
  o.pos = vec4f(s.x / u.res.x * 2.0 - 1.0, 1.0 - s.y / u.res.y * 2.0, 0.0, 1.0);
  o.uv = uv;
  return o;
}

fn cover(uv: vec2f, plane: vec2f, img: vec2f) -> vec2f {
  let rp = plane.x / plane.y;
  let ri = img.x / img.y;
  let s = select(vec2f(1.0, ri / rp), vec2f(rp / ri, 1.0), rp < ri);
  return uv * s + (1.0 - s) * 0.5;
}

@fragment
fn fs(i: VOut) -> @location(0) vec4f {
  let off = u.vel / u.size * 0.1;
  let ua = cover(i.uv, u.size, u.imgA);
  let ub = cover(i.uv, u.size, u.imgB);
  let a = vec3f(
    textureSample(texA, samp, ua + off).r,
    textureSample(texA, samp, ua).g,
    textureSample(texA, samp, ua - off).b);
  let b = vec3f(
    textureSample(texB, samp, ub + off).r,
    textureSample(texB, samp, ub).g,
    textureSample(texB, samp, ub - off).b);
  let edge = u.mixv * 1.3 - 0.15;
  let y = 1.0 - i.uv.y + sin(i.uv.x * 7.0 + u.time * 2.0) * 0.02;
  let m = 1.0 - smoothstep(edge - 0.15, edge, y);
  return vec4f(mix(a, b, m) * u.alpha, u.alpha);
}
`;

export type HoverPreview = {
  show: (src: string) => void;
  hide: () => void;
  preload: (srcs: string[]) => void;
  destroy: () => void;
};

export async function createHoverPreview(canvas: HTMLCanvasElement): Promise<HoverPreview | null> {
  const gpu = await initGPU(canvas);
  if (!gpu) return null;
  const { device, context, format } = gpu;
  const shader = device.createShaderModule({ code: WGSL });

  const SEG = 24;
  const verts = new Float32Array((SEG + 1) * (SEG + 1) * 2);
  for (let y = 0; y <= SEG; y++)
    for (let x = 0; x <= SEG; x++) verts.set([x / SEG, y / SEG], (y * (SEG + 1) + x) * 2);
  const index = new Uint16Array(SEG * SEG * 6);
  let n = 0;
  for (let y = 0; y < SEG; y++)
    for (let x = 0; x < SEG; x++) {
      const i = y * (SEG + 1) + x;
      index.set([i, i + 1, i + SEG + 1, i + 1, i + SEG + 2, i + SEG + 1], n);
      n += 6;
    }
  const vbuf = device.createBuffer({ size: verts.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
  device.queue.writeBuffer(vbuf, 0, verts);
  const ibuf = device.createBuffer({ size: index.byteLength, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
  device.queue.writeBuffer(ibuf, 0, index);

  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: {
      module: shader,
      entryPoint: "vs",
      buffers: [{ arrayStride: 8, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x2" }] }],
    },
    fragment: { module: shader, entryPoint: "fs", targets: [{ format, blend: premultipliedBlend }] },
    primitive: { topology: "triangle-list" },
  });
  const ubuf = device.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const sampler = device.createSampler({
    magFilter: "linear",
    minFilter: "linear",
    addressModeU: "clamp-to-edge",
    addressModeV: "clamp-to-edge",
  });

  const cache = new Map<string, Promise<GPUImage>>();
  const get = (src: string) => {
    let p = cache.get(src);
    if (!p) {
      p = loadTexture(device, optimized(src, 640));
      cache.set(src, p);
    }
    return p;
  };

  let A: GPUImage | null = null;
  let B: GPUImage | null = null;
  let bind: GPUBindGroup | null = null;
  const rebind = () => {
    if (!A || !B) return;
    bind = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: ubuf } },
        { binding: 1, resource: sampler },
        { binding: 2, resource: A.texture.createView() },
        { binding: 3, resource: B.texture.createView() },
      ],
    });
  };

  const s = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, mix: 0, alpha: 0, scale: 0.82, active: false, token: 0 };

  const onMove = (e: PointerEvent) => {
    s.tx = e.clientX;
    s.ty = e.clientY;
    if (s.alpha < 0.01) {
      s.x = s.tx;
      s.y = s.ty;
    }
  };
  window.addEventListener("pointermove", onMove);

  const show = async (src: string) => {
    const token = ++s.token;
    const img = await get(src);
    if (token !== s.token) return;
    if (!s.active || !A || s.alpha < 0.05) {
      A = B = img;
      s.mix = 0;
      rebind();
      if (s.alpha < 0.05) {
        s.x = s.tx;
        s.y = s.ty;
      }
      s.active = true;
      gsap.to(s, { alpha: 1, scale: 1, duration: 0.9, ease: "expo.out", overwrite: "auto" });
      return;
    }
    if (s.mix > 0.5) A = B;
    B = img;
    rebind();
    gsap.fromTo(s, { mix: 0 }, { mix: 1, duration: 1, ease: "expo.out", overwrite: "auto" });
  };

  const hide = () => {
    s.token++;
    s.active = false;
    gsap.to(s, { alpha: 0, scale: 0.82, duration: 0.6, ease: "power3.out", overwrite: "auto" });
  };

  const data = new Float32Array(16);
  let cleared = true;
  const clamp = gsap.utils.clamp(-160, 160);

  const frame = (time: number, dt: number) => {
    const { w, h, dpr } = fitCanvas(canvas);
    const f = dt / (1000 / 60);
    const follow = 1 - Math.pow(1 - 0.13, f);
    const settle = 1 - Math.pow(1 - 0.18, f);
    s.x += (s.tx - s.x) * follow;
    s.y += (s.ty - s.y) * follow;
    s.vx += (clamp(s.tx - s.x) - s.vx) * settle;
    s.vy += (clamp(s.ty - s.y) - s.vy) * settle;

    const visible = s.alpha > 0.002 && !!bind && !!A && !!B;
    if (!visible && cleared) return;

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
    if (visible) {
      const pw = window.innerWidth * 0.22;
      const ph = pw * 0.74;
      data.set([
        w, h,
        (s.x + pw * 0.62) * dpr, (s.y - ph * 0.08) * dpr,
        pw * dpr, ph * dpr,
        s.vx * dpr, s.vy * dpr,
        A!.width, A!.height,
        B!.width, B!.height,
        s.mix, s.alpha, s.scale, time,
      ]);
      device.queue.writeBuffer(ubuf, 0, data);
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bind!);
      pass.setVertexBuffer(0, vbuf);
      pass.setIndexBuffer(ibuf, "uint16");
      pass.drawIndexed(index.length);
    }
    pass.end();
    device.queue.submit([enc.finish()]);
    cleared = !visible;
  };

  const safeFrame = (time: number, dt: number) => {
    try {
      frame(time, dt);
    } catch (err) {
      gsap.ticker.remove(safeFrame);
      console.warn("[hover-preview] stopped:", err);
    }
  };
  gsap.ticker.add(safeFrame);

  return {
    show: (src) => void show(src),
    hide,
    preload: (srcs) => srcs.forEach((src) => void get(src)),
    destroy: () => {
      gsap.ticker.remove(safeFrame);
      window.removeEventListener("pointermove", onMove);
      cache.forEach((p) => p.then((i) => i.texture.destroy()).catch(() => {}));
      vbuf.destroy();
      ibuf.destroy();
      ubuf.destroy();
    },
  };
}
