import { Fragment } from "react";
import { MobileTopBar } from "@/components/shell/MobileTopBar";
import { ChevronDownIcon, CopyIcon, WalletIcon } from "@/components/ui/icons";
import { TokenIcon } from "@/components/ui/TokenIcon";

const STATS = [
  { label: "Last", value: "1.4700" },
  { label: "24h change", value: "+0.0800", note: "+5.76%", tone: "positive" },
  { label: "24h high", value: "1.5100" },
  { label: "24h low", value: "1.3800" },
  { label: "24h vol", value: "58.32M", unit: "USDC" },
] as const;

export function PairHeader() {
  return (
    <header className="shrink-0">
      <MobileTopBar />
      <div className="flex h-16 items-center gap-6 border-b border-line px-4 md:px-6">
      <button type="button" className="tap-target flex h-9 shrink-0 items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 text-primary">
        <TokenIcon symbol="BEAT" size={28} />
        <span className="t-label-display">BEAT/USDC</span>
        <ChevronDownIcon size={16} />
      </button>

      <div
        role="region"
        aria-label="Market stats, last 24 hours"
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none]"
        style={{ outlineOffset: -2 }}
      >
        <dl className="flex items-baseline">
          {STATS.map((stat) => (
            <Fragment key={stat.label}>
              <dt className="t-label-sm mr-2 text-secondary">{stat.label}</dt>
              <dd className="t-data-md mr-6 flex items-baseline gap-2 last:mr-0">
                <span className={stat.label === "Last" ? "text-positive" : "text-primary"}>{stat.value}</span>
                {"note" in stat && <span className="t-data-sm text-positive">{stat.note}</span>}
                {"unit" in stat && <span className="text-secondary">{stat.unit}</span>}
              </dd>
            </Fragment>
          ))}
        </dl>
      </div>

      <button type="button" className="hidden h-10 shrink-0 items-center gap-2 rounded-sm bg-raised px-3 text-primary md:flex" aria-label="Wallet 0x009e…f22d, copy address">
        <WalletIcon />
        <span className="t-data-md">0x009e…f22d</span>
        <CopyIcon size={16} />
      </button>
      </div>
    </header>
  );
}
