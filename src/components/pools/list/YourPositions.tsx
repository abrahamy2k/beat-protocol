"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { PairIcons } from "./PairIcons";
import { totalApr } from "./pool-list";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useWallet } from "@/components/wallet/WalletContext";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { getPool, poolLabel, positionValue, POOLS, type LpPosition } from "@/lib/pools";

/** The pool to suggest when the wallet has no liquidity: the best total APR. */
const SUGGESTED = [...POOLS].sort((a, b) => totalApr(b) - totalApr(a))[0];

/** The brand's pixel motif. The centre cell beats while the position earns. */
function EarningMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 text-accent">
      <path d="M0 0h8v8H0zM16 0h8v8h-8zM0 16h8v8H0zM16 16h8v8h-8z" fill="currentColor" />
      <rect x="8" y="8" width="8" height="8" fill="currentColor" className="motif-beat" />
    </svg>
  );
}

function PositionCard({ position }: { position: LpPosition }) {
  const pool = getPool(position.poolId);
  if (!pool) return null;
  const value = positionValue(pool, position.lpTokens);
  const label = poolLabel(pool);
  const rows = [
    { term: "Share of pool", detail: formatPercent(value.share, 3) },
    { term: "Pooled", detail: `${formatNumber(value.base)} ${pool.base} + ${formatNumber(value.quote)} ${pool.quote}` },
    { term: "Unclaimed fees", detail: `${formatNumber(position.unclaimedFees)} ${pool.quote}` },
    { term: "Current APR", detail: formatPercent(totalApr(pool)) },
  ];

  return (
    <li className="group relative flex flex-col gap-6 rounded-lg bg-surface p-4 transition-colors focus-within:bg-raised hover:bg-raised sm:p-6 lg:flex-row lg:items-center lg:gap-10 [--ring:var(--color-bg-surface)] hover:[--ring:var(--color-bg-raised)] focus-within:[--ring:var(--color-bg-raised)]">
      <div className="flex flex-col gap-6 lg:w-[300px] lg:shrink-0">
        <div className="flex items-center gap-3">
          <PairIcons base={pool.base} quote={pool.quote} size={32} />
          <div className="flex flex-col gap-1">
            <h3 className="t-display-sm text-primary">
              {/* The whole card opens the pool. The link covers it, the text stays selectable. */}
              <Link href={`/pools/${pool.id}`} className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none!">
                {label}
                <span className="sr-only">, manage position</span>
              </Link>
            </h3>
            <span className="t-label-sm flex items-center gap-1.5 text-secondary">
              <EarningMark />
              Earning {formatPercent(pool.fee)} of swaps
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="t-label-sm text-secondary">Position value</span>
          <span className="t-data-xl text-primary">{formatUsd(value.usd)}</span>
        </div>
      </div>

      <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 lg:grid-cols-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        {rows.map((row) => (
          <div key={row.term} className="flex flex-col gap-1">
            <dt className="t-label-sm text-secondary">{row.term}</dt>
            <dd className={`t-data-md ${row.term === "Unclaimed fees" ? "text-positive" : "text-primary"}`}>{row.detail}</dd>
          </div>
        ))}
      </dl>

      <span aria-hidden="true" className="t-button-lg hidden shrink-0 text-primary underline underline-offset-4 lg:block">
        Manage
      </span>
      {/* Visible focus for the covering link, drawn on the card. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-lg ring-accent ring-offset-2 ring-offset-canvas group-has-[a:focus-visible]:ring-2" />
    </li>
  );
}

function EmptyCard({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-dashed border-line-strong/40 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <p className="t-label-md text-primary">{title}</p>
        <p className="t-body-sm text-secondary">{body}</p>
      </div>
      <div className="shrink-0 sm:w-[200px]">{children}</div>
    </div>
  );
}

export function PositionsSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-[236px] flex-col gap-6 rounded-lg bg-surface p-6 lg:h-[164px]">
      <div className="flex items-center gap-3">
        <span className="size-8 animate-pulse rounded-full bg-raised motion-reduce:animate-none" />
        <span className="h-4 w-32 animate-pulse rounded-xs bg-raised motion-reduce:animate-none" />
      </div>
      <span className="h-8 w-48 animate-pulse rounded-xs bg-raised motion-reduce:animate-none" />
      <span className="mt-auto h-10 w-full animate-pulse rounded-xs bg-raised motion-reduce:animate-none" />
    </div>
  );
}

type Props = { positions: LpPosition[]; loading: boolean };

export function YourPositions({ positions, loading }: Props) {
  const { connected, openConnect } = useWallet();
  const count = connected && !loading ? positions.length : 0;

  return (
    <section aria-labelledby="positions-title" aria-busy={loading || undefined} className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="positions-title" className="t-label-md text-primary">
          Your positions
        </h2>
        {count > 0 && <span className="t-label-sm text-secondary">{count === 1 ? "1 pool" : `${count} pools`}</span>}
      </div>

      {loading ? (
        <PositionsSkeleton />
      ) : !connected ? (
        <EmptyCard title="Connect a wallet to see your positions" body="Your pooled tokens, share of each pool and unclaimed fees show here.">
          <Button onClick={openConnect}>Connect wallet</Button>
        </EmptyCard>
      ) : positions.length === 0 ? (
        <EmptyCard
          title="No liquidity yet"
          body={`Add tokens to a pool to earn a share of its swap fees. Best APR right now: ${poolLabel(SUGGESTED)} at ${formatPercent(totalApr(SUGGESTED))}.`}
        >
          <ButtonLink href={`/pools/${SUGGESTED.id}`}>Add liquidity</ButtonLink>
        </EmptyCard>
      ) : (
        <ul className="flex flex-col gap-4">
          {positions.map((position) => (
            <PositionCard key={position.poolId} position={position} />
          ))}
        </ul>
      )}
    </section>
  );
}
