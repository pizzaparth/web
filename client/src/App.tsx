import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import Garden from "./components/Garden";
import Nav from "./components/Nav";
import { ContentProvider } from "./content";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Project from "./pages/Project";
import Projects from "./pages/Projects";

/** Follows #links, starts new pages at the top, leaves back and forward to the browser. */
function useScroll() {
  const { pathname, hash, key } = useLocation();
  const kind = useNavigationType();

  useEffect(() => {
    // A link opened from elsewhere lands on its section at once. Clicks glide there.
    const behavior = kind === "PUSH" ? "auto" : "instant";
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior });
    else if (kind !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key, kind]);
}

export default function App() {
  useScroll();
  const [moving, setMoving] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <ContentProvider>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Garden moving={moving} onReady={onReady} />
      <Nav breeze={ready ? moving : null} onBreeze={() => setMoving(!moving)} />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<Project />} />
          <Route path="/project" element={<Navigate to="/projects" replace />} />
          <Route path="/about" element={<Navigate to="/#about" replace />} />
          <Route path="/contact" element={<Navigate to="/#contact" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </ContentProvider>
  );
}
