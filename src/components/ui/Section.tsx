import type { ReactNode } from "react";

/** Row of lime squares. The brand's separator. */
export function CheckerStrip() {
  return (
    <div
      aria-hidden="true"
      className="h-2 w-full"
      style={{ background: "repeating-linear-gradient(90deg, var(--color-accent-primary) 0 8px, transparent 8px 16px)" }}
    />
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
