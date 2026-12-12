import type { ReactNode } from "react";
import { CheckIcon, InfoIcon, WarningIcon } from "./icons";

type Tone = "info" | "warning" | "success";

const ICON = { info: InfoIcon, warning: WarningIcon, success: CheckIcon };
const COLOR: Record<Tone, string> = { info: "text-secondary", warning: "text-warning", success: "text-positive" };

export function Alert({ tone = "info", title, children }: { tone?: Tone; title: string; children: ReactNode }) {
  const Icon = ICON[tone];
  return (
    <div role={tone === "warning" ? "alert" : "note"} className="flex gap-3 rounded-md bg-raised p-3">
      <Icon size={16} className={`mt-0.5 shrink-0 ${COLOR[tone]}`} />
      <div className="flex flex-col gap-1">
        <p className="t-body-sm text-primary">{title}</p>
        <p className="t-body-sm text-secondary">{children}</p>
      </div>
    </div>
  );
}
