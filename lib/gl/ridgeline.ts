const columns = 440;
const rows = 144;
export const minTerrainAspect = 2.4;

const vertexShader = `#version 300 es
precision highp float;
layout(location = 0) in vec3 position;
uniform vec4 pointer;
uniform vec4 view;
out float depth;
out float level;
out float light;

void main() {
  float x = position.x;
  float y = position.y;
  float z = position.z;
  vec2 offset = (position.xy - pointer.xy) * vec2(view.z, 1.45);
  float pressure = pointer.z * exp(-dot(offset, offset) * 6.0);
  float wind = sin(11.0 * x + 9.0 * z + view.x) + .35 * sin(17.0 * x - 16.0 * z - view.x);
  float drift = (.45 - z) * (pointer.x - .5) * pointer.z;
  float arrival = 1.0 - view.y;
  float lift = pressure * mix(.058, .115, z) * (1.0 - smoothstep(.86, 1.0, y));
  x += .07 * drift + .012 * pressure * pointer.w + .003 * wind;
  y -= lift * (1.0 + .08 * wind) + wind * .003;
  y += arrival * (.26 + .38 * z + .08 * sin(6.28 * x));
  depth = z;
  level = y;
  light = pressure * .42;
  gl_Position = vec4((x - .5) * 2.0 * view.w, 1.0 - y * 2.0, .9 - z * 1.8, 1.0);
}`;

const fragmentShader = `#version 300 es
precision highp float;
in float depth;
in float level;
in float light;
uniform float density;
out vec4 color;

void main() {
  float row = depth * 106.0;
  vec2 normal = vec2(dFdx(row), dFdy(row));
  float gradient = max(.0001, length(normal));
  float distanceToLine = abs(fract(row + .5) - .5) / gradient;
  float line = 1.0 - smoothstep(max(0.0, .42 * density - .55), .42 * density + .55, distanceToLine);
  float facing = clamp(.65 - normal.x / gradient * .74, .16, 1.0);
  float clarity = 1.0 - smoothstep(.36, 1.2, gradient * density);
  float tone = mix(.15 / max(.55, gradient * density), line, clarity);
  float mist = smoothstep(.0, .28, depth) * .76 + .21;
  float edge = 1.0 - smoothstep(.75, 1.0, level);
  float ink = (.009 + tone * (facing * .86 + .2 + light)) * mist * edge;
  color = vec4(vec3(ink), 1.0);
}`;

function noise(x: number, z: number) {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const sample = (a: number, b: number) => {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) / 2147483648;
  };
  const dx = x - i;
  const dz = z - j;
  const u = dx * dx * (3 - 2 * dx);
  const v = dz * dz * (3 - 2 * dz);
  const near = sample(i, j) * (1 - u) + sample(i + 1, j) * u;
  const far = sample(i, j + 1) * (1 - u) + sample(i + 1, j + 1) * u;
  return near + v * (far - near);
}

const summits = [
  [-.06, .25, .28, .27, .52, .13],
  [.19, .29, .39, .28, .46, -.21],
  [.32, .23, .26, .21, .42, .18],
  [.51, .08, .19, .31, .42, .13],
  [.69, .35, .47, .34, .57, .32],
  [.85, .18, .30, .23, .49, -.19],
  [1.08, .38, .39, .34, .49, -.17],
  [.04, .73, .27, .32, .39, -.38],
  [.42, .68, .19, .32, .37, .32],
  [.91, .77, .28, .42, .4, .51],
];

