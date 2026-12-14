"use client";

import { useEffect, useRef } from "react";

const tau = Math.PI * 2;
const red = "#ff4c25";

function noiseField() {
  const table = new Float32Array(256 * 256);
  let seed = 173;
  for (let i = 0; i < table.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    table[i] = seed / 2147483648;
  }
  return (x: number, y: number) => {
    const a = Math.floor(x);
    const b = Math.floor(y);
    let u = x - a;
    let v = y - b;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const k = (b * 256 + a) & 65535;
    const near = table[k] * (1 - u) + table[(k + 1) & 65535] * u;
    const far = table[(k + 256) & 65535] * (1 - u) + table[(k + 257) & 65535] * u;
    return near + v * (far - near);
  };
}

const noise = noiseField();
const peaks = [
  [[.08,.23,.34], [.41,.26,.27], [.57,.115,.2], [.76,.26,.23], [.97,.44,.24]],
  [[-.075,.45,.38], [.156,.31,.19], [.307,.53,.24], [.422,.22,.16], [.82,.21,.2], [1.12,.47,.36]],
  [[-.01,.13,.19], [.23,.25,.3], [.36,.12,.18], [.67,.095,.18], [.88,.39,.24], [1.05,.25,.19]],
  [[-.09,.38,.34], [.16,.14,.2], [.29,.06,.17], [.8,.1,.21], [1.11,.28,.28]],
];

function paintRidge(index: number, width: number, height: number, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * 1.16 * scale);
  canvas.height = Math.ceil(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  const rows = [75, 132, 112, 86][index];
  const step = Math.max(1.4, width / 1100);
  const ground = height * (.875 + index * .042);
  const n = width * 1.16;
  const light = ctx.createLinearGradient(0, 0, 0, height);
  light.addColorStop(0, "#fff");
  light.addColorStop(.56, "#fff");
  light.addColorStop(.86, "#acb2b5");
  light.addColorStop(1, "#374049");
  ctx.lineWidth = index ? .66 : .5;
  ctx.lineJoin = "round";
  ctx.strokeStyle = light;
  for (let row = 0; row < rows; row++) {
    const z = row / (rows - 1);
    const relief = (1 - z) ** 1.3;
    const path = new Path2D();
    for (let p = 0; p <= n + step; p += step) {
      const x = p / width - .08;
      const u = x + .035 * noise(x * 9, z * 2.3 + index * 5) + z * (index % 2 ? -.1 : .09);
      let elevation = 0;
      for (const [center, amplitude, spread] of peaks[index]) {
        const t = Math.max(0, 1 - Math.abs((u - center) / spread));
        elevation += t * t * (2 - t) * amplitude;
      }
      const v = z * .28 + index * 1.37;
      const detail = noise(u * 23, v * 18) * .14 + noise(u * 52, v * 48) * .074
        + noise(u * 116, v * 76) * .035 + noise(u * 231, v * 171) * .017;
      const y = ground + z * height * .097 - relief * height * (elevation * (1 + detail) + .026);
      if (p === 0) path.moveTo(p, y);
      else path.lineTo(p, y);
    }
    const body = new Path2D(path);
    body.lineTo(n + step, height);
    body.lineTo(0, height);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000";
    ctx.fill(body);
    ctx.globalAlpha = [.38, .99, .91, .95][index] * (1 - z * .58);
    ctx.stroke(path);
  }
  return canvas;
}

