import type { ReactNode } from "react";
import { InfoTip } from "@/components/ui/InfoTip";

/** A panel summary line, like SummaryRow, whose info icon opens a real definition. */
export function TipRow({ label, tip, children }: { label: string; tip?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="t-body-sm flex items-center gap-1.5 text-secondary">
        {label}
        {tip && <InfoTip label={label}>{tip}</InfoTip>}
      </dt>
      <dd className="t-data-sm text-right text-primary">{children}</dd>
    </div>
  );
}
