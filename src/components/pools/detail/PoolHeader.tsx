"use client";

import { useState } from "react";
import { RefreshIcon } from "@/components/ui/icons";
import { NetworkBadge } from "@/components/ui/NetworkBadge";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { CheckerStrip } from "@/components/ui/Section";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { splitCompactUsd } from "@/lib/pool-format";
import { poolLabel, poolPrice, totalApr, type Pool } from "@/lib/pools";
import { InfoTip } from "@/components/ui/InfoTip";
import { usePool } from "./PoolContext";

/** Two token marks, the quote tucked behind the base. */
export function PairIcons({ pool, size = 40 }: { pool: Pool; size?: number }) {
  return (
    <span className="flex shrink-0 items-center" aria-hidden="true">
      <span className="relative z-10 rounded-full ring-2 ring-[var(--color-bg-canvas)]">
        <TokenIcon symbol={pool.base} size={size} />
      </span>
      <span className="rounded-full ring-2 ring-[var(--color-bg-canvas)]" style={{ marginLeft: -Math.round(size * 0.3) }}>
        <TokenIcon symbol={pool.quote} size={size} />
      </span>
    </span>
  );
}

function Stat({ label, tip, children, note }: { label: string; tip: string; children: React.ReactNode; note: React.ReactNode }) {
  return (
    <div className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
      <dt className="t-label-sm flex items-center gap-1.5 text-secondary">
        {label}
        <InfoTip label={label}>{tip}</InfoTip>
      </dt>
      <dd className="flex flex-col gap-2">
        <span className="t-data-lg text-primary">{children}</span>
        <span className="t-data-sm text-secondary">{note}</span>
      </dd>
    </div>
  );
}

export function PoolHeader() {
  const { pool } = usePool();
  const [inverted, setInverted] = useState(false);
  const [from, to] = inverted ? [pool.quote, pool.base] : [pool.base, pool.quote];
  const price = poolPrice(pool, inverted);
  const [tvlInt, tvlDim] = splitCompactUsd(pool.tvlUsd);
  const [volInt, volDim] = splitCompactUsd(pool.volume24hUsd);
  const apr = totalApr(pool);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <PairIcons pool={pool} size={56} />
        <div className="flex flex-col gap-2">
          <h1 className="t-display-lg text-primary">{poolLabel(pool)}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="t-label-sm rounded-xs bg-raised px-2 py-1 text-primary">{formatPercent(pool.fee)} fee</span>
            <span className="t-label-sm flex items-center gap-1.5 rounded-xs bg-raised px-2 py-1 text-primary">
              <NetworkBadge id="eth" size={14} />
              ETH Mainnet
            </span>
            <span className="t-body-sm text-secondary">Supply both tokens. Earn {formatPercent(pool.fee)} of every swap.</span>
          </div>
        </div>
      </div>
      <CheckerStrip />

      <dl className="grid grid-cols-2 overflow-hidden rounded-lg bg-surface lg:grid-cols-4">
        <div className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
          <dt className="t-label-sm flex items-center gap-1.5 text-secondary">
            Price
            <InfoTip label="Price">The pool price, set by the ratio of its reserves. It matches the swap screen before fees and impact.</InfoTip>
          </dt>
          <dd className="flex flex-col gap-2">
            <span className="t-data-lg text-primary">
              {formatNumber(price, 2, 4)} <span className="text-secondary">{to}</span>
            </span>
            <button
              type="button"
              onClick={() => setInverted((state) => !state)}
              aria-label={`Price per 1 ${from}. Show the price of ${to} in ${from}`}
              className="tap-target t-data-sm flex items-center gap-1.5 self-start text-secondary transition-colors hover:text-primary"
            >
              per 1 {from}
              <RefreshIcon size={12} />
            </button>
          </dd>
        </div>
        <Stat label="TVL" tip="Total value locked: both reserves at market price." note={formatUsd(pool.tvlUsd)}>
          {tvlInt}
          <span className="text-secondary">{tvlDim}</span>
        </Stat>
        <Stat label="24h volume" tip="Swaps routed through this pool in the past 24 hours, in USD." note={`${formatUsd(pool.volume24hUsd * pool.fee)} in fees`}>
          {volInt}
          <span className="text-secondary">{volDim}</span>
        </Stat>
        <div className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
          <dt className="t-label-sm flex items-center gap-1.5 text-secondary">
            Est. APR
            <InfoTip label="Est. APR" align="end">
              <span className="flex flex-col gap-2">
                <span>Variable, not compounded. Not guaranteed.</span>
                <span className="t-data-sm flex justify-between gap-4">
                  <span className="text-secondary">Swap fees, past 7 days</span>
                  {formatPercent(pool.apr)}
                </span>
                <span className="t-data-sm flex justify-between gap-4">
                  <span className="text-secondary">BEAT incentives</span>
                  {formatPercent(pool.incentiveApr)}
                </span>
              </span>
            </InfoTip>
          </dt>
          <dd className="flex flex-col gap-2">
            <span className="t-data-lg text-accent">{formatPercent(apr)}</span>
            <span className="t-data-sm text-secondary">
              {pool.incentiveApr > 0 ? `${formatPercent(pool.apr)} fees + ${formatPercent(pool.incentiveApr)} BEAT` : "Swap fees only"}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
