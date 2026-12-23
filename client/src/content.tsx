import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { hasApi } from "./api";
import { content as bundled, type SiteContent } from "../../shared/content";

const ContentContext = createContext<SiteContent>(bundled);

/**
 * The page paints at once with the copy it was built with, then takes the
 * latest version from MongoDB. If the API is down, visitors notice nothing.
 */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(bundled);

  useEffect(() => {
    if (!hasApi) return;
    const abort = new AbortController();
    fetch("/api/content", { signal: abort.signal })
      .then((res) => (res.ok ? (res.json() as Promise<SiteContent>) : Promise.reject(res.status)))
      .then(setContent)
      .catch(() => {});
    return () => abort.abort();
  }, []);

  return <ContentContext value={content}>{children}</ContentContext>;
}

export const useContent = () => useContext(ContentContext);
