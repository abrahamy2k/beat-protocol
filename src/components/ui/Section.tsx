import type { ReactNode } from "react";

/** Pixel heartbeat, 12 columns: flat, a small dip, the spike, the recovery. Rows are 4px steps from the top. */
const BEAT = [[8], [8], [4], [8], [8], [0, 4], [12, 16], [8], [8], [4], [8], [8]];
const DOT = 4;
const PITCH = 12;
const COLUMNS = 180;

function dots(row: (column: number) => number[]) {
  let d = "";
  for (let i = 0; i < COLUMNS; i++) for (const y of row(i)) d += `M${i * PITCH} ${y}h${DOT}v${DOT}h-${DOT}z`;
  return d;
}

const FLAT = dots(() => [8]);
const TRACE = dots((i) => BEAT[i % BEAT.length]);

/**
 * The brand's separator: a row of small lime dots that drifts right, slowly.
 * Every few seconds a heartbeat crosses it, like a monitor trace. Still with reduced motion.
 */
export function CheckerStrip() {
  return (
    <div aria-hidden="true" className="beat-strip relative h-5 w-full overflow-hidden">
      {[
        ["beat-strip-flat", FLAT],
        ["beat-strip-trace", TRACE],
      ].map(([layer, d]) => (
        <div key={layer} className={`${layer} absolute inset-0`}>
          <svg width={COLUMNS * PITCH} height="20" className="beat-strip-drift block max-w-none">
            <path d={d} fill="var(--color-accent-primary)" />
          </svg>
        </div>
      ))}
    </div>
  );
}

type Props = { id: string; index: string; title: string; children: ReactNode };

export function Section({ id, index, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-24 flex-col gap-6">
      <header className="flex flex-col gap-2 border-b border-line pb-4">
        <p className="t-label-sm text-secondary">
          {index} / {title}
        </p>
        <h2 id={`${id}-title`} className="t-display-md text-primary">
          {title}
        </h2>
      </header>
      {children}
    </section>
  );
}

/** Term and detail pairs, one per line. Used for risks, fees and similar lists. */
export function DefinitionRows({ rows }: { rows: string[][] }) {
  return (
    <dl className="flex flex-col">
      {rows.map(([term, detail]) => (
        <div key={term} className="flex flex-col gap-1 border-b border-line py-4 sm:flex-row sm:gap-6">
          <dt className="t-label-md w-[200px] shrink-0 text-primary">{term}</dt>
          <dd className="t-body-md text-secondary">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