function createSurface() {
  const positions = new Float32Array(rows * columns * 3);
  let offset = 0;
  for (let j = 0; j < rows; j++) {
    const z = j / (rows - 1);
    for (let i = 0; i < columns; i++) {
      const x = i / (columns - 1) * 1.12 - .06;
      const warped = x + .033 * noise(11 * x, 3 * z) + .009 * noise(24 * x, 7 * z);
      let altitude = 0;
      for (const [cx, cz, h, width, depth, lean] of summits) {
        const dx = (warped - cx + lean * (z - cz)) / width;
        const dz = (z - cz) / depth;
        const falloff = Math.max(0, 1 - Math.sqrt(dx * dx + dz * dz + .001));
        altitude = Math.max(altitude, h * falloff * falloff * (1.72 - .72 * falloff));
      }
      const roughness = noise(x * 17, z * 5) * .21 + noise(x * 39, z * 10) * .1
        + noise(x * 92, z * 18) * .043 + noise(x * 196, z * 46) * .016;
      positions[offset++] = x;
      positions[offset++] = .64 + z * .46 - altitude * (1 + roughness) - .033 * noise(x * 9, z * 3);
      positions[offset++] = z;
    }
  }
  return positions;
}

function createStrips(startColumn = 0, endColumn = columns - 1) {
  const span = endColumn - startColumn + 1;
  const strips = new Uint16Array((rows - 1) * (span * 2 + 1));
  let offset = 0;
  for (let j = 0; j < rows - 1; j++) {
    for (let i = startColumn; i <= endColumn; i++) {
      strips[offset++] = j * columns + i;
      strips[offset++] = (j + 1) * columns + i;
    }
    strips[offset++] = 0xffff;
  }
  return strips;
}

export type RidgeMotion = {
  x: number;
  y: number;
  strength: number;
  velocity: number;
  time: number;
  reveal: number;
};

export function createRidges(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, createSurface(), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const indices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  let startColumn = -1;
  let endColumn = -1;
  let indexCount = 0;
  let stageAspect = minTerrainAspect;
  let xScale = 1;

  const syncStrips = (nextStart: number, nextEnd: number) => {
    if (nextStart === startColumn && nextEnd === endColumn) return;
    startColumn = nextStart;
    endColumn = nextEnd;
    const strips = createStrips(startColumn, endColumn);
    indexCount = strips.length;
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, strips, gl.STATIC_DRAW);
  };
  syncStrips(0, columns - 1);

  const pointer = gl.getUniformLocation(program, "pointer");
  const view = gl.getUniformLocation(program, "view");
  const density = gl.getUniformLocation(program, "density");

  return {
    resize(width: number, height: number) {
      const ratio = Math.min(window.devicePixelRatio, 2, Math.sqrt(3_200_000 / (width * height)));
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(density, ratio);
      const stageWidth = Math.max(width, height * minTerrainAspect);
      xScale = stageWidth / width;
      stageAspect = stageWidth / height;
      const halfVisible = .5 / xScale + .08;
      const nextStart = Math.max(0, Math.floor(((.5 - halfVisible + .06) / 1.12) * (columns - 1)));
      const nextEnd = Math.min(columns - 1, Math.ceil(((.5 + halfVisible + .06) / 1.12) * (columns - 1)));
      syncStrips(nextStart, nextEnd);
    },
    draw(motion: RidgeMotion) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pointer, motion.x, motion.y, motion.strength, motion.velocity);
      gl.uniform4f(view, motion.time, motion.reveal, stageAspect, xScale);
      gl.drawElements(gl.TRIANGLE_STRIP, indexCount, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.deleteProgram(program);
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
    },
  };
}

export function drawStill(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const { width, height } = canvas;
  const surface = createSurface();
  context.lineWidth = width / 1800;
  context.fillStyle = "#000";
  for (let j = 0; j < rows; j += 2) {
    context.beginPath();
    context.moveTo(0, height);
    for (let i = 0; i < columns; i++) {
      const index = (j * columns + i) * 3;
      context.lineTo(width * surface[index], height * surface[index + 1]);
    }
    context.lineTo(width, height);
    context.fill();
    context.strokeStyle = `rgba(255,255,255,${.67 * Math.sin(Math.PI * j / rows)})`;
    context.stroke();
  }
}
