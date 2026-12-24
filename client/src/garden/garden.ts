/**
 * A cherry blossom garden, generated in code: rolling grass, a petal-strewn
 * path, an avenue of trees and a clear sky. Colours are written straight to
 * the screen (no tone mapping), so the values below are what you see.
 */
import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type IUniform,
} from "three";

export interface Garden {
  /** Where the visitor stands on the path, 0 to 1. */
  setProgress(value: number): void;
  setMoving(value: boolean): void;
  /** A short burst of wind. */
  gust(): void;
  dispose(): void;
}

const SUN = new Vector3(-0.45, 0.75, 0.35).normalize();
const PATH_HALF = 0.85;

/** Small repeatable random generator, so the garden always grows the same. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const pathX = (z: number) => Math.sin(z * 0.085) * 2.2 + Math.sin(z * 0.031) * 1.6;

function height(x: number, z: number) {
  const side = Math.abs(x - pathX(z));
  return (
    0.22 * Math.sin(x * 0.21 + z * 0.13) +
    0.16 * Math.sin(z * 0.19 - x * 0.08) +
    smooth(2, 26, side) * 1.9
  );
}

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;

const HAZE = /* glsl */ `
  vec3 haze(vec3 c, float d) {
    return mix(c, vec3(0.80, 0.915, 1.0), 1.0 - exp(-pow(max(d - 8.0, 0.0) * 0.0135, 1.4)));
  }
`;

const WIND = /* glsl */ `
  vec2 wind(vec2 p, float t) {
    float g = sin(p.x * 0.35 + p.y * 0.22 + t * 1.1) * 0.6 + sin(p.x * 0.9 - p.y * 0.5 + t * 2.1) * 0.25;
    return vec2(g, g * 0.45);
  }
`;

/** Turns a signed distance into pixel coverage, so cut-out edges stay smooth. */
const COVER = /* glsl */ `
  float cover(float edge) { return clamp(edge / max(fwidth(edge), 0.0001) + 0.5, 0.0, 1.0); }
`;

/** The share of blossoms or blades drawn at a distance. Matches `share` below. */
const SHARE = /* glsl */ `
  uniform vec2 crowd;
  float share(float d) { return crowd.x * (1.0 - crowd.y * smoothstep(6.0, 42.0, d)); }
`;

const PETAL = /* glsl */ `
  ${COVER}
  float petal(vec2 p) {
    p.y += 0.1;
    float w = 0.62 * sqrt(max(0.0, 1.0 - p.y * p.y)) * (0.72 + 0.28 * p.y);
    float notch = smoothstep(0.0, 0.16, abs(p.x)) * 0.16 + 0.72;
    return cover(min(w - abs(p.x), notch - p.y));
  }
`;

// ---------------------------------------------------------------- textures

/** A sprig of five-petalled blossoms, drawn once and reused everywhere. */
function blossomTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  const random = seeded(11);

  const flower = (x: number, y: number, r: number, turn: number, tone: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(1, 0.82 + random() * 0.18);
    for (let i = 0; i < 5; i++) {
      c.save();
      c.rotate((i / 5) * Math.PI * 2);
      const g = c.createRadialGradient(0, 0, r * 0.05, 0, -r * 0.4, r);
      g.addColorStop(0, `rgb(${247 - tone} ${176 - tone} ${203 - tone})`);
      g.addColorStop(0.35, `rgb(${255 - tone} ${222 - tone} ${234 - tone})`);
      g.addColorStop(1, `rgb(${255 - tone} ${245 - tone} ${249 - tone})`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-r * 0.62, -r * 0.35, -r * 0.5, -r, -r * 0.12, -r);
      c.lineTo(0, -r * 0.86);
      c.lineTo(r * 0.12, -r);
      c.bezierCurveTo(r * 0.5, -r, r * 0.62, -r * 0.35, 0, 0);
      c.fill();
      c.strokeStyle = "rgb(226 140 175 / 0.35)";
      c.lineWidth = r * 0.02;
      c.stroke();
      c.restore();
    }
    c.strokeStyle = "rgb(196 62 112)";
    c.fillStyle = "rgb(250 214 120)";
    c.lineWidth = r * 0.03;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      const l = r * (0.24 + random() * 0.12);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      c.stroke();
      c.beginPath();
      c.arc(Math.cos(a) * l, Math.sin(a) * l, r * 0.04, 0, 7);
      c.fill();
    }
    c.restore();
  };

  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const d = 52 + i * 13;
    flower(
      256 + Math.cos(a) * d,
      256 + Math.sin(a) * d,
      78 + random() * 16,
      random() * 6,
      20 - i * 2,
    );
  }
  flower(250, 262, 104, 0.4, 0);

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  // The shader divides by alpha, which keeps petal edges free of a pale rim.
  texture.premultiplyAlpha = true;
  return texture;
}

