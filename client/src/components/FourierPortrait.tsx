import { useCallback, useEffect, useRef, useState } from "react";
import portraitData from "../garden/portrait.json";
import {
  SAMPLES,
  analyse,
  arm,
  outline,
  strokeLength,
  toPath,
  type Point,
  type Series,
} from "../garden/fourier";
import styles from "./FourierPortrait.module.css";

const PORTRAIT = portraitData as unknown as Series;
const WIDTH = 1254;
const HEIGHT = 1010;
const MAX = 200;
const START = 2;
const REST = 120;
const LAP_MS = 6000;
const GROW_MS = 4200;
const MIN_STROKE = 250;

/** The first paint, before any script runs. */
const FIRST_PATH = toPath(outline(PORTRAIT, START));

/** The slider is logarithmic: early circles change the shape the most. */
const toCount = (v: number) => Math.round(MAX ** (v / 100));
const toSlider = (n: number) => (Math.log(n) / Math.log(MAX)) * 100;

type Mode = "portrait" | "drawing" | "drawn";

export default function FourierPortrait() {
  const svgRef = useRef<SVGSVGElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const shapeRef = useRef<SVGPathElement>(null);
  const traceRef = useRef<SVGPathElement>(null);
  const circlesRef = useRef<SVGPathElement>(null);
  const armRef = useRef<SVGPathElement>(null);
  const penRef = useRef<SVGCircleElement>(null);
  const sketchRef = useRef<SVGPathElement>(null);

  const seriesRef = useRef<Series>(PORTRAIT);
  const countRef = useRef(START);
  const frameRef = useRef(0);
  const strokeRef = useRef<Point[] | null>(null);

  const [count, setCount] = useState(START);
  const [mode, setMode] = useState<Mode>("portrait");
  const [message, setMessage] = useState("");

  const paint = useCallback((n: number, t: number | null) => {
    const points = outline(seriesRef.current, n);
    const full = toPath(points);
    clipRef.current?.setAttribute("d", full);
    shapeRef.current?.setAttribute("d", full);
    const moving = t !== null;
    traceRef.current?.setAttribute(
      "d",
      moving ? toPath(points, Math.ceil(t * SAMPLES), false) : full,
    );
    svgRef.current?.toggleAttribute("data-moving", moving);
    if (moving) {
      const a = arm(seriesRef.current, n, t);
      circlesRef.current?.setAttribute("d", a.circles);
      armRef.current?.setAttribute("d", a.line);
      penRef.current?.setAttribute("cx", a.x.toFixed(1));
      penRef.current?.setAttribute("cy", a.y.toFixed(1));
    }
  }, []);

  /** One lap of the pen. With `growTo`, circles are added on the way. */
  const run = useCallback(
    (growTo?: number) => {
      cancelAnimationFrame(frameRef.current);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (growTo) countRef.current = growTo;
        setCount(countRef.current);
        paint(countRef.current, null);
        return;
      }
      const from = growTo ? START : countRef.current;
      const began = performance.now();
      const tick = (now: number) => {
        const ms = Math.max(0, now - began);
        if (growTo) {
          const p = Math.min(1, ms / GROW_MS);
          const n = from * (growTo / from) ** p;
          countRef.current = p === 1 ? growTo : n;
          setCount(Math.round(countRef.current));
        }
        if (ms >= LAP_MS) {
          paint(countRef.current, null);
          return;
        }
        paint(countRef.current, ms / LAP_MS);
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    },
    [paint],
  );

  useEffect(() => {
    run(REST);
    return () => cancelAnimationFrame(frameRef.current);
  }, [run]);

  const changeCount = (value: number) => {
    cancelAnimationFrame(frameRef.current);
    const n = toCount(value);
    countRef.current = n;
    setCount(n);
    paint(n, null);
  };

  const startDrawing = () => {
    cancelAnimationFrame(frameRef.current);
    svgRef.current?.removeAttribute("data-moving");
    sketchRef.current?.setAttribute("d", "");
    setMessage("Draw a shape above in one stroke");
    setMode("drawing");
    svgRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  const showPortrait = useCallback(() => {
    strokeRef.current = null;
    seriesRef.current = PORTRAIT;
    setMessage("");
    setMode("portrait");
    run(REST);
  }, [run]);

  useEffect(() => {
    if (mode !== "drawing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") showPortrait();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mode, showPortrait]);

  const locate = (e: React.PointerEvent): Point | null => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    return [p.x, p.y];
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode !== "drawing" || !e.isPrimary) return;
    const p = locate(e);
    if (!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    strokeRef.current = [p];
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const stroke = strokeRef.current;
    if (mode !== "drawing" || !stroke || !e.isPrimary) return;
    const p = locate(e);
    if (!p) return;
    stroke.push(p);
    sketchRef.current?.setAttribute(
      "d",
      `M${stroke.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`,
    );
  };

  const onPointerUp = () => {
    const stroke = strokeRef.current;
    strokeRef.current = null;
    if (mode !== "drawing" || !stroke) return;
    if (strokeLength(stroke) < MIN_STROKE) {
      sketchRef.current?.setAttribute("d", "");
      setMessage("That stroke was too short. Draw a longer one.");
      return;
    }
    seriesRef.current = analyse(stroke);
    setMessage("Your drawing, rebuilt from circles");
    setMode("drawn");
    run(REST);
  };

  const circles = count === 1 ? "1 circle" : `${count} circles`;

  return (
    <>
      <div className={styles.stage}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={styles.svg}
          data-mode={mode}
          role="img"
          aria-label={
            mode === "portrait"
              ? "Portrait of Parth Pancholi, smiling, in a black T-shirt. Its outline is drawn by a chain of rotating circles."
              : "Drawing area"
          }
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <defs>
            <clipPath id="fourier-clip">
              <path ref={clipRef} d={FIRST_PATH} />
            </clipPath>
          </defs>
          <image
            className={styles.photo}
            href="/portrait.webp"
            width={WIDTH}
            height={HEIGHT}
            clipPath="url(#fourier-clip)"
          />
          <path ref={shapeRef} className={styles.shape} d="" />
          <path ref={traceRef} className={styles.trace} d="" />
          <g className={styles.machine}>
            <path ref={circlesRef} className={styles.circles} />
            <path ref={armRef} className={styles.arm} />
            <circle ref={penRef} r="13" className={styles.pen} />
          </g>
          <path ref={sketchRef} className={styles.sketch} />
        </svg>
      </div>

      <div className={styles.bar}>
        <p className={styles.explain} aria-live="polite">
          {message || "A chain of circles draws this outline. Fewer circles, rougher shape."}
        </p>
        <label className={styles.slider}>
          <span className={styles.count}>{circles}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={toSlider(count)}
            aria-label="Number of circles"
            aria-valuetext={circles}
            disabled={mode === "drawing"}
            onChange={(e) => changeCount(Number(e.target.value))}
          />
        </label>
        <div className={styles.actions}>
          {mode !== "drawing" && (
            <button type="button" className={styles.action} onClick={() => run()}>
              Replay
            </button>
          )}
          {mode !== "drawing" && (
            <button type="button" className={styles.action} onClick={startDrawing}>
              {mode === "drawn" ? "Draw again" : "Draw your own"}
            </button>
          )}
          {mode !== "portrait" && (
            <button type="button" className={styles.action} onClick={showPortrait}>
              Back to portrait
            </button>
          )}
        </div>
      </div>
    </>
  );
}
