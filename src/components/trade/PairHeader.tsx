import { Fragment } from "react";
import { MobileTopBar } from "@/components/shell/MobileTopBar";
import { ChevronDownIcon, CopyIcon } from "@/components/ui/icons";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { WalletAvatar } from "@/components/ui/WalletAvatar";
import { shortAddress, WALLET_ADDRESS } from "@/lib/wallet";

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
      {/* Phones: breadcrumb, title and a compact pair card. */}
      <div className="flex flex-col gap-4 px-4 pb-2 pt-4 md:hidden">
        <nav aria-label="Breadcrumb" className="t-label-md flex items-center gap-2">
          <span className="text-secondary">Trade</span>
          <span className="text-tertiary">/</span>
          <span aria-current="page" className="text-primary">
            Swap
          </span>
        </nav>
        <h1 className="t-display-lg text-primary">Swap</h1>
        <div className="flex items-center justify-between gap-4 rounded-lg bg-surface p-3">
          <span className="flex items-center gap-3">
            <TokenIcon symbol="BEAT" size={32} />
            <span className="flex flex-col gap-0.5">
              <span className="t-body-md text-primary">BEAT/USDC</span>
              <span className="t-label-sm text-secondary">ETH Mainnet</span>
            </span>
          </span>
          <span className="flex flex-col items-end gap-0.5">
            <span className="t-data-md text-primary">$1.47</span>
            <span className="t-label-sm text-positive">
              +5.76% <span className="text-secondary">24h</span>
            </span>
          </span>
        </div>
      </div>

      <div className="hidden h-16 items-center gap-6 border-b border-line px-4 md:flex md:px-6">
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
        <WalletAvatar address={WALLET_ADDRESS} size={20} />
        <span className="t-data-md">{shortAddress(WALLET_ADDRESS)}</span>
        <CopyIcon size={16} />
      </button>
      </div>
    </header>
  );
}
