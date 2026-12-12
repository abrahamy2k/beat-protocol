import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

const styles: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed",
  secondary: "border border-primary text-primary hover:bg-raised",
  danger: "bg-negative text-on-accent hover:brightness-110",
};

export function Button({ variant = "primary", className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`t-button-lg flex h-12 w-full items-center justify-center gap-3 rounded-sm px-6 transition-colors disabled:cursor-not-allowed disabled:bg-raised disabled:text-secondary ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
