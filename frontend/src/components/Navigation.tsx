import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { ChevronDown } from "lucide-react";
import { BRAND } from "../../../shared/brand";
import { LEVEL_LABELS } from "../../../shared/constants";
import { useTranslate } from "../i18n/provider";
import { minutesToday } from "../lib/database";
import { learnerDatabase } from "../lib/storage-keys";
import { useStoredValue } from "../lib/use-stored-value";
import { Brand } from "./Brand";
import { usePreferences } from "./PreferencesProvider";
import { ThemeToggle } from "./ThemeToggle";
import { classes } from "./ui";
import { accountLinks, navItems, placeOf, places, type Place } from "./navigation-data";

/** Desktop: the brand, the five places and the profile menu in one calm bar. */
export function TopBar() {
  const t = useTranslate();
  const { pathname } = useLocation();
  const current = placeOf(pathname).place?.id;
  return (
    <header className="sticky top-0 z-30 hidden border-b border-border/70 bg-bg lg:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-6">
        <Link to="/home" className="shrink-0 rounded-lg" aria-label={`${BRAND.name}, ${t("nav.home")}`}>
          <Brand />
        </Link>
        <nav aria-label={t("nav.menu")} className="flex min-w-0 flex-1 justify-center">
          <ul className="flex items-center gap-1">
            {places.map((place) => {
              const active = place.id === current;
              return (
                <li key={place.id}>
                  <Link
                    to={`/${place.id}`}
                    aria-current={active ? "page" : undefined}
                    className={classes(
                      "flex h-10 items-center gap-2 rounded-full px-4 text-[0.95rem] transition-colors",
                      active
                        ? "bg-surface font-medium text-text shadow-[0_1px_3px_#1a1c1b1a]"
                        : "text-muted hover:bg-surface-2 hover:text-text",
                    )}
                  >
                    <place.icon
                      aria-hidden
                      className={classes("size-[1.1rem] shrink-0", active && "text-primary-text")}
                    />
                    {t(`nav.${place.id}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <ProfileMenu />
      </div>
    </header>
  );
}

/** Phone and tablet: the brand and the profile menu on top; the places are in the bottom bar. */
export function MobileTopBar() {
  const t = useTranslate();
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-bg ps-4 pe-2 lg:hidden">
      <Link to="/home" className="inline-flex items-center rounded-lg" aria-label={`${BRAND.name}, ${t("nav.home")}`}>
        <Brand small />
      </Link>
      <ProfileMenu compact />
    </header>
  );
}

/** Phones and tablets: the five places. `inline` keeps it in the page's flow, under a full-screen chat. */
export function BottomBar({ inline = false }: { inline?: boolean }) {
  const t = useTranslate();
  const { pathname } = useLocation();
  const current = placeOf(pathname).place?.id;
  return (
    <nav
      aria-label={t("nav.menu")}
      className={classes(
        "z-30 border-t border-border/70 bg-bg pb-[env(safe-area-inset-bottom)] lg:hidden",
        inline ? "shrink-0" : "fixed inset-x-0 bottom-0",
      )}
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {places.map((place) => {
          const active = place.id === current;
          return (
            <li key={place.id}>
              <Link
                to={`/${place.id}`}
                aria-current={active ? "page" : undefined}
                className={classes(
                  "flex flex-col items-center gap-1 pt-2 pb-2 text-[0.72rem] font-medium",
                  active ? "text-text" : "text-muted",
                )}
              >
                <span
                  className={classes(
                    "grid h-8 w-12 place-items-center rounded-full transition-colors",
                    active && "bg-primary-soft text-primary-text",
                  )}
                >
                  <place.icon className="size-5" aria-hidden />
                </span>
                <span className="max-w-full truncate px-0.5">{t(`nav.${place.id}`)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * The pages inside a place, as tabs. Shown on the place's own pages, not on a lesson or topic inside them, where they
 * are the page's visible title: those pages keep their h1 for screen readers only.
 */
export function SectionTabs({
  place,
  className,
  line = true,
}: {
  place: Place;
  className?: string;
  /** Draw the line under the tabs; off when the parent draws it. */
  line?: boolean;
}) {
  const t = useTranslate();
  if (!place.tabs) return null;
  return (
    <nav aria-label={t(`nav.${place.id}`)} className={classes(line && "border-b border-border", className)}>
      <ul className="-mb-px flex gap-6 overflow-x-auto">
        {place.tabs.map((tab) => (
          <li key={tab.to} className="shrink-0">
            <NavLink
              to={`/${tab.to}`}
              end
              className="relative block pt-1 pb-3 text-[0.95rem] font-medium whitespace-nowrap text-muted transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full hover:text-text aria-[current=page]:text-text aria-[current=page]:after:bg-primary"
            >
              {t(tab.label)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Today's minutes as a ring around the learner's level: opens Progress, Settings, Your AI key, Help and the theme. */
function ProfileMenu({ compact = false }: { compact?: boolean }) {
  const t = useTranslate(),
    { prefs } = usePreferences();
  const minutes = useStoredValue(learnerDatabase.stores.activities, minutesToday, 0);
  const [open, setOpen] = useState(false),
    panel = useRef<HTMLDivElement>(null),
    button = useRef<HTMLButtonElement>(null),
    id = useId();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
        e.stopPropagation();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const share = Math.max(0, Math.min(1, minutes / prefs.dailyGoalMinutes));
  const circle = 2 * Math.PI * 15.5;
  const [prefix, code] = LEVEL_LABELS[prefs.level].code.includes("-")
    ? LEVEL_LABELS[prefs.level].code.split("-")
    : ["", LEVEL_LABELS[prefs.level].code];
  return (
    <div ref={panel} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={t("nav.youMenu")}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-full p-1 hover:bg-surface-2"
      >
        <span className="relative inline-grid size-[34px] place-items-center" aria-hidden>
          <svg width="34" height="34" className="-rotate-90" fill="none" strokeWidth="3">
            <circle cx="17" cy="17" r="15.5" stroke="var(--surface-3)" />
            <circle
              cx="17"
              cy="17"
              r="15.5"
              stroke="var(--primary)"
              strokeLinecap="round"
              strokeDasharray={circle}
              strokeDashoffset={circle * (1 - share)}
              className="transition-[stroke-dashoffset] duration-700"
            />
          </svg>
          {/* "Pre-A1" is too wide for the ring, so "Pre" goes on a small line above "A1". */}
          <span className="absolute inset-0 grid place-content-center text-center text-[0.62rem] leading-none font-semibold">
            {prefix ? (
              <>
                <span className="text-[0.5rem] font-medium">{prefix}</span>
                {code}
              </>
            ) : (
              code
            )}
          </span>
        </span>
        {!compact && <ChevronDown aria-hidden className="me-1 size-4 text-muted" />}
      </button>
      {open && (
        <div
          id={id}
          className="animate-pop absolute end-0 top-full z-40 mt-2 w-72 rounded-2xl border border-edge bg-raised p-2 shadow-raised"
        >
          <div className="px-3 pt-2 pb-3">
            <p className="font-medium">{t(`level.${prefs.level}`)}</p>
            <p className="text-sm text-muted">
              {t("dashboard.goalProgress", { done: minutes, goal: prefs.dailyGoalMinutes })}
            </p>
          </div>
          <ul className="border-t border-border pt-1.5">
            {accountLinks.map((to) => {
              const Icon = navItems[to];
              return (
                <li key={to}>
                  <NavLink
                    to={`/${to}`}
                    className="flex h-10 items-center gap-3 rounded-xl px-3 text-[0.95rem] text-text/90 hover:bg-surface-2 aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-text"
                  >
                    <Icon aria-hidden className="size-[1.1rem] shrink-0 text-muted" />
                    {t(`nav.${to}`)}
                  </NavLink>
                </li>
              );
            })}
          </ul>
          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-border px-3 pt-3 pb-1.5">
            <span className="text-sm text-muted">{t("theme.label")}</span>
            <ThemeToggle />
          </div>
        </div>
      )}
    </div>
  );
}
