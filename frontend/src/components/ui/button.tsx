import type { ButtonHTMLAttributes, Ref } from "react";
import { Link, type LinkProps } from "react-router";
import type { LucideIcon } from "lucide-react";
import { classes } from "./classes";

// Disabled buttons turn a quiet grey rather than a faded colour, so they read as "not yet", not as broken.
const tones = {
  primary:
    "bg-primary text-on-primary shadow-[0_1px_2px_#0000001f] hover:bg-primary-hover disabled:bg-surface-3 disabled:text-muted disabled:shadow-none",
  secondary:
    "bg-surface text-text shadow-[0_1px_2px_#1a1c1b0d] ring-1 ring-border hover:bg-surface-2 hover:ring-border-strong disabled:opacity-55",
  ghost: "text-text hover:bg-surface-2 disabled:opacity-50",
  danger:
    "bg-danger text-white hover:opacity-90 dark:text-[#2a0d0a] disabled:bg-surface-3 disabled:text-muted",
  dangerGhost: "text-danger hover:bg-danger-soft disabled:opacity-50",
  soft: "bg-primary-soft text-primary-text hover:brightness-[0.97] dark:hover:brightness-110 disabled:bg-surface-2 disabled:text-muted",
  subtle: "bg-surface-2 text-text hover:bg-surface-3 disabled:opacity-55",
};

type Variant = keyof typeof tones;
type Size = "sm" | "md" | "lg";

// A labelled button keeps one line while it fits and wraps a long label (in a long translation or with extra large
// text) rather than pushing the page sideways.
function buttonClass(variant: Variant, size: Size, labelled: boolean, className?: string) {
  const sizes = labelled
    ? {
        sm: "min-h-9 gap-1.5 px-3.5 py-1.5 text-sm",
        md: "min-h-11 gap-2 px-5 py-2 text-[0.95rem]",
        lg: "min-h-13 gap-2.5 px-7 py-2.5 text-[1.02rem]",
      }
    : { sm: "size-9", md: "size-11", lg: "size-13" };
  return classes(
    "inline-flex max-w-full shrink-0 items-center justify-center rounded-full text-center leading-snug font-medium select-none transition-[background-color,box-shadow,color,opacity,transform,filter] duration-150 active:scale-[0.98] disabled:pointer-events-none",
    tones[variant],
    sizes[size],
    className,
  );
}

function iconClass(icon: LucideIcon) {
  return classes(
    "size-[1.1em] shrink-0",
    /Arrow(Left|Right)|Chevron(Left|Right)/.test(icon.displayName ?? "") && "rtl:-scale-x-100",
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconEnd?: LucideIcon;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  iconEnd: End,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={buttonClass(variant, size, Boolean(children || End), className)}
      {...props}
    >
      {Icon && <Icon aria-hidden className={iconClass(Icon)} />}
      {children}
      {End && <End aria-hidden className={iconClass(End)} />}
    </button>
  );
}

/** A link styled exactly like Button. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  icon: Icon,
  iconEnd: End,
  children,
  className,
  ...props
}: LinkProps & {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconEnd?: LucideIcon;
}) {
  return (
    <Link
      className={buttonClass(
        variant,
        size,
        Boolean(children || End),
        typeof className === "string" ? className : undefined,
      )}
      {...props}
    >
      {Icon && <Icon aria-hidden className={iconClass(Icon)} />}
      {children}
      {End && <End aria-hidden className={iconClass(End)} />}
    </Link>
  );
}
