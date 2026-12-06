import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { RefreshCw, WifiOff } from "lucide-react";
import { ErrorBoundary } from "./ErrorBoundary";
import { Button, classes } from "./ui";
import { applyUpdate, onUpdateReady } from "../lib/service-worker";
import { useTranslate } from "../i18n/provider";
import { usePreferences } from "./PreferencesProvider";
import { BottomBar, MobileTopBar, SectionTabs, TopBar } from "./Navigation";
import { placeOf } from "./navigation";
import { OwnKeyFallbackNotice } from "./OwnKeyNotice";

export function AppShell() {
  const t = useTranslate(),
    { persistent } = usePreferences(),
    { pathname } = useLocation();
  const [online, setOnline] = useState(navigator.onLine);
  const main = useRef<HTMLElement>(null);
  // Chats fill the screen (the tutor draws its own tabs); a lesson is a focus mode with no navigation at all.
  const roleplay = /^\/conversation\/[^/]+$/.test(pathname);
  const chat = pathname === "/tutor" || roleplay;
  const focus = /^\/learn\/[^/]+$/.test(pathname);
  const { place, page } = placeOf(pathname);
  // Tabs belong to a place's own pages, not to a lesson, topic or chat inside it.
  const tabs = !chat && place?.tabs && pathname === `/${page}`;
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const [updateReady, setUpdateReady] = useState(false);
  useEffect(() => onUpdateReady(() => setUpdateReady(true)), []);
  // Before the new page is painted, so it never shows for a frame at the old page's scroll position.
  useLayoutEffect(() => {
    if (!main.current?.contains(document.activeElement)) main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className={classes("flex min-h-dvh flex-col bg-bg", chat && "h-dvh")}>
      <a
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
        href="#main"
      >
        {t("app.skip")}
      </a>
      {!focus && (
        <>
          <TopBar />
          <MobileTopBar />
        </>
      )}
      {(!online || !persistent || updateReady) && (
        <div className="flex shrink-0 flex-col items-center gap-2 px-4 pt-3">
          {!online && (
            <div
              role="status"
              className="flex max-w-2xl items-center gap-2 rounded-full bg-warning-soft px-4 py-2 text-sm"
            >
              <WifiOff className="size-4 shrink-0 text-warning" aria-hidden />
              {t("app.offline")}
            </div>
          )}
          {!persistent && (
            <div role="status" className="max-w-2xl rounded-2xl bg-warning-soft px-4 py-2 text-sm">
              {t("app.storageUnavailable")}
            </div>
          )}
          {updateReady && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-center gap-3 rounded-full bg-surface py-1.5 ps-4 pe-1.5 text-sm shadow-[0_1px_3px_#1a1c1b1a]"
            >
              <span>{t("app.updateReady")}</span>
              <Button size="sm" variant="secondary" icon={RefreshCw} onClick={applyUpdate}>
                {t("app.updateNow")}
              </Button>
            </div>
          )}
        </div>
      )}
      <main
        id="main"
        ref={main}
        tabIndex={-1}
        className={classes(
          "outline-none",
          chat
            ? "flex min-h-0 flex-1 flex-col"
            : "mx-auto w-full max-w-4xl px-5 pt-7 sm:px-8 lg:pt-12",
          !chat && (focus ? "pb-12" : "pb-32 lg:pb-20"),
        )}
      >
        {tabs && place && <SectionTabs place={place} className="mb-7" />}
        <ErrorBoundary key={pathname}>
          <Suspense
            fallback={
              <div className={chat ? "mx-auto w-full max-w-3xl p-6" : ""} role="status" aria-label={t("app.loading")}>
                <div className="space-y-3" aria-hidden>
                  <div className="h-9 w-1/2 animate-pulse rounded-2xl bg-surface-2" />
                  <div className="h-28 w-full animate-pulse rounded-2xl bg-surface-2" />
                  <div className="h-28 w-full animate-pulse rounded-2xl bg-surface-2" />
                </div>
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {/* A role-play keeps the whole screen; the tutor chat keeps the places under it. */}
      {!focus && !roleplay && <BottomBar inline={chat} />}
      <OwnKeyFallbackNotice />
    </div>
  );
}
