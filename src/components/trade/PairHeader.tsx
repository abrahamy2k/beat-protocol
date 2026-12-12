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
    <header className="flex h-16 shrink-0 items-center gap-6 border-b border-line px-4 md:px-6">
      <button type="button" className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 text-primary">
        <TokenIcon symbol="BEAT" size={28} />
        <span className="t-label-display">BEAT/USDC</span>
        <ChevronDownIcon size={16} />
      </button>

      <dl className="flex min-w-0 flex-1 items-center gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex items-baseline gap-2">
            <dt className="t-label-sm text-secondary">{stat.label}</dt>
            <dd className="t-data-md flex items-baseline gap-2">
              <span className={stat.label === "Last" ? "text-positive" : "text-primary"}>{stat.value}</span>
              {"note" in stat && <span className="t-data-sm text-positive">{stat.note}</span>}
              {"unit" in stat && <span className="text-secondary">{stat.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <button type="button" className="hidden h-10 shrink-0 items-center gap-2 rounded-sm bg-raised px-3 text-primary sm:flex" aria-label="Wallet 0x009e…f22d, copy address">
        <WalletIcon />
        <span className="t-data-md">0x009e…f22d</span>
        <CopyIcon size={16} />
      </button>
    </header>
  );
}
