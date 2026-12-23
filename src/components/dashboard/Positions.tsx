import Link from "next/link";
import type { ReactNode } from "react";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { IDLE_TOKENS, TIER_APY, TIER_UNLOCK, lpApr, lpPool, stakeNetwork, type PortfolioState, type Summary } from "@/lib/portfolio";
import { poolLabel } from "@/lib/pools";
import { TOKENS, USD_PRICE, type TokenSymbol } from "@/lib/swap";

type Row = {
  id: string;
  icon: ReactNode;
  name: string;
  detail: string;
  value: number;
  rate: string;
  rateNote: string;
  rewards: ReactNode;
  action: { label: string; href: string };
};

function Pair() {
  return (
    <span className="flex shrink-0 -space-x-2">
      <TokenIcon symbol="BEAT" size={28} />
      <TokenIcon symbol="USDC" size={28} />
    </span>
  );
}

function buildRows(state: PortfolioState, summary: Summary) {
  const pool = lpPool();
  const network = stakeNetwork();
  const earning: Row[] = [];
  if (state.staked > 0) {
    earning.push({
      id: "staking",
      icon: <TokenIcon symbol="BEAT" size={28} />,
      name: "BEAT Staking",
      detail: `${formatNumber(state.staked)} BEAT · ${network.name}`,
      value: summary.buckets.staked,
      rate: formatPercent(network.apy),
      rateNote: "Est. APY",
      rewards: state.stakingRewards > 0 ? `${formatNumber(state.stakingRewards)} BEAT` : "Claimed",
      action: { label: "Manage", href: "/staking/beat" },
    });
  }
  if (state.tierShares > 0) {
    earning.push({
      id: "vault",
      icon: <TokenIcon symbol="TIER" size={28} />,
      name: "TIER Vault",
      detail: `${formatNumber(state.tierShares)} TIER · unlocks ${TIER_UNLOCK}`,
      value: summary.buckets.vault,
      rate: formatPercent(TIER_APY),
      rateNote: "Est. APY",
      rewards: "At maturity",
      action: { label: "View", href: "/vaults/tier" },
    });
  }
  if (state.lpTokens > 0) {
    earning.push({
      id: "pool",
      icon: <Pair />,
      name: `${poolLabel(pool)} pool`,
      detail: `${formatNumber(summary.lp.base, 0)} BEAT + ${formatNumber(summary.lp.quote, 0)} ${pool.quote}`,
      value: summary.buckets.liquidity,
      rate: formatPercent(lpApr(pool)),
      rateNote: `Fees + ${formatPercent(pool.incentiveApr, 1)} BEAT`,
      rewards: state.lpFees > 0 ? `${formatNumber(state.lpFees)} ${pool.quote}` : "Claimed",
      action: { label: "Manage", href: `/pools/${pool.id}` },
    });
  }
  const idle: Row[] = IDLE_TOKENS.filter((token) => state.balances[token] > 0).map((token: TokenSymbol) => ({
    id: token,
    icon: <TokenIcon symbol={token} size={28} />,
    name: token,
    detail: `${formatNumber(state.balances[token], 2)} ${token} · ${TOKENS[token].name}`,
    value: state.balances[token] * USD_PRICE[token],
    rate: "0%",
    rateNote: "Not earning",
    rewards: "None",
    action: { label: "Swap", href: "/trade/swap" },
  }));
  return { earning, idle };
}

const GRID = "md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_88px] md:items-center md:gap-4";

function Group({ title, total, rows }: { title: string; total: number; rows: Row[] }) {
  if (rows.length === 0) return null;
  return (
    <div role="rowgroup" className="flex flex-col">
      <div role="row" className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-6">
        <span role="rowheader" className="t-label-sm text-secondary">
          {title}
        </span>
        <span className="t-data-sm text-secondary">{formatUsd(total)}</span>
      </div>
      {rows.map((row) => (
        <div
          role="row"
          key={row.id}
          className={`${GRID} grid grid-cols-[1fr_auto] gap-x-4 gap-y-3 border-b border-line px-4 py-4 transition-colors last:border-b-0 hover:bg-raised/40 sm:px-6`}
        >
          <div role="cell" className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
            {row.icon}
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="t-body-md truncate text-primary">{row.name}</span>
              <span className="t-body-sm truncate text-secondary">{row.detail}</span>
            </div>
          </div>
          <div role="cell" className="flex flex-col gap-0.5 md:items-end">
            <span className="t-label-sm text-secondary md:hidden">Value</span>
            <span className="t-data-md text-primary">{formatUsd(row.value)}</span>
          </div>
          <div role="cell" className="flex flex-col items-end gap-0.5">
            <span className="t-label-sm text-secondary md:hidden">Rate</span>
            <span className={`t-data-md ${row.rate === "0%" ? "text-secondary" : "text-primary"}`}>{row.rate}</span>
            <span className="t-body-sm hidden text-secondary md:block">{row.rateNote}</span>
          </div>
          <div role="cell" className="flex flex-col gap-0.5 md:items-end">
            <span className="t-label-sm text-secondary md:hidden">Rewards</span>
            <span className="t-data-sm text-primary">{row.rewards}</span>
          </div>
          <div role="cell" className="flex items-end justify-end md:items-center">
            <Link
              href={row.action.href}
              aria-label={`${row.action.label} ${row.name}`}
              className="t-label-sm flex h-9 items-center rounded-sm bg-raised px-3 text-primary transition-colors hover:bg-accent hover:text-on-accent"
            >
              {row.action.label}
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Positions({ state, summary }: { state: PortfolioState; summary: Summary }) {
  const { earning, idle } = buildRows(state, summary);
  const earningTotal = earning.reduce((sum, row) => sum + row.value, 0);
  const idleTotal = idle.reduce((sum, row) => sum + row.value, 0);

  return (
    <section aria-labelledby="positions-title" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="positions-title" className="t-display-md text-primary">
          Positions
        </h2>
        <span className="t-label-sm text-secondary">{earning.length + idle.length} open</span>
      </div>
      <div role="table" aria-labelledby="positions-title" className="overflow-hidden rounded-lg bg-surface">
        <div role="rowgroup" className="hidden md:block">
          <div role="row" className={`${GRID} t-label-sm border-b border-line px-6 py-3 text-secondary`}>
            <span role="columnheader">Position</span>
            <span role="columnheader" className="text-right">
              Value
            </span>
            <span role="columnheader" className="text-right">
              APY / APR
            </span>
            <span role="columnheader" className="text-right">
              Rewards
            </span>
            <span role="columnheader" className="text-right">
              <span className="sr-only">Action</span>
            </span>
          </div>
        </div>
        <Group title="Earning" total={earningTotal} rows={earning} />
        <Group title="Idle in wallet" total={idleTotal} rows={idle} />
      </div>
    </section>
  );
}
