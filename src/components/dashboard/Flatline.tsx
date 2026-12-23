import type { ReactNode } from "react";

const PITCH = 12;
const DOT = 4;

/**
 * A flat pixel line with a hollow point at its end: the chart before there is anything to
 * draw. It waits for a first beat, so it never moves.
 */
export function Flatline({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <figure className="flex flex-col gap-6 rounded-lg bg-surface p-4 sm:p-6">
      <figcaption className="flex flex-col gap-2">
        <span className="t-label-sm text-secondary">{label}</span>
        <p className="t-data-xl text-primary">
          $0<span className="text-secondary">.00</span>
        </p>
        {children}
      </figcaption>
      <div className="relative flex h-24 items-center" aria-hidden="true">
        <svg className="h-1 w-full" preserveAspectRatio="none">
          <pattern id="flatline-dots" width={PITCH} height={DOT} patternUnits="userSpaceOnUse">
            <rect width={DOT} height={DOT} fill="var(--color-border-strong)" opacity="0.5" />
          </pattern>
          <rect width="100%" height={DOT} fill="url(#flatline-dots)" />
        </svg>
        <span className="absolute right-0 size-3 rounded-full border-2 border-line-strong bg-surface" />
      </div>
    </figure>
  );
}
