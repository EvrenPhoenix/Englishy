import { useEffect } from "react";
import { useLocation } from "react-router";
import { BRAND } from "../../../shared/brand";
import { canonicalPath } from "../../../shared/canonical";

interface PageMeta {
  title?: string;
  description?: string;
  /** The page's canonical path. Defaults to the current path (see shared/canonical.ts). */
  path?: string;
  noindex?: boolean;
}

/** Keeps the page's title, description, canonical link and social preview tags (index.html) in step with the page. */
export function usePageMeta({
  title,
  description = BRAND.description,
  path,
  noindex = false,
}: PageMeta) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = title
      ? `${title} · ${BRAND.name}`
      : `${BRAND.name} · ${BRAND.tagline}`;
    const url = BRAND.defaultSiteUrl + (path ?? canonicalPath(pathname));
    const head = document.head;
    const set = (selector: string, value: string) => {
      const el = head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
      if (el instanceof HTMLLinkElement) el.href = value;
      else if (el) el.content = value;
    };
    set('meta[name="description"]', description);
    set('meta[property="og:title"]', title ?? BRAND.name);
    set('meta[property="og:description"]', description);
    set('meta[property="og:url"]', url);
    set('meta[name="twitter:title"]', title ?? BRAND.name);
    set('meta[name="twitter:description"]', description);
    set('meta[name="robots"]', noindex ? "noindex, nofollow" : "index, follow");
    set('link[rel="canonical"]', url);
  }, [title, description, path, noindex, pathname]);
}