export default function Landscape() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d", { alpha: false });
    const sky = document.createElement("canvas");
    const scene = sky.getContext("2d", { alpha: false });
    if (!ctx || !scene) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let ridges: HTMLCanvasElement[] = [];
    let width = 0;
    let height = 0;
    let horizon = 0;
    let scale = 1;
    let frame = 0;
    let visible = false;
    let previous = 0;
    let aim = .5;
    let view = .5;
    let pulse = -10000;
    let origin = .5;
    let depth = .27;
    const sun = { x: 0, y: 0, radius: 0 };
    let grip: { dx: number; dy: number } | null = null;

    function resize() {
      if (!visible || !scene || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || (width === w && height === h)) return;
      width = w;
      height = h;
      scale = Math.min(2, devicePixelRatio);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      horizon = Math.floor(h * .71);
      sky.width = canvas.width;
      sky.height = Math.ceil(horizon * scale);
      scene.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      sun.x = width * .615;
      sun.y = horizon * .63;
      sun.radius = Math.min(height * .085, width * .054);
      ridges = peaks.map((_, i) => paintRidge(i, width, horizon, scale));
      schedule();
    }

    function draw(now: number) {
      frame = 0;
      if (!visible || !ctx || !scene || !ridges.length) return;
      if (!reduced.matches) schedule();
      if (!grip && now - previous < 32 && !reduced.matches) return;
      previous = now;
      const rect = canvas.getBoundingClientRect();
      const distance = reduced.matches ? 0 : Math.max(0, rect.bottom - innerHeight) / height;
      const t = reduced.matches ? 0 : now / 1000;
      view += (aim - view) * .082;
      const parallax = reduced.matches ? 0 : view - .5;
      if (!grip) {
        const ease = reduced.matches ? 1 : .095;
        sun.x += (width * (.615 + parallax * .058) - sun.x) * ease;
        sun.y += (horizon * (.63 + distance * .34) + Math.sin(t * .36) * 2 - sun.y) * ease;
      }
      const { x: sunX, y: sunY, radius } = sun;
      scene.fillStyle = "#000";
      scene.fillRect(0, 0, width, horizon);
      scene.fillStyle = red;
      scene.beginPath();
      scene.arc(sunX, sunY, radius, 0, tau);
      scene.fill();
      for (let i = 0; i < ridges.length; i++) {
        const x = width * (-.08 + parallax * (.048 - i * .034));
        const y = Math.min(1, distance) * horizon * (.42 - i * .114);
        scene.drawImage(ridges[i], x, y, width * 1.16, horizon);
      }

      const reflection = Math.max(0, Math.min(1, (horizon * .8 - sunY) / radius));
      const age = (now - pulse) / 1000;
      const water = height - horizon;
      ctx.drawImage(sky, 0, 0, width, horizon);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, horizon, width, water);
      ctx.fillStyle = red;
      for (let y = 0; y < water; y += 1.5) {
        const z = y / water;
        const wave = noise(y * .34, t * .89);
        const wake = Math.sin(z * 34 - t * 2.4) * (3 + z * 17);
        const dx = wake + wave * (8 + 70 * z);
        ctx.globalAlpha = (.42 + wave * .22) * (1 - z) ** 2;
        ctx.drawImage(sky, 0, (horizon - y * 1.28 - 2) * scale, sky.width, 1.45 * scale,
          dx, horizon + y, width, 1.4);
        const glitter = noise(17 + y * .56, t * .64);
        if (glitter > -.13) {
          ctx.globalAlpha = reflection * (glitter + .18) * (1 - z) ** 2;
          ctx.fillRect(sunX + dx - (glitter + .21) * radius * .74, horizon + y, (glitter + .25) * radius * 1.38, .8);
        }
      }

      if (!reduced.matches && age < 2.1) {
        ctx.strokeStyle = "#dfdfd9";
        ctx.lineWidth = .9;
        for (let j = 0; j < 5; j++) {
          const phase = (age - j * .115) / 1.52;
          if (phase <= 0 || phase >= 1) continue;
          ctx.globalAlpha = Math.sin(phase * Math.PI) * .41;
          ctx.beginPath();
          ctx.ellipse(origin * width, horizon + water * depth, Math.sqrt(phase) * width * .18, phase * water * .22, 0, 0, tau);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    function schedule() {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    }

    function onSun(event: PointerEvent) {
      return Math.hypot(event.offsetX - sun.x, event.offsetY - sun.y) < sun.radius;
    }

    function grab(event: PointerEvent) {
      if (event.button !== 0 || reduced.matches || !onSun(event)) return;
      grip = { dx: event.offsetX - sun.x, dy: event.offsetY - sun.y };
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    }

    function release() {
      grip = null;
      canvas.style.cursor = "";
    }

    function move(event: PointerEvent) {
      if (!width || reduced.matches) return;
      if (grip) {
        sun.x = Math.max(sun.radius, Math.min(width - sun.radius, event.offsetX - grip.dx));
        sun.y = Math.max(sun.radius, Math.min(horizon, event.offsetY - grip.dy));
        return;
      }
      canvas.style.cursor = onSun(event) ? "grab" : "";
      aim = event.offsetX / width;
      if (event.offsetY > horizon && performance.now() - pulse > 970) {
        origin = aim;
        depth = (event.offsetY - horizon) / (height - horizon);
        pulse = performance.now();
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        resize();
        schedule();
      }
    }, { rootMargin: "320px" });
    observer.observe(canvas);
    resizeObserver.observe(canvas);
    canvas.addEventListener("pointerdown", grab);
    canvas.addEventListener("lostpointercapture", release);
    canvas.addEventListener("pointermove", move);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      canvas.removeEventListener("pointerdown", grab);
      canvas.removeEventListener("lostpointercapture", release);
      canvas.removeEventListener("pointermove", move);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return <canvas className="studio-landscape" ref={ref} aria-hidden="true" />;
}
