import type { ButtonHTMLAttributes, ComponentProps, Ref } from "react";
import Link from "next/link";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "ink";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; ref?: Ref<HTMLButtonElement> };

const styles: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed",
  // Filled, never outlined. Lime is kept for the actions that move funds.
  secondary: "bg-field text-primary hover:brightness-125",
  danger: "bg-negative text-on-accent hover:brightness-110",
  ghost: "text-secondary hover:text-primary",
  ink: "bg-canvas text-primary hover:bg-surface",
};

const base = "t-button-lg flex h-12 items-center justify-center gap-3 rounded-sm px-6 transition-colors";

export function Button({ variant = "primary", className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`${base} w-full disabled:cursor-not-allowed disabled:bg-raised disabled:text-secondary ${styles[variant]} ${className}`}
      {...props}
    />
  );
}

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant };

/** Same look as Button, for navigation. */
export function ButtonLink({ variant = "primary", className = "", ...props }: LinkProps) {
  return <Link className={`${base} ${styles[variant]} ${className}`} {...props} />;
}
