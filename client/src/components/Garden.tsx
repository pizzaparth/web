import { useEffect, useRef, useState } from "react";
import type { Garden as GardenScene } from "../garden/garden";
import styles from "./Garden.module.css";

/** Sends a burst of wind through the garden. */
export const gust = () => window.dispatchEvent(new Event("garden:gust"));

/**
 * The garden behind every page. A still picture shows first, and stays if
 * WebGL is missing. Scrolling walks the visitor along the path.
 */
export default function Garden({ moving, onReady }: { moving: boolean; onReady: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gardenRef = useRef<GardenScene | null>(null);
  const movingRef = useRef(moving);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let gone = false;
    const walk = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      gardenRef.current?.setProgress(room > 0 ? Math.min(1, window.scrollY / room) : 0);
    };
    const blow = () => gardenRef.current?.gust();

    import("../garden/garden")
      .then(({ createGarden }) => {
        if (gone || !canvasRef.current) return;
        gardenRef.current = createGarden(canvasRef.current, () => {
          setReady(true);
          onReady();
        });
        gardenRef.current.setMoving(movingRef.current);
        walk();
      })
      .catch(() => {
        // No WebGL: the still picture stays in place.
      });

    const size = new ResizeObserver(walk);
    size.observe(document.body);
    window.addEventListener("scroll", walk, { passive: true });
    window.addEventListener("garden:gust", blow);
    return () => {
      gone = true;
      size.disconnect();
      window.removeEventListener("scroll", walk);
      window.removeEventListener("garden:gust", blow);
      gardenRef.current?.dispose();
      gardenRef.current = null;
    };
  }, [onReady]);

  useEffect(() => {
    movingRef.current = moving;
    gardenRef.current?.setMoving(moving);
  }, [moving]);

  return (
    <div className={styles.garden} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} data-ready={ready || undefined} />
    </div>
  );
}
