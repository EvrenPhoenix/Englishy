/**
 * The canonical path of a page, used for its canonical link and og:url by the Worker (in the HTML it sends) and by
 * the app (usePageMeta). The path without a trailing slash, query or hash. App routes use only lowercase letters,
 * digits and hyphens; any other path gets the home page's, so nothing a visitor types ends up in the HTML.
 */
export function canonicalPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  return /^(\/[a-z0-9-]+)+$/.test(path) ? path : '/';
}