// ------------------------------------------------------------------- trees

interface TreeShape {
  wood: BufferGeometry;
  /** x, y, z, size */
  bloom: Float32Array;
  /** normal x, y, z, and how far out in the crown */
  light: Float32Array;
}

function growTree(seed: number, count: number): TreeShape {
  const random = seeded(seed);
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const tips: { at: Vector3; r: number }[] = [];
  const RADIAL = 7;

  const ring = (at: Vector3, dir: Vector3, r: number) => {
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir);
    const start = position.length / 3;
    for (let i = 0; i < RADIAL; i++) {
      const a = (i / RADIAL) * Math.PI * 2;
      const n = new Vector3(Math.cos(a), 0, Math.sin(a)).applyQuaternion(q);
      const bump = 1 + (random() - 0.5) * 0.22;
      position.push(at.x + n.x * r * bump, at.y + n.y * r * bump, at.z + n.z * r * bump);
      normal.push(n.x, n.y, n.z);
    }
    return start;
  };

  const branch = (from: Vector3, dir: Vector3, length: number, r: number, depth: number) => {
    const steps = depth === 0 ? 6 : 4;
    const at = from.clone();
    const d = dir.clone();
    let previous = ring(at, d, r * (depth === 0 ? 1.45 : 1));
    for (let s = 1; s <= steps; s++) {
      d.x += (random() - 0.5) * 0.34;
      d.z += (random() - 0.5) * 0.34;
      d.y += depth > 1 ? -0.03 : 0.05;
      d.normalize();
      at.addScaledVector(d, length / steps);
      const next = ring(at, d, r * (1 - 0.42 * (s / steps)));
      // The outer twigs only place the blossoms; drawn, they poke out as loose sticks.
      for (let i = 0; depth < 3 && i < RADIAL; i++) {
        const j = (i + 1) % RADIAL;
        index.push(previous + i, next + i, previous + j, previous + j, next + i, next + j);
      }
      previous = next;
      if (depth >= 2) tips.push({ at: at.clone(), r: 0.34 + 0.09 * depth });
    }
    if (depth >= 4) return;
    const children = depth === 0 ? 4 : depth === 1 ? 3 : 2 + (random() > 0.6 ? 1 : 0);
    const turn = random() * 7;
    for (let i = 0; i < children; i++) {
      const a = turn + (i / children) * Math.PI * 2 + (random() - 0.5) * 0.7;
      const spread = depth === 0 ? 0.85 + random() * 0.25 : 0.55 + random() * 0.4;
      const out = new Vector3(Math.cos(a), 0, Math.sin(a));
      const child = d
        .clone()
        .multiplyScalar(Math.cos(spread))
        .addScaledVector(out, Math.sin(spread));
      child.y = Math.max(child.y, depth < 2 ? 0.3 : -0.12);
      branch(at, child.normalize(), length * (0.7 + random() * 0.16), r * 0.56, depth + 1);
    }
  };
  branch(new Vector3(0, -0.25, 0), new Vector3(0.12, 1, 0.05).normalize(), 2.25, 0.27, 0);

  const wood = new BufferGeometry();
  wood.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  wood.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  wood.setIndex(index);

  const middle = new Vector3();
  tips.forEach((t) => middle.add(t.at));
  middle.divideScalar(tips.length);

  const bloom = new Float32Array(count * 4);
  const light = new Float32Array(count * 4);
  const p = new Vector3();
  const n = new Vector3();
  const outward = new Vector3();
  for (let i = 0; i < count; i++) {
    const tip = tips[Math.floor(random() * tips.length)];
    n.set(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
    p.copy(tip.at).addScaledVector(n, tip.r * 0.92 * Math.sqrt(random()));
    p.y += 0.05;
    outward.copy(p).sub(middle);
    outward.y *= 1.5;
    const reach = Math.min(1, outward.length() / 3.2);
    n.multiplyScalar(0.75).addScaledVector(outward.normalize(), 0.9).normalize();
    bloom.set([p.x, p.y, p.z, 0.075 + random() * 0.065], i * 4);
    light.set([n.x, n.y, n.z, reach], i * 4);
  }
  return { wood, bloom, light };
}

