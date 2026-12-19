const vertexShader = `#version 300 es
precision highp float;
const vec2 quad[4] = vec2[](
  vec2(-1.0, -1.0),
  vec2( 1.0, -1.0),
  vec2(-1.0,  1.0),
  vec2( 1.0,  1.0)
);
out vec2 uv;
void main() {
  vec2 pos = quad[gl_VertexID];
  uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5);
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

const fragmentShader = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D portrait;
uniform vec2 resolution;
uniform vec2 imageSize;
uniform vec4 pointer; // x, y, hover strength, time
uniform float reveal;
uniform float focusX;
out vec4 fragColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float smoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  float aspect = resolution.x / max(1.0, resolution.y);
  float imgAspect = imageSize.x / max(1.0, imageSize.y);
  float landscape = smoothstep(1.15, 1.35, aspect);

  // Clean bright gallery-paper studio backdrop (strictly monochrome white/silver).
  float targetCenterX = mix(0.5, focusX, landscape);
  vec2 keyCenter = vec2(targetCenterX - 0.06, mix(0.32, 0.34, landscape));
  keyCenter += (pointer.xy - 0.5) * vec2(0.10, 0.06) * pointer.z;

  vec2 dKey = (uv - keyCenter) * vec2(aspect * 0.65, 1.0);
  float studioLight = exp(-dot(dKey, dKey) * 2.0);
  float backdrop = 0.945 + studioLight * 0.045;

  // Ultra-subtle monochrome paper light-veil drift.
  float drift = smoothNoise(uv * vec2(aspect * 2.4, 2.4) + vec2(pointer.w * 0.07, -pointer.w * 0.04));
  backdrop += (drift - 0.5) * 0.016;

  // Frame portrait cleanly so solid shoulders sit grounded at the bottom edge.
  float drawHeight = mix(1.12, 1.26, landscape);
  float drawWidth = drawHeight * imgAspect / aspect;
  vec2 parallax = (pointer.xy - 0.5) * vec2(0.012, 0.007) * pointer.z;
  vec2 pUv = vec2(
    (uv.x - targetCenterX - parallax.x) / drawWidth + 0.5,
    (uv.y - mix(0.02, 0.01, landscape) - parallax.y) / drawHeight
  );

  // Subtle monochrome refraction ripple near pointer on hover.
  vec2 pDelta = (uv - pointer.xy) * vec2(aspect, 1.0);
  float pDist = length(pDelta);
  float spot = exp(-pDist * pDist * 6.0) * pointer.z;
  vec2 subtleWarp = normalize(pDelta + 1e-4) * sin(pDist * 14.0 - pointer.w * 1.4) * 0.0014 * spot;
  vec2 sampleUv = pUv + subtleWarp;

  float inside =
    step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
    step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);

  vec4 tex = texture(portrait, clamp(sampleUv, 0.0, 1.0));
  float alpha = tex.a * inside;
  vec3 straight = tex.rgb / max(tex.a, 0.001);

  // Pure silver-gelatin monochrome tone mapping (zero color).
  float luma = dot(straight, vec3(0.299, 0.587, 0.114));
  float toned = mix(luma, luma * luma * (3.0 - 2.0 * luma), 0.3);
  toned = clamp(toned * 1.03 - 0.01, 0.0, 1.0);

  // Delicate architectural micro-halftone paper texture in mid-tones on hover.
  vec2 pixel = gl_FragCoord.xy;
  float dotPattern = sin(pixel.x * 0.85) * sin(pixel.y * 0.85);
  float midBand = smoothstep(0.12, 0.42, toned) * (1.0 - smoothstep(0.58, 0.88, toned));
  toned += dotPattern * 0.015 * midBand * (0.25 + 0.75 * spot);
  toned = clamp(toned + spot * 0.035 * (1.0 - toned), 0.0, 1.0);

  // Composite portrait seamlessly onto bright white studio paper.
  float tone = mix(backdrop, toned, alpha);

  // Integrated white paper veil over the typography zone (left in landscape, bottom in portrait).
  float leftVeil = (1.0 - smoothstep(0.24, 0.58, uv.x)) * landscape;
  float lowVeil = smoothstep(0.46, 0.94, uv.y) * (1.0 - landscape);
  float textVeil = clamp(max(leftVeil * 0.92, lowVeil * 0.94), 0.0, 0.96);
  tone = mix(tone, 0.978 + studioLight * 0.016, textVeil);

  // Fine monochrome archival paper grain.
  float grain = (hash(pixel + fract(pointer.w * 0.13) * 100.0) - 0.5) * 0.02;
  tone = clamp(tone + grain, 0.0, 1.0);

  // Smooth scroll-in photographic exposure developing from bright paper white.
  float exposure = smoothstep(0.0, 1.0, reveal);
  tone = mix(0.97, tone, exposure);

  fragColor = vec4(vec3(tone), 1.0);
}`;

export type PortraitState = {
  x: number;
  y: number;
  hover: number;
  time: number;
  reveal: number;
};

export function createPortraitShader(canvas: HTMLCanvasElement, image: HTMLImageElement, focusX = 0.68) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);

  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);

  const uPortrait = gl.getUniformLocation(program, "portrait");
  const uResolution = gl.getUniformLocation(program, "resolution");
  const uImageSize = gl.getUniformLocation(program, "imageSize");
  const uPointer = gl.getUniformLocation(program, "pointer");
  const uReveal = gl.getUniformLocation(program, "reveal");
  const uFocusX = gl.getUniformLocation(program, "focusX");

  gl.uniform1i(uPortrait, 0);
  gl.uniform2f(uImageSize, image.naturalWidth || 1120, image.naturalHeight || 1340);
  gl.uniform1f(uFocusX, focusX);

  return {
    resize(width: number, height: number) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.max(1, Math.round(width * ratio));
      const ph = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== pw) canvas.width = pw;
      if (canvas.height !== ph) canvas.height = ph;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
    },
    draw(state: PortraitState) {
      gl.uniform4f(uPointer, state.x, state.y, state.hover, state.time);
      gl.uniform1f(uReveal, state.reveal);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
