import type { ReactNode } from "react";
import { classes } from "./classes";

export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={classes("mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="min-w-0">
        <h1 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.3rem]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 max-w-2xl text-[1.0625rem] leading-relaxed text-pretty text-muted">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** A titled part of a page, separated by space rather than a box. */
export function Section({
  title,
  action,
  children,
  className,
  id,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section aria-labelledby={id} className={classes("mt-12 first:mt-0", className)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={id} className="text-[1.2rem] font-semibold tracking-[-0.01em]">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Card({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return <div className={classes("card", className)}>{children}</div>;
}
