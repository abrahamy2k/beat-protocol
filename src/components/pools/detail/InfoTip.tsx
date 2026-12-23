"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { InfoIcon } from "@/components/ui/icons";

const TIP_WIDTH = 256;
const EDGE = 16;

type Props = {
  /** Name of the metric, used for the button's accessible name. */
  label: string;
  children: ReactNode;
  align?: "start" | "end";
};

/**
 * Info button with a short definition. Opens on hover, focus or tap, closes on Escape, blur or
 * scroll. The definition is always in the accessible description of the button.
 */
export function InfoTip({ label, children, align = "start" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Fixed to the viewport, so cards that clip their overflow never cut the text off.
  function show() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const width = Math.min(TIP_WIDTH, window.innerWidth - 2 * EDGE);
      const preferred = align === "end" ? rect.right - width : rect.left;
      setPlace({ top: rect.bottom + 8, left: Math.min(Math.max(preferred, EDGE), window.innerWidth - width - EDGE) });
    }
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [open]);

  return (
    <span className="relative inline-flex" onPointerEnter={show} onPointerLeave={() => setOpen(false)}>
      <button
        type="button"
        ref={buttonRef}
        aria-label={`About ${label}`}
        aria-describedby={id}
        onClick={() => (open ? setOpen(false) : show())}
        onFocus={show}
        onBlur={() => setOpen(false)}
        className="tap-target rounded-xs text-secondary transition-colors hover:text-primary"
      >
        <InfoIcon size={14} />
      </button>
      {/* Screen readers read the definition from here. The visual copy below is a portal. */}
      <span id={id} className="sr-only">
        {children}
      </span>
      {open &&
        createPortal(
          <span
            aria-hidden="true"
            style={{ top: place.top, left: place.left, width: `min(${TIP_WIDTH}px, calc(100vw - ${2 * EDGE}px))` }}
            className="t-body-sm pointer-events-none fixed z-50 rounded-sm bg-field p-3 text-left normal-case tracking-normal text-primary shadow-[0_12px_32px_rgb(3_4_15/0.5)]"
          >
            {children}
          </span>,
          document.body,
        )}
    </span>
  );
}
