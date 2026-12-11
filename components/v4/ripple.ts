import { gsap } from "@/lib/v4/gsap";
import { fitCanvas, initGPU, loadTexture, optimized, type GPUImage } from "@/lib/v4/webgpu";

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
@group(0) @binding(4) var base: texture_2d<f32>;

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

const INK = 0.35;
const EDGE = 0.012;

fn luminance(c: vec3f) -> f32 {
  return dot(c, vec3f(0.299, 0.587, 0.114));
}

@fragment
fn fs(i: VOut) -> @location(0) vec4f {
  let view = u.canvas.zw;
  let time = u.extra.x;
  let hover = u.pointer.z;

  let uv = cover(i.uv, u.rect.zw, u.origin.zw);
  let frag = u.origin.xy + i.pos.xy;
  var st = frag / view - 0.5;
  st.y *= view.y / view.x;
  var origin = u.pointer.xy - 0.5;
  origin.y *= view.y / view.x;
  let circle = st - origin;
  let dist = length(circle);
  let span = max(u.extra.y, 1e-4);

  let grain = textureSample(noise, samp, fract(i.uv * 1.3 + circle * 0.12 + vec2f(time * 0.004, 0.0))).r;
  let front = mix(dist / span, grain, INK);
  let progress = hover * (1.0 + EDGE);
  let reveal = (1.0 - smoothstep(progress - EDGE, progress, front)) * step(1e-4, hover);
  let color = textureSample(image, samp, uv).rgb;
  let still = textureSample(base, samp, cover(i.uv, u.rect.zw, u.extra.zw)).rgb;
  return vec4f(mix(vec3f(luminance(still)), color, reveal), 1.0);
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

export async function createRipple(canvas: HTMLCanvasElement, items: HTMLElement[], sources: string[], bases: string[]) {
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

  const load = (list: string[]) => Promise.all(list.map((src) => loadTexture(device, optimized(src, 1920))));
  const images: GPUImage[] = await load(sources);
  const backs: GPUImage[] = await load(bases);

  const planes = items.map((element, index) => {
    const buffer = device.createBuffer({ size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    const bind = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer } },
        { binding: 1, resource: sampler },
        { binding: 2, resource: images[index].texture.createView() },
        { binding: 3, resource: noise.createView() },
        { binding: 4, resource: backs[index].texture.createView() },
      ],
    });
    return { element, image: images[index], back: backs[index], buffer, bind, state: { hover: 0 } };
  });

  let visible = true;
  const data = new Float32Array(20);
  const start = performance.now();

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);

  const frame = () => {
    if (!visible) return;
    const { w, h, dpr } = fitCanvas(canvas);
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
    planes.forEach(({ element, image, back, buffer, bind, state }) => {
      const rect = element.getBoundingClientRect();
      if (rect.right < box.left || rect.left > box.right) return;
      const left = Math.ceil((rect.left - box.left) * dpr);
      const top = Math.ceil((rect.top - box.top) * dpr);
      const right = Math.floor((rect.right - box.left) * dpr);
      const bottom = Math.floor((rect.bottom - box.top) * dpr);
      data.set([
        w, h, window.innerWidth * dpr, window.innerHeight * dpr,
        box.left * dpr, box.top * dpr, image.width, image.height,
        left, top, right - left, bottom - top,
        (rect.left + rect.width / 2) / window.innerWidth, (rect.top + rect.height / 2) / window.innerHeight, state.hover, 0,
        time, Math.hypot(rect.width, rect.height) / 2 / window.innerWidth, back.width, back.height,
      ]);
      device.queue.writeBuffer(buffer, 0, data);
      pass.setBindGroup(0, bind);
      pass.draw(6);
    });
    pass.end();
    device.queue.submit([encoder.finish()]);
  };

  const safeFrame = () => {
    try {
      frame();
    } catch (error) {
      gsap.ticker.remove(safeFrame);
      console.warn("[ripple] stopped:", error);
    }
  };
  gsap.ticker.add(safeFrame);
  canvas.dataset.ready = "true";

  return {
    reveal: (index: number, on: boolean, duration: number) => {
      gsap.to(planes[index].state, { hover: on ? 1 : 0, duration, ease: on ? "power3.out" : "power2.inOut", overwrite: true });
    },
    destroy: () => {
      gsap.ticker.remove(safeFrame);
      observer.disconnect();
      planes.forEach(({ buffer, state }) => {
        gsap.killTweensOf(state);
        buffer.destroy();
      });
      [...images, ...backs].forEach(({ texture }) => texture.destroy());
      noise.destroy();
    },
  };
}
