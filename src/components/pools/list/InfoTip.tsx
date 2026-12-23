"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { InfoIcon } from "@/components/ui/icons";

type Props = {
  /** Accessible name of the trigger, for example "How APR works". */
  label: string;
  children: ReactNode;
  align?: "start" | "end";
};

/**
 * Small explainer behind an info icon. Opens on hover, focus or tap, closes on Escape,
 * blur or a tap outside. The text is always in the DOM and wired with aria-describedby.
 */
export function InfoTip({ label, children, align = "start" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        aria-expanded={open}
        onClick={(event) => {
          // Inside a sortable header the tip must not also change the sort.
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="tap-target inline-flex size-4 items-center justify-center rounded-full text-secondary transition-colors hover:text-primary"
      >
        <InfoIcon size={14} />
      </button>
      <span
        id={id}
        role="tooltip"
        className={`t-body-sm absolute top-full z-30 mt-2 w-64 rounded-md bg-raised p-3 text-left normal-case tracking-normal text-primary shadow-[0_8px_24px_rgb(0_0_0/0.4)] ${
          align === "end" ? "right-0" : "left-0"
        } ${open ? "visible opacity-100" : "invisible opacity-0"} transition-opacity duration-150`}
      >
        {children}
      </span>
    </span>
  );
}
