import { gsap } from "@/lib/gsap";
import { fitCanvas, initGPU, loadTexture, optimized, type GPUImage } from "@/lib/webgpu";

const WGSL = `
struct U {
  canvas: vec4f,
  origin: vec4f,
  rect: vec4f,
  pointer: vec4f,
  extra: vec4f,
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var image: texture_2d<f32>;
@group(0) @binding(3) var noise: texture_2d<f32>;

struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs(@builtin(vertex_index) index: u32) -> VOut {
  var corners = array<vec2f, 6>(
    vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0),
    vec2f(1.0, 0.0), vec2f(1.0, 1.0), vec2f(0.0, 1.0));
  let uv = corners[index];
  let p = u.rect.xy + uv * u.rect.zw;
  var o: VOut;
  o.pos = vec4f(p.x / u.canvas.x * 2.0 - 1.0, 1.0 - p.y / u.canvas.y * 2.0, 0.0, 1.0);
  o.uv = uv;
  return o;
}

fn cover(uv: vec2f, plane: vec2f, img: vec2f) -> vec2f {
  let rp = plane.x / plane.y;
  let ri = img.x / img.y;
  let s = select(vec2f(1.0, ri / rp), vec2f(rp / ri, 1.0), rp < ri);
  return uv * s + (1.0 - s) * 0.5;
}

const IDLE_REACH = 0.03;
const FULL_REACH = 0.55;

fn luminance(c: vec3f) -> f32 {
  return dot(c, vec3f(0.299, 0.587, 0.114));
}

@fragment
fn fs(i: VOut) -> @location(0) vec4f {
  let view = u.canvas.zw;
  let time = u.extra.x;
  let presence = u.extra.y;
  let hover = u.pointer.z;
  let fade = u.pointer.w;

  let uv = cover(i.uv, u.rect.zw, u.origin.zw);
  let frag = u.origin.xy + i.pos.xy;
  var st = frag / view - 0.5;
  st.y *= view.y / view.x;
  var mouse = u.pointer.xy - 0.5;
  mouse.y *= view.y / view.x;
  let circle = st - mouse;
  let dist = length(circle);
  let reach = mix(IDLE_REACH, FULL_REACH, hover) * presence;

  let outer = smoothstep(reach * 0.05, max(reach, 1e-4), dist);
  let grain = textureSample(noise, samp, fract(i.uv * 1.3 + circle * 0.12 + vec2f(time * 0.004, 0.0))).r;
  let reveal = smoothstep(outer - 0.015, outer + 0.015, grain) * step(1e-4, reach);
  let lookup = uv + vec2f(sin(uv.y * 36.0 + time * 0.6), cos(uv.x * 36.0 + time * 0.6)) * 0.0015 * reveal;

  let color = textureSample(image, samp, lookup).rgb;
  let still = textureSample(image, samp, uv).rgb;
  let gray = vec3f(luminance(still));
  let base = mix(gray, still, hover * hover);
  var rgb = mix(base, color, reveal);

  let x = frag.x / view.x;
  let edge = clamp(1.0 - smoothstep(0.0, 0.3, x) + smoothstep(0.7, 1.0, x), 0.0, 1.0);
  rgb = mix(rgb, vec3f(1.0), edge * 0.8 * fade);
  return vec4f(rgb, 1.0);
}
`;

const SIZE = 512;

function cloudNoise() {
  const lattice = (period: number, seed: number) => {
    const cells = new Float32Array(period * period);
    let state = seed;
    for (let index = 0; index < cells.length; index++) {
      state = (state * 1664525 + 1013904223) >>> 0;
      cells[index] = state / 4294967296;
    }
    return cells;
  };
  const values = new Float32Array(SIZE * SIZE);
  let amplitude = 1;
  for (let period = 4, octave = 0; period <= SIZE; period *= 2, octave++) {
    const cells = lattice(period, 7919 * (octave + 1));
    const step = SIZE / period;
    for (let y = 0; y < SIZE; y++) {
      const gy = y / step;
      const y0 = Math.floor(gy) % period;
      const y1 = (y0 + 1) % period;
      const fy = gy - Math.floor(gy);
      const sy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < SIZE; x++) {
        const gx = x / step;
        const x0 = Math.floor(gx) % period;
        const x1 = (x0 + 1) % period;
        const fx = gx - Math.floor(gx);
        const sx = fx * fx * (3 - 2 * fx);
        const top = cells[y0 * period + x0] + (cells[y0 * period + x1] - cells[y0 * period + x0]) * sx;
        const bottom = cells[y1 * period + x0] + (cells[y1 * period + x1] - cells[y1 * period + x0]) * sx;
        values[y * SIZE + x] += (top + (bottom - top) * sy) * amplitude;
      }
    }
    amplitude *= .5;
  }
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  const pixels = new Uint8Array(SIZE * SIZE * 4);
  values.forEach((value, index) => {
    const level = Math.round(((value - low) / (high - low)) * 255);
    pixels.set([level, level, level, 255], index * 4);
  });
  return pixels;
}

