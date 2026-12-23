import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "./Nav.module.css";

const LINKS = ["About", "Experience", "Education", "Projects", "Research", "Contact"];

interface Props {
  /** Whether the garden is moving. Null until it has loaded. */
  breeze: boolean | null;
  onBreeze: () => void;
}

export default function Nav({ breeze, onBreeze }: Props) {
  const { pathname } = useLocation();
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
    if (pathname !== "/") {
      setActive(pathname.startsWith("/projects") ? "projects" : "");
      return;
    }
    const update = () => {
      const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
      const line = window.innerHeight * 0.45;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const current = atEnd
        ? sections.at(-1)
        : sections.findLast((s) => s.getBoundingClientRect().top <= line);
      setActive(current?.id ?? "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <header ref={headerRef} className={styles.header}>
      <nav className={styles.nav} aria-label="Main">
        <Link to="/" className={styles.name}>
          Parth Pancholi
        </Link>
        <button
          type="button"
          className={styles.breeze}
          hidden={breeze === null}
          onClick={onBreeze}
          aria-label={breeze ? "Pause the breeze" : "Start the breeze"}
          title={breeze ? "Pause the breeze" : "Start the breeze"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={breeze ? "M8 6v12M16 6v12" : "M8 5.500 18 12 8 18.500Z"} />
          </svg>
        </button>
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <ul id="nav-links" className={styles.links} data-open={open || undefined}>
          {LINKS.map((label) => {
            const id = label.toLowerCase();
            return (
              <li key={id}>
                <Link
                  to={`/#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
