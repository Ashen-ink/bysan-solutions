"use client";


export type GPU = {
  device: GPUDevice;
  context: GPUCanvasContext;
  format: GPUTextureFormat;
};

let devicePromise: Promise<GPUDevice | null> | null = null;

function getDevice(): Promise<GPUDevice | null> {
  if (!devicePromise) {
    devicePromise = (async () => {
      if (typeof navigator === "undefined" || !("gpu" in navigator)) return null;
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!adapter) return null;
      const device = await adapter.requestDevice();
      device.lost.then(() => {
        devicePromise = null;
      });
      return device;
    })().catch(() => null);
  }
  return devicePromise;
}

export async function initGPU(canvas: HTMLCanvasElement): Promise<GPU | null> {
  const device = await getDevice();
  if (!device) return null;
  const context = canvas.getContext("webgpu");
  if (!context) return null;
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: "premultiplied" });
  return { device, context, format };
}

export function fitCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w, h, dpr };
}

export const premultipliedBlend: GPUBlendState = {
  color: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" },
  alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" },
};

export type GPUImage = { texture: GPUTexture; width: number; height: number };

export async function loadTexture(device: GPUDevice, url: string): Promise<GPUImage> {
  const blob = await (await fetch(url)).blob();
  const bitmap = await createImageBitmap(blob, { colorSpaceConversion: "none" });
  const texture = device.createTexture({
    size: [bitmap.width, bitmap.height],
    format: "rgba8unorm",
    usage:
      GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  device.queue.copyExternalImageToTexture({ source: bitmap }, { texture }, [bitmap.width, bitmap.height]);
  const image = { texture, width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return image;
}

export const optimized = (src: string, w = 640) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
