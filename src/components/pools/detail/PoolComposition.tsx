"use client";

import { TokenIcon } from "@/components/ui/TokenIcon";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { poolComposition, positionValue } from "@/lib/pools";
import { TOKENS } from "@/lib/swap";
import { useWallet } from "@/components/wallet/WalletContext";
import { usePool } from "./PoolContext";

/** Reserves of each token, their weight by value, and the wallet's slice of the pool. */
export function PoolComposition() {
  const { pool, position } = usePool();
  const { connected } = useWallet();
  const composition = poolComposition(pool);
  const share = connected && position ? positionValue(pool, position.lpTokens).share : 0;
  const rows = [
    { token: pool.base, ...composition.base },
    { token: pool.quote, ...composition.quote },
  ];

  return (
    <div className="flex flex-col gap-6 rounded-lg bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="t-data-sm flex justify-between text-primary">
          {rows.map((row, index) => (
            <span key={row.token} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2 rounded-full ${index === 0 ? "bg-accent" : "bg-field"}`} />
              {row.token} {formatPercent(row.weight)}
            </span>
          ))}
        </div>
        <div
          role="img"
          aria-label={`${rows[0].token} ${formatPercent(rows[0].weight)} and ${rows[1].token} ${formatPercent(rows[1].weight)} of pool value`}
          className="flex h-3 gap-1"
        >
          <span className="h-full rounded-[2px] bg-accent" style={{ width: `${rows[0].weight * 100}%` }} />
          <span className="h-full flex-1 rounded-[2px] bg-field" />
        </div>
      </div>

      <dl className="flex flex-col">
        {rows.map((row) => (
          <div key={row.token} className="flex items-center justify-between gap-4 border-b border-line py-4 first:pt-0">
            <dt className="flex items-center gap-3">
              <TokenIcon symbol={row.token} size={32} />
              <span className="flex flex-col">
                <span className="t-label-display text-primary">{row.token}</span>
                <span className="t-body-sm text-secondary">{TOKENS[row.token].name}</span>
              </span>
            </dt>
            <dd className="flex flex-col items-end gap-1">
              <span className="t-data-md text-primary">
                {formatNumber(row.amount)} <span className="text-secondary">{row.token}</span>
              </span>
              <span className="t-data-sm text-secondary">{formatUsd(row.usd)}</span>
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 pt-4">
          <dt className="t-body-sm text-secondary">LP token supply</dt>
          <dd className="t-data-sm text-primary">{formatNumber(pool.lpTokenSupply)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 pt-3">
          <dt className="t-body-sm text-secondary">Your share</dt>
          <dd className="t-data-sm text-primary">{share > 0 ? formatPercent(share, 4) : <span className="text-secondary">None</span>}</dd>
        </div>
      </dl>
    </div>
  );
}