/** x offset from the path, z, scale, turn. The first few frame the opening view. */
const TREES: [number, number, number, number][] = [
  [5.3, -5.6, 1.1, 0.6],
  [-13, -29, 1.1, 2.1],
  [6.0, -14, 1.1, 4.0],
  [-6, -31, 0.95, 5.2],
  [4.9, -23.5, 1.1, 1.2],
  [-5.2, -38, 1.05, 3.3],
  [5.4, -34, 1.05, 0.1],
  [-4.8, -39, 1.1, 2.8],
  [5.0, -43, 1.15, 5.6],
  [-5.6, -49, 1.1, 1.7],
  [6.4, -55, 1.2, 3.9],
  [-6.6, -61, 1.25, 0.9],
  [1.5, -70, 1.7, 2.4],
  [-22, -30, 1.2, 1.1],
  [14.5, -22, 1.2, 2.2],
  [-15, -31, 1.3, 4.4],
  [15, -38, 1.3, 0.5],
  [-15, -47, 1.2, 3.0],
  [16, -52, 1.3, 5.0],
  [-20, -62, 1.5, 2.0],
  [19, -68, 1.5, 1.0],
  [-11, -76, 1.5, 4.1],
  [12, -80, 1.6, 0.3],
];

// ------------------------------------------------------------------ garden

