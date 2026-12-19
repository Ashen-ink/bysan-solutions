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
uniform vec2 uRectSize;
uniform vec2 uImageSize;
uniform vec2 uPointer;
uniform float uHover;
uniform float uFocusX;
out vec4 fragColor;

// 2D simplex noise by Ian McEwan, Ashima Arts; maintained by Stefan Gustavson (MIT).
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 10.0) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// Static pixel hash for subtle archival paper mineral grain (never flickers).
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  float aspect = uRectSize.x / max(uRectSize.y, 1.0);
  float imgAspect = uImageSize.x / max(uImageSize.y, 1.0);
  float landscape = smoothstep(1.15, 1.35, aspect);

  // Soft natural studio daylight across matte archival cardstock (pure monochrome).
  vec2 lightOffset = (uv - vec2(0.36, 0.24)) * vec2(aspect * 0.65, 1.0);
  float daylight = exp(-dot(lightOffset, lightOffset) * 1.15);
  vec2 edgeDist = (uv - 0.5) * 2.0;
  float edgeFalloff = dot(edgeDist, edgeDist) * 0.012;
  float backdrop = 0.952 + daylight * 0.022 - edgeFalloff;

  // Exact bybang.co (codrops-shader-on-scroll) signed-circle simplex grain dispersion:
  // keeps a crisp focus window under the pointer while dispersing surrounding edges into fine stippled particles.
  float circle = 1.0 - length((uv - uPointer) * vec2(1.0, 1.0 / aspect)) * 15.0;
  float pointerDistancePx = length((uv - uPointer) * uRectSize);
  float focusMask = smoothstep(14.0, 48.0, pointerDistancePx);
  float displacement = circle * snoise(gl_FragCoord.xy) * 0.0028 * uHover * focusMask;

  vec2 localUv = uv + vec2(displacement, -displacement);

  // Frame portrait cleanly on the right (desktop) or centered (mobile) without warping shape.
  float targetCenterX = mix(0.5, uFocusX, landscape);
  float drawHeight = mix(1.12, 1.26, landscape);
  float drawWidth = drawHeight * imgAspect / aspect;
  vec2 sampleUv = vec2(
    (localUv.x - targetCenterX) / drawWidth + 0.5,
    (localUv.y - mix(0.02, 0.01, landscape)) / drawHeight
  );

  float inside =
    step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
    step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);
  vec4 tex = texture(portrait, clamp(sampleUv, 0.0, 1.0));
  float alpha = tex.a * inside;
  vec3 straight = tex.rgb / max(tex.a, 0.001);
  float luma = dot(straight, vec3(0.299, 0.587, 0.114));
  float toned = clamp(mix(luma, luma * luma * (3.0 - 2.0 * luma), 0.24) * 1.02, 0.0, 1.0);

  float tone = mix(backdrop, toned, alpha);

  // Subtle bright gallery-paper veil over the text zone so resting credentials and hover bio stay effortlessly legible.
  float leftVeil = (1.0 - smoothstep(0.24, 0.56, uv.x)) * landscape;
  float lowVeil = smoothstep(0.48, 0.94, uv.y) * (1.0 - landscape);
  float hoverBioVeil = (1.0 - smoothstep(0.42, 0.78, uv.x)) * smoothstep(0.26, 0.56, uv.y) * landscape * 0.88 * uHover;
  float mobileHoverVeil = smoothstep(0.28, 0.62, uv.y) * (1.0 - landscape) * 0.9 * uHover;
  float veil = clamp(max(max(leftVeil * 0.92, lowVeil * 0.94), max(hoverBioVeil, mobileHoverVeil)), 0.0, 0.95);
  tone = mix(tone, backdrop + 0.008, veil);

  // Understated static cotton-paper tooth, subtle fiber, and fine mineral grain
  // so the portrait and card read as one unified matte monochrome print.
  float tooth = snoise(gl_FragCoord.xy * 0.055) * 0.0065;
  float fiber = snoise(gl_FragCoord.xy * vec2(0.014, 0.09)) * 0.004;
  float grain = (hash(gl_FragCoord.xy) - 0.5) * 0.024;
  tone = clamp(tone + tooth + fiber + grain, 0.0, 1.0);

  fragColor = vec4(vec3(tone), 1.0);
}`;

export type PortraitState = {
  x: number;
  y: number;
  hover: number;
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
  const uRectSize = gl.getUniformLocation(program, "uRectSize");
  const uImageSize = gl.getUniformLocation(program, "uImageSize");
  const uPointer = gl.getUniformLocation(program, "uPointer");
  const uHover = gl.getUniformLocation(program, "uHover");
  const uFocusX = gl.getUniformLocation(program, "uFocusX");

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
      gl.uniform2f(uRectSize, width, height);
    },
    draw(state: PortraitState) {
      gl.uniform2f(uPointer, state.x, state.y);
      gl.uniform1f(uHover, state.hover);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
