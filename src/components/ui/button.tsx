import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const BRAND = "var(--color-kumo-brand, oklch(0.5772 0.2324 260))";
const DANGER = "var(--color-kumo-danger, oklch(0.577 0.245 27.325))";

function getEmphasisStyle(
  variant?: string | null,
): React.CSSProperties | undefined {
  const token =
    variant === "default" || !variant
      ? BRAND
      : variant === "destructive"
        ? DANGER
        : undefined;
  if (!token) return undefined;
  return {
    "--kumo-btn-ring": `color-mix(in oklch, ${token}, black 12%)`,
    "--kumo-btn-bg": `color-mix(in oklch, ${token}, white 28%)`,
    "--kumo-btn-grad-start": `color-mix(in oklch, ${token}, white 13%)`,
    "--kumo-btn-grad-end": token,
  } as React.CSSProperties;
}

const BRAND = "var(--color-kumo-brand, oklch(0.5772 0.2324 260))"
const DANGER = "var(--color-kumo-danger, oklch(0.577 0.245 27.325))"

function getEmphasisStyle(variant?: string | null): React.CSSProperties | undefined {
  const token =
    variant === "default" || !variant
      ? BRAND
      : variant === "destructive"
      ? DANGER
      : undefined
  if (!token) return undefined
  return {
    "--kumo-btn-ring": `color-mix(in oklch, ${token}, black 12%)`,
    "--kumo-btn-bg": `color-mix(in oklch, ${token}, white 28%)`,
    "--kumo-btn-grad-start": `color-mix(in oklch, ${token}, white 13%)`,
    "--kumo-btn-grad-end": token,
  } as React.CSSProperties
}

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 disabled:text-[oklch(55.6%_0_0)] dark:disabled:text-[oklch(70.8%_0_0)] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "relative overflow-hidden bg-linear-to-b from-[var(--kumo-btn-grad-start)] to-[var(--kumo-btn-grad-end)] not-disabled:hover:from-[var(--kumo-btn-bg)] text-white disabled:text-white/70 ring-[0.95px] ring-[var(--kumo-btn-ring)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_1px_2px_0_rgba(0,0,0,0.05)] transition-colors",
        destructive:
          "relative overflow-hidden bg-linear-to-b from-[var(--kumo-btn-grad-start)] to-[var(--kumo-btn-grad-end)] not-disabled:hover:from-[var(--kumo-btn-bg)] text-white disabled:text-white/70 ring-[0.95px] ring-[var(--kumo-btn-ring)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_1px_2px_0_rgba(0,0,0,0.05)] transition-colors focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 text-xs rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
  icon?: React.ReactNode
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  icon,
  children,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  const emphasisVars = getEmphasisStyle(variant);

  const mergedStyle = emphasisVars ? { ...emphasisVars, ...style } : style;

  if (asChild) {
    return (
      <Comp
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        style={mergedStyle}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      style={mergedStyle}
      {...props}
    >
      {loading ? (
        <svg
          className="size-4 shrink-0 animate-spin text-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : icon ? (
        <span className="inline-flex shrink-0 items-center justify-center">
          {icon}
        </span>
      ) : null}
      {children}
    </Comp>
  );
}

export { Button, buttonVariants };