export async function createRipple(canvas: HTMLCanvasElement, items: HTMLElement[], sources: string[]) {
  const gpu = await initGPU(canvas);
  if (!gpu) return null;
  const { device, context, format } = gpu;

  const shader = device.createShaderModule({ code: WGSL });
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module: shader, entryPoint: "vs" },
    fragment: { module: shader, entryPoint: "fs", targets: [{ format }] },
    primitive: { topology: "triangle-list" },
  });
  const sampler = device.createSampler({
    magFilter: "linear",
    minFilter: "linear",
    addressModeU: "clamp-to-edge",
    addressModeV: "clamp-to-edge",
  });

  const noise = device.createTexture({
    size: [SIZE, SIZE],
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  });
  device.queue.writeTexture({ texture: noise }, cloudNoise(), { bytesPerRow: SIZE * 4 }, [SIZE, SIZE]);

  const images: GPUImage[] = await Promise.all(sources.map((src) => loadTexture(device, optimized(src, 1920))));

  const planes = items.map((element, index) => {
    const buffer = device.createBuffer({ size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    const bind = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer } },
        { binding: 1, resource: sampler },
        { binding: 2, resource: images[index].texture.createView() },
        { binding: 3, resource: noise.createView() },
      ],
    });
    return { element, image: images[index], buffer, bind, state: { hover: 0, fade: 1 } };
  });

  const pointer = { x: -10, y: -10, ax: -10, ay: -10, presence: { value: 0 } };
  let current = 0;
  let visible = true;
  const data = new Float32Array(20);
  const start = performance.now();

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
    if (pointer.ax < -1) {
      pointer.ax = pointer.x;
      pointer.ay = pointer.y;
    }
  };
  window.addEventListener("pointermove", onMove);

  const host = canvas.parentElement!;
  const enterHost = () => gsap.to(pointer.presence, { value: 1, duration: .6, ease: "power2.out", overwrite: true });
  const leaveHost = () => gsap.to(pointer.presence, { value: 0, duration: .6, ease: "power2.out", overwrite: true });
  host.addEventListener("pointerenter", enterHost);
  host.addEventListener("pointerleave", leaveHost);

  const hovers = planes.map(({ element, state }) => {
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      gsap.to(state, { hover: 1, duration: 2.4, ease: "power3.out", overwrite: true });
    };
    const leave = () => gsap.to(state, { hover: 0, duration: 1.4, ease: "power2.inOut", overwrite: true });
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
    };
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);

  const frame = (_time: number, delta: number) => {
    if (!visible) return;
    const { w, h, dpr } = fitCanvas(canvas);
    const steps = delta / (1000 / 60);
    const follow = 1 - Math.pow(.92, steps);
    pointer.ax += (pointer.x - pointer.ax) * follow;
    pointer.ay += (pointer.y - pointer.ay) * follow;
    const box = canvas.getBoundingClientRect();
    const time = (performance.now() - start) / 1000;

    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: context.getCurrentTexture().createView(),
        loadOp: "clear",
        storeOp: "store",
        clearValue: { r: 0, g: 0, b: 0, a: 0 },
      }],
    });
    pass.setPipeline(pipeline);
    planes.forEach(({ element, image, buffer, bind, state }, index) => {
      state.fade += ((index === current ? 0 : 1) - state.fade) * (1 - Math.pow(.92, steps));
      const rect = element.getBoundingClientRect();
      if (rect.right < box.left || rect.left > box.right) return;
      data.set([
        w, h, window.innerWidth * dpr, window.innerHeight * dpr,
        box.left * dpr, box.top * dpr, image.width, image.height,
        (rect.left - box.left) * dpr, (rect.top - box.top) * dpr, rect.width * dpr, rect.height * dpr,
        pointer.ax, pointer.ay, state.hover, state.fade,
        time, pointer.presence.value, 0, 0,
      ]);
      device.queue.writeBuffer(buffer, 0, data);
      pass.setBindGroup(0, bind);
      pass.draw(6);
    });
    pass.end();
    device.queue.submit([encoder.finish()]);
  };

  const safeFrame = (time: number, delta: number) => {
    try {
      frame(time, delta);
    } catch (error) {
      gsap.ticker.remove(safeFrame);
      console.warn("[ripple] stopped:", error);
    }
  };
  gsap.ticker.add(safeFrame);
  canvas.dataset.ready = "true";

  return {
    setCurrent: (index: number) => {
      current = index;
    },
    destroy: () => {
      gsap.ticker.remove(safeFrame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerenter", enterHost);
      host.removeEventListener("pointerleave", leaveHost);
      hovers.forEach((remove) => remove());
      gsap.killTweensOf(pointer.presence);
      planes.forEach(({ buffer, state }) => {
        gsap.killTweensOf(state);
        buffer.destroy();
      });
      images.forEach(({ texture }) => texture.destroy());
      noise.destroy();
    },
  };
}