export function createGarden(canvas: HTMLCanvasElement, onReady: () => void): Garden {
  const small = window.innerWidth < 760;
  // The canvas is opaque: soft petal edges write alpha, which must not let the page through.
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!context) throw new Error("WebGL 2 is not available");
  const renderer = new WebGLRenderer({ canvas, context });
  const lowest = small ? 1.5 : 1;
  const ratio = Math.min(window.devicePixelRatio, small ? 2 : 1.75);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 400);
  const time: IUniform<number> = { value: 20 };
  const eye: IUniform<Vector3> = { value: new Vector3() };
  // How much is drawn overall, and how much of that is left out in the distance
  const crowd: IUniform<Vector2> = { value: new Vector2(1, small ? 0.7 : 0) };
  const share = (d: number) => crowd.value.x * (1 - crowd.value.y * smooth(6, 42, d));
  /** Instances are in random order, so drawing only the first few thins them evenly. */
  const crowds: { shape: InstancedBufferGeometry; at: Vector3; full: number }[] = [];
  const random = seeded(4);
  const trash: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(thing: T) => {
    trash.push(thing);
    return thing;
  };

  const planted = TREES.map(([dx, z, s, turn]) => {
    const x = pathX(z) + dx;
    return { x, z, s, turn, y: height(x, z) };
  });
  const shadeAt = (x: number, z: number) => {
    let shade = 0;
    for (const t of planted) {
      const d = Math.hypot(x - t.x - 0.9, z - t.z + 0.5) / (3.6 * t.s);
      shade = Math.max(shade, 1 - smooth(0.45, 1.05, d));
    }
    return shade;
  };

  // Sky
  const sky = new Mesh(
    keep(new SphereGeometry(300, 32, 24)),
    keep(
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        uniforms: { sun: { value: SUN } },
        vertexShader: `varying vec3 d;
          void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec3 d; uniform vec3 sun;
          void main() {
            vec3 v = normalize(d);
            float h = max(v.y, 0.0);
            vec3 c = mix(vec3(0.78, 0.92, 1.0), vec3(0.25, 0.58, 0.93), smoothstep(0.0, 0.17, h));
            c = mix(c, vec3(0.12, 0.43, 0.85), smoothstep(0.14, 0.6, h));
            c += vec3(1.0, 0.95, 0.85) * pow(max(dot(v, sun), 0.0), 12.0) * 0.22;
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    ),
  );
  sky.renderOrder = -2;
  scene.add(sky);

  // Distant hills
  for (const [z, tall, near, far, phase] of [
    [-190, 30, "#a9d3ee", "#c3e2f5", 3],
    [-150, 17, "#8cc7b4", "#b5dfd8", 8],
    [-115, 8.5, "#79bf6d", "#a5d89b", 5],
  ] as const) {
    const g = keep(new PlaneGeometry(520, 60, 160, 1));
    const at = g.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i);
      const top =
        tall * (0.62 + 0.24 * Math.sin(x * 0.021 + phase) + 0.14 * Math.sin(x * 0.057 + phase * 2));
      at.setY(i, at.getY(i) > 0 ? top : -20);
    }
    const hill = new Mesh(
      g,
      keep(
        new ShaderMaterial({
          uniforms: {
            a: { value: new Color(near).convertLinearToSRGB() },
            b: { value: new Color(far).convertLinearToSRGB() },
            tall: { value: tall },
          },
          vertexShader: `varying float y;
            void main() { y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `varying float y; uniform vec3 a, b; uniform float tall;
            void main() { gl_FragColor = vec4(mix(b, a, clamp(y / tall, 0.0, 1.0)), 1.0); }`,
        }),
      ),
    );
    hill.position.z = z;
    hill.frustumCulled = false;
    scene.add(hill);
  }

  // Ground
  {
    const g = keep(new PlaneGeometry(150, 150, 150, 220));
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -58);
    const at = g.attributes.position;
    const info = new Float32Array(at.count * 2);
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i);
      const z = at.getZ(i);
      at.setY(i, height(x, z));
      info[i * 2] = x;
      info[i * 2 + 1] = shadeAt(x, z);
    }
    g.setAttribute("info", new BufferAttribute(info, 2));
    scene.add(
      new Mesh(
        g,
        keep(
          new ShaderMaterial({
            uniforms: { eye },
            vertexShader: `attribute vec2 info; varying vec2 i; varying vec3 w;
              void main() { i = info; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
            fragmentShader: `varying vec2 i; varying vec3 w; uniform vec3 eye; ${NOISE} ${HAZE}
              void main() {
                float side = w.x - (sin(w.z * 0.085) * 2.2 + sin(w.z * 0.031) * 1.6);
                float n = noise(w.xz * 0.7) * 0.6 + noise(w.xz * 3.1) * 0.4;
                vec3 grass = mix(vec3(0.25, 0.52, 0.17), vec3(0.42, 0.68, 0.24), n);
                float fine = noise(w.xz * 22.0);
                vec3 path = mix(vec3(0.86, 0.77, 0.66), vec3(0.95, 0.88, 0.79), fine * 0.6 + n * 0.4);
                float drift = smoothstep(0.42, 0.75, noise(w.xz * 1.7 + 9.0));
                path = mix(path, vec3(0.98, 0.80, 0.87), drift * 0.55);
                float edge = smoothstep(0.72, 1.02, abs(side) + (n - 0.5) * 0.35);
                vec3 c = mix(path, grass, edge);
                float dapple = smoothstep(0.35, 0.62, noise(w.xz * 2.3) * 0.65 + noise(w.xz * 6.0) * 0.35);
                c *= 1.0 - i.y * (0.36 - 0.24 * dapple);
                c = mix(c, c * vec3(0.93, 0.96, 1.08), i.y * 0.6);
                gl_FragColor = vec4(haze(c, distance(w, eye)), 1.0);
              }`,
          }),
        ),
      ),
    );
  }

  // Grass, in patches so that whatever is out of view is skipped
  {
    const blade = keep(new BufferGeometry());
    blade.setAttribute(
      "position",
      new BufferAttribute(
        new Float32Array([-1, 0, 0, 1, 0, 0, -0.75, 0.45, 0, 0.75, 0.45, 0, 0, 1, 0]),
        3,
      ),
    );
    blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    const material = keep(
      new ShaderMaterial({
        side: DoubleSide,
        uniforms: { time, eye, crowd },
        vertexShader: `
          attribute vec4 root; attribute vec4 form; uniform float time; uniform vec3 eye;
          varying vec3 vColor; varying float vDist; ${NOISE} ${WIND} ${SHARE}
          void main() {
            float h = position.y;
            float tall = form.y;
            vec2 side = vec2(cos(form.x), sin(form.x));
            vec3 p = root.xyz;
            float far = distance(p, eye);
            p.xz += side * position.x * form.z * (1.0 + far * 0.045) * inversesqrt(share(far));
            vec2 lean = vec2(-side.y, side.x) * (0.25 + 0.35 * form.w) + wind(root.xz, time) * 0.32;
            p.xz += lean * h * h * tall;
            p.y += h * tall * (1.0 - 0.16 * dot(lean, lean) * h);
            float patchy = noise(root.xz * 0.45);
            vec3 low = mix(vec3(0.17, 0.41, 0.12), vec3(0.22, 0.50, 0.17), patchy);
            vec3 tip = mix(vec3(0.50, 0.78, 0.24), vec3(0.74, 0.90, 0.38), patchy * 0.7 + form.w * 0.3);
            vColor = mix(low, tip, h * (0.8 + 0.2 * form.w));
            vColor *= 1.0 - root.w * 0.27;
            vDist = far;
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `varying vec3 vColor; varying float vDist; ${HAZE}
          void main() { gl_FragColor = vec4(haze(vColor, vDist), 1.0); }`,
      }),
    );
    const strips = 12;
    const each = Math.floor((small ? 85000 : 190000) / strips);
    const start = 7;
    const length = 84 / strips;
    for (let s = 0; s < strips; s++) {
      // Left and right of the path, near and far from it
      const patches = [0, 1, 2, 3].map(() => ({ root: [] as number[], form: [] as number[] }));
      const mid = start - (s + 0.5) * length;
      for (let i = 0; i < each; i++) {
        const z = start - (s + random()) * length;
        const away = PATH_HALF * (0.86 + random() * 0.2) + random() ** 1.9 * 19;
        const left = random() < 0.5;
        const x = pathX(z) + (left ? -away : away);
        const trim = 0.45 + 0.55 * smooth(PATH_HALF, PATH_HALF + 1, away);
        const patch = patches[(left ? 0 : 1) + (away < 5 ? 0 : 2)];
        patch.root.push(x, height(x, z) - 0.02, z, shadeAt(x, z));
        patch.form.push(
          random() * Math.PI,
          (0.17 + random() * 0.25) * trim,
          0.011 + random() * 0.012,
          random(),
        );
      }
      patches.forEach(({ root, form }, i) => {
        const g = keep(new InstancedBufferGeometry());
        g.index = blade.index;
        g.setAttribute("position", blade.attributes.position);
        g.setAttribute("root", new InstancedBufferAttribute(new Float32Array(root), 4));
        g.setAttribute("form", new InstancedBufferAttribute(new Float32Array(form), 4));
        const x = pathX(mid) + (i % 2 ? 1 : -1) * (i < 2 ? 2.9 : 12.5);
        const at = new Vector3(x, height(x, mid), mid);
        g.boundingSphere = new Sphere(at, i < 2 ? 5.5 : 9.5);
        crowds.push({ shape: g, at: new Vector3(pathX(mid), 0, mid), full: root.length / 4 });
        scene.add(new Mesh(g, material));
      });
    }
  }

  const quad = keep(new PlaneGeometry(2, 2));

  // Trees
  {
    const full = small ? 14000 : 21000;
    const shapes = [7, 21, 38].map((seed) => growTree(seed, full));
    shapes.forEach((s) => keep(s.wood));
    const bark = keep(
      new ShaderMaterial({
        uniforms: { eye, sun: { value: SUN } },
        vertexShader: `varying vec3 n; varying vec3 w; varying vec3 l;
          void main() {
            l = position;
            n = normalize(mat3(modelMatrix) * normal);
            vec4 p = modelMatrix * vec4(position, 1.0);
            w = p.xyz;
            gl_Position = projectionMatrix * viewMatrix * p;
          }`,
        fragmentShader: `varying vec3 n; varying vec3 w; varying vec3 l; uniform vec3 eye, sun; ${NOISE} ${HAZE}
          void main() {
            float grain = noise(vec2(atan(l.z, l.x) * 5.0, l.y * 14.0)) * 0.6 + noise(l.xy * 26.0) * 0.4;
            vec3 c = mix(vec3(0.25, 0.165, 0.16), vec3(0.50, 0.375, 0.35), grain);
            c *= 0.55 + 0.75 * (dot(normalize(n), sun) * 0.5 + 0.5);
            c = mix(c, vec3(0.62, 0.42, 0.48), 0.12);
            gl_FragColor = vec4(haze(c, distance(w, eye)), 1.0);
          }`,
      }),
    );
    const petals = keep(
      new ShaderMaterial({
        alphaToCoverage: true,
        uniforms: { time, eye, crowd, sun: { value: SUN }, map: { value: keep(blossomTexture()) } },
        vertexShader: `
          attribute vec4 bloom; attribute vec4 light; uniform float time; uniform vec3 eye, sun;
          varying vec2 vUv; varying vec3 vTint; varying float vDist; ${WIND} ${SHARE}
          void main() {
            float r = fract(bloom.x * 91.7 + bloom.z * 47.3);
            float a = r * 6.283;
            vec4 w = modelMatrix * vec4(bloom.xyz, 1.0);
            vec2 g = wind(w.xz + w.y, time) * 0.045;
            w.xz += g;
            w.y += g.x * 0.4;
            vDist = distance(w.xyz, eye);
            vec4 v = viewMatrix * w;
            vec2 corner = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
            corner.y *= 0.8 + 0.2 * r;
            float drawn = share(distance(modelMatrix[3].xyz, eye));
            v.xy += corner * bloom.w * (1.0 + vDist * 0.022) * pow(drawn, -0.4);
            v.z += (r - 0.5) * 0.1;
            vec3 n = normalize(mat3(modelMatrix) * light.xyz);
            float lit = clamp(dot(n, sun) * 0.62 + 0.5, 0.0, 1.0);
            vTint = mix(vec3(0.90, 0.62, 0.76), vec3(0.99, 0.82, 0.89), smoothstep(0.05, 0.5, lit));
            vTint = mix(vTint, vec3(1.0, 0.975, 0.985), smoothstep(0.45, 0.95, lit));
            vTint *= 0.86 + 0.14 * light.w;
            vTint += (r - 0.5) * 0.05;
            vUv = uv;
            gl_Position = projectionMatrix * v;
          }`,
        fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vTint; varying float vDist; ${HAZE} ${COVER}
          void main() {
            vec4 t = texture2D(map, vUv);
            float a = cover(t.a - 0.42);
            if (a <= 0.0) discard;
            vec3 c = t.rgb / max(t.a, 0.01);
            c = mix(vec3(1.0, 0.93, 0.955), c, 0.85) * vTint * 1.04;
            gl_FragColor = vec4(haze(c, vDist * 0.9), a);
          }`,
      }),
    );
    planted.forEach((t, i) => {
      const shape = shapes[i % shapes.length];
      const side = Math.abs(TREES[i][0]);
      const share = i < 3 ? 1 : side > 10 ? 0.3 : 0.6;
      const n = Math.floor(full * share);
      const bloom = shape.bloom.slice(0, n * 4);
      if (share < 1) for (let k = 3; k < bloom.length; k += 4) bloom[k] *= share < 0.5 ? 1.7 : 1.25;
      const g = keep(new InstancedBufferGeometry());
      g.index = quad.index;
      g.setAttribute("position", quad.attributes.position);
      g.setAttribute("uv", quad.attributes.uv);
      g.setAttribute("bloom", new InstancedBufferAttribute(bloom, 4));
      g.setAttribute("light", new InstancedBufferAttribute(shape.light.slice(0, n * 4), 4));
      g.boundingSphere = new Sphere(new Vector3(0, 4, 0), 7);
      crowds.push({ shape: g, at: new Vector3(t.x, t.y, t.z), full: n });
      for (const m of [new Mesh(shape.wood, bark), new Mesh(g, petals)]) {
        m.position.set(t.x, t.y, t.z);
        m.rotation.y = t.turn;
        m.scale.setScalar(t.s);
        scene.add(m);
      }
    });
  }

  // Petals lying on the ground
  {
    const n = small ? 6500 : 15000;
    const root = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const t = planted[Math.floor(random() * 13)];
      let x: number;
      let z: number;
      if (random() < 0.45) {
        z = 5 - random() * 76;
        x = pathX(z) + (random() + random() - 1) * 1.15;
      } else {
        const a = random() * 7;
        const d = Math.sqrt(random()) * 4.4;
        x = t.x + Math.cos(a) * d;
        z = t.z + Math.sin(a) * d;
      }
      const onPath = Math.abs(x - pathX(z)) < PATH_HALF;
      root.set([x, height(x, z) + (onPath ? 0.025 : 0.1 + random() * 0.16), z, random()], i * 4);
    }
    const g = keep(new InstancedBufferGeometry());
    g.index = quad.index;
    g.setAttribute("position", quad.attributes.position);
    g.setAttribute("root", new InstancedBufferAttribute(root, 4));
    const fallen = new Mesh(
      g,
      keep(
        new ShaderMaterial({
          side: DoubleSide,
          alphaToCoverage: true,
          uniforms: { eye },
          vertexShader: `attribute vec4 root; uniform vec3 eye; varying vec2 p; varying float d; varying float r;
            void main() {
              r = root.w;
              p = position.xy;
              float a = r * 40.0;
              vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy * (0.024 + 0.014 * r);
              vec3 w = root.xyz + vec3(q.x, sin(r * 90.0) * q.y * 0.5, q.y);
              d = distance(w, eye);
              gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
            }`,
          fragmentShader: `varying vec2 p; varying float d; varying float r; ${HAZE} ${PETAL}
            void main() {
              float a = petal(p);
              if (a <= 0.0) discard;
              gl_FragColor = vec4(haze(mix(vec3(0.98, 0.72, 0.83), vec3(1.0, 0.93, 0.96), r), d), a);
            }`,
        }),
      ),
    );
    fallen.frustumCulled = false;
    scene.add(fallen);
  }

  // Petals in the air
  {
    const n = small ? 130 : 340;
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < seed.length; i++) seed[i] = random();
    const g = keep(new InstancedBufferGeometry());
    g.index = quad.index;
    g.setAttribute("position", quad.attributes.position);
    g.setAttribute("seed", new InstancedBufferAttribute(seed, 4));
    const falling = new Mesh(
      g,
      keep(
        new ShaderMaterial({
          side: DoubleSide,
          alphaToCoverage: true,
          uniforms: { time, eye },
          vertexShader: `attribute vec4 seed; uniform float time; uniform vec3 eye;
            varying vec2 p; varying float s; varying float shade;
            mat3 turn(vec3 a) {
              vec3 c = cos(a), z = sin(a);
              return mat3(c.y * c.z, c.y * z.z, -z.y,
                          z.x * z.y * c.z - c.x * z.z, z.x * z.y * z.z + c.x * c.z, z.x * c.y,
                          c.x * z.y * c.z + z.x * z.z, c.x * z.y * z.z - z.x * c.z, c.x * c.y);
            }
            void main() {
              float t = time * (0.75 + seed.w * 0.5);
              vec3 box = vec3(16.0, 7.5, 18.0);
              vec3 w = seed.xyz * box;
              w += vec3(t * 0.55 + sin(t * 1.3 + seed.x * 20.0) * 0.4, -t * 0.42, sin(t * 0.9 + seed.y * 20.0) * 0.4);
              vec3 low = eye + vec3(-8.0, -1.9, -19.5);
              w = low + mod(w - low, box);
              mat3 m = turn(vec3(t * 1.7 + seed.x * 9.0, t * 1.2 + seed.y * 9.0, t * 0.8));
              float size = 0.036 + seed.z * 0.022;
              shade = 0.84 + 0.16 * abs(m[2].y);
              p = position.xy;
              s = seed.w;
              vec3 leaf = vec3(position.xy * size, position.x * position.x * size * 0.4);
              gl_Position = projectionMatrix * viewMatrix * vec4(w + m * leaf, 1.0);
            }`,
          fragmentShader: `varying vec2 p; varying float s; varying float shade; ${PETAL}
            void main() {
              float a = petal(p);
              if (a <= 0.0) discard;
              vec3 c = mix(vec3(0.99, 0.70, 0.82), vec3(1.0, 0.92, 0.955), clamp(s * 0.6 + p.y * 0.3 + 0.3, 0.0, 1.0));
              gl_FragColor = vec4(c * shade, a);
            }`,
        }),
      ),
    );
    falling.frustumCulled = false;
    scene.add(falling);
  }

  // ---------------------------------------------------------------- moving

  let target = 0;
  let progress = 0;
  let moving = true;
  let frame = 0;
  let last = 0;
  // Frame pacing, measured in windows of 45 frames once the page has settled
  let frames = -90;
  let spent = 0;
  let before = 0;
  let settled = false;
  let breeze = 1;
  let ready = false;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const look = new Vector3();

  const place = () => {
    const z = 4.5 - progress * 55;
    const x = pathX(z);
    const ahead = z - 9;
    const portrait = camera.aspect < 0.8;
    // At the start, look up a little: the sky is where the name goes.
    const lift = (1 - smooth(0, 0.16, progress)) * (portrait ? 1.5 : 0.85);
    camera.position.set(x + pointer.sx * 0.35, height(x, z) + 1.5 - pointer.sy * 0.12, z);
    look.set(
      pathX(ahead) * 0.75 + x * 0.25 + (portrait ? 0.2 : -0.9) + pointer.sx * 0.5,
      height(x, z) + (portrait ? 4.1 : 3.35) - progress * 0.3 + lift,
      ahead,
    );
    camera.lookAt(look);
    eye.value.copy(camera.position);
    sky.position.copy(camera.position);
    for (const { shape, at, full } of crowds) {
      shape.instanceCount = Math.ceil(full * share(at.distanceTo(eye.value)));
    }
  };

  /**
   * Draws less, at a lower resolution, if this device cannot keep up. If that
   * does not make frames faster, the browser is holding the frame rate down (as
   * phones do to save battery), so the fuller picture comes back.
   */
  const pace = (average: number) => {
    frames = spent = 0;
    if (before) {
      settled = true;
      if (average > before * 0.85) {
        crowd.value.x = 1;
        renderer.setPixelRatio(ratio);
      }
    } else if (average > (small ? 20 : 30)) {
      before = average;
      if (small) crowd.value.x = 0.6;
      renderer.setPixelRatio(Math.min(ratio, lowest));
    }
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 62 : 50;
    camera.updateProjectionMatrix();
    // Resizing clears the canvas, so repaint now instead of on the next frame.
    if (ready) {
      place();
      renderer.render(scene, camera);
    }
    ask();
  };

  const draw = (now: number) => {
    frame = 0;
    // On 120 Hz phones, draw every other frame.
    if (small && last && now - last < 10) return ask();
    const gap = last ? now - last : 16;
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    if (ready && moving && !settled && gap < 200) {
      if (++frames > 0) spent += gap;
      if (frames === 45) pace(spent / frames);
    }
    breeze += (1 - breeze) * Math.min(1, dt * 0.9);
    if (moving) time.value += dt * breeze;
    progress += (target - progress) * (moving ? 1 - Math.exp(-dt * 4) : 1);
    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;
    place();
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
    if (moving) ask();
  };

  function ask() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !moving) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onVisible = () => {
    last = 0;
    ask();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", onVisible);

  return {
    setProgress(value) {
      target = value;
      ask();
    },
    setMoving(value) {
      moving = value;
      last = 0;
      ask();
    },
    gust() {
      breeze = 7;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisible);
      trash.reverse().forEach((t) => t.dispose());
    },
  };
}
