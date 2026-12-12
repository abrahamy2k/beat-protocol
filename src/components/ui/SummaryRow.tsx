import type { ReactNode } from "react";
import { InfoIcon } from "./icons";

type Props = { label: string; info?: boolean; children: ReactNode };

/** One line of a panel summary: label on the left, value on the right. */
export function SummaryRow({ label, info, children }: Props) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="t-body-sm flex items-center gap-1.5 text-secondary">
        {label}
        {info && <InfoIcon size={14} />}
      </dt>
      <dd className="t-data-sm text-right text-primary">{children}</dd>
    </div>
  );
}
