/** A Fourier term: frequency, real part, imaginary part. */
export type Term = [f: number, re: number, im: number];

export interface Series {
  center: [number, number];
  /** Sorted by amplitude, largest first. */
  terms: Term[];
}

export type Point = [number, number];

/** Points used to draw an outline. */
export const SAMPLES = 900;

const COS = new Float64Array(SAMPLES);
const SIN = new Float64Array(SAMPLES);
for (let i = 0; i < SAMPLES; i++) {
  COS[i] = Math.cos((2 * Math.PI * i) / SAMPLES);
  SIN[i] = Math.sin((2 * Math.PI * i) / SAMPLES);
}

/**
 * Outline drawn by the first `n` circles. A fractional `n` fades the last
 * circle in, which keeps the shape smooth while `n` animates.
 */
export function outline({ center, terms }: Series, n: number): Float64Array {
  const out = new Float64Array(SAMPLES * 2);
  const count = Math.min(Math.ceil(n), terms.length);
  for (let k = 0; k < SAMPLES; k++) {
    out[2 * k] = center[0];
    out[2 * k + 1] = center[1];
  }
  for (let i = 0; i < count; i++) {
    const [f, re, im] = terms[i];
    const w = Math.min(1, n - i);
    const step = ((f % SAMPLES) + SAMPLES) % SAMPLES;
    let j = 0;
    for (let k = 0; k < SAMPLES; k++) {
      out[2 * k] += w * (re * COS[j] - im * SIN[j]);
      out[2 * k + 1] += w * (re * SIN[j] + im * COS[j]);
      j += step;
      if (j >= SAMPLES) j -= SAMPLES;
    }
  }
  return out;
}

/** SVG path through the first `count` points of an outline. */
export function toPath(points: Float64Array, count = SAMPLES, close = true): string {
  if (count < 2) return "";
  let d = `M${points[0].toFixed(1)} ${points[1].toFixed(1)}L`;
  for (let k = 1; k < count; k++) {
    d += `${points[2 * k].toFixed(1)} ${points[2 * k + 1].toFixed(1)} `;
  }
  return close ? `${d}Z` : d;
}

/** Circles and the arm joining their centres at time `t` (0 to 1). */
export function arm({ center, terms }: Series, n: number, t: number) {
  let [x, y] = center;
  let circles = "";
  let line = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const count = Math.min(Math.ceil(n), terms.length);
  for (let i = 0; i < count; i++) {
    const [f, re, im] = terms[i];
    const w = Math.min(1, n - i);
    const r = w * Math.hypot(re, im);
    if (r > 3) {
      const a = r.toFixed(1);
      circles += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${a} ${a} 0 1 0 ${(2 * r).toFixed(1)} 0a${a} ${a} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
    }
    const c = Math.cos(2 * Math.PI * f * t);
    const s = Math.sin(2 * Math.PI * f * t);
    x += w * (re * c - im * s);
    y += w * (re * s + im * c);
    line += `L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return { circles, line, x, y };
}

export function strokeLength(points: Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return total;
}

/** Fourier series of a hand-drawn stroke, closed back to its start. */
export function analyse(stroke: Point[], keep = 240): Series {
  const n = 512;
  const closed = [...stroke, stroke[0]];
  const total = strokeLength(closed);
  const xs = new Float64Array(n);
  const ys = new Float64Array(n);
  let seg = 1;
  let before = 0;
  let len = Math.hypot(closed[1][0] - closed[0][0], closed[1][1] - closed[0][1]);
  for (let k = 0; k < n; k++) {
    const target = (total * k) / n;
    while (before + len < target && seg < closed.length - 1) {
      before += len;
      seg++;
      len = Math.hypot(closed[seg][0] - closed[seg - 1][0], closed[seg][1] - closed[seg - 1][1]);
    }
    const u = len ? (target - before) / len : 0;
    xs[k] = closed[seg - 1][0] + u * (closed[seg][0] - closed[seg - 1][0]);
    ys[k] = closed[seg - 1][1] + u * (closed[seg][1] - closed[seg - 1][1]);
  }

  let center: [number, number] = [0, 0];
  const terms: Term[] = [];
  for (let f = -n / 2; f < n / 2; f++) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < n; k++) {
      const a = (-2 * Math.PI * f * k) / n;
      const c = Math.cos(a);
      const s = Math.sin(a);
      re += xs[k] * c - ys[k] * s;
      im += xs[k] * s + ys[k] * c;
    }
    if (f === 0) center = [re / n, im / n];
    else terms.push([f, re / n, im / n]);
  }
  terms.sort((a, b) => Math.hypot(b[1], b[2]) - Math.hypot(a[1], a[2]));
  return { center, terms: terms.slice(0, keep) };
}
