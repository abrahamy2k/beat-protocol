"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useMediaQuery } from "@/lib/use-media-query";

type Props = {
  /** Button label on phones, for example "Deposit USDC". */
  action: string;
  /** One line above the button: the thing to know before acting. */
  note: string;
  /** Accessible name of the sheet. */
  label: string;
  children: ReactNode;
};

/**
 * Holds an action panel. A sticky column on desktop. On phones the panel
 * waits in a bottom sheet behind a fixed call to action, so the rate and the
 * chart are read first.
 */
export function ActionDock({ action, note, label, children }: Props) {
  const desktop = useMediaQuery("(min-width: 1024px)", true);
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheet = !desktop;
  const shown = sheet && open;

  useEffect(() => {
    if (!shown) return;
    const trigger = triggerRef.current;
    sheetRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [shown]);

  return (
    <>
      {/* Fixed call to action, phones and tablets only. */}
      <div className="fixed inset-x-0 bottom-[76px] z-30 flex flex-col gap-3 border-t border-line bg-canvas px-4 pb-3 pt-3 md:bottom-0 md:left-[100px] lg:hidden">
        <p className="t-body-sm text-secondary">{note}</p>
        <Button ref={triggerRef} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={shown}>
          {action}
        </Button>
      </div>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-[var(--color-overlay)] transition-opacity duration-300 motion-reduce:transition-none lg:hidden ${
          shown ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        ref={sheetRef}
        tabIndex={-1}
        role={sheet ? "dialog" : undefined}
        aria-modal={sheet ? true : undefined}
        aria-label={sheet ? label : undefined}
        inert={sheet && !open}
        style={{ outline: "none" }}
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] scroll-pb-24 overflow-y-auto rounded-t-lg bg-surface transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:static lg:z-auto lg:max-h-none lg:translate-y-0 lg:overflow-visible lg:rounded-none lg:bg-transparent ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="tap-target flex h-8 w-full items-center justify-center lg:hidden">
          <span className="h-1 w-9 rounded-full bg-line-strong" />
        </button>
        {children}
      </div>
    </>
  );
}
