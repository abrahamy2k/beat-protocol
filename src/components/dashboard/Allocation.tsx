"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { formatPercent, formatUsd } from "@/lib/format";
import { BUCKETS, type Bucket } from "@/lib/portfolio";
import { useReducedMotion } from "@/lib/use-media-query";

/** Earning money gets colour, idle money stays ink. The legend carries the numbers, so colour is never the only cue. */
const FILL: Record<Bucket, string> = {
  staked: "bg-accent",
  vault: "bg-[var(--lavender-300)]",
  liquidity: "bg-primary",
  wallet: "bg-field",
};

type Props = { buckets: Record<Bucket, number>; total: number; yearlyUsd: number };

export function Allocation({ buckets, total, yearlyUsd }: Props) {
  const reduceMotion = useReducedMotion();
  const idleShare = total > 0 ? buckets.wallet / total : 0;
  const earning = total - buckets.wallet;

  return (
    <section aria-labelledby="allocation-title" className="flex flex-col gap-4 rounded-lg bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="allocation-title" className="t-label-md text-primary">
          Allocation
        </h2>
        <p className="t-data-sm text-secondary">
          Earning {formatUsd(earning, 0)} · est. {formatUsd(yearlyUsd, 0)} a year
        </p>
      </div>

      {/* Segmented strip. Each segment grows from the left in order, like a trace. */}
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-xs" aria-hidden="true">
        {BUCKETS.map((bucket, index) => {
          const share = total > 0 ? buckets[bucket.id] / total : 0;
          if (share <= 0) return null;
          return (
            <motion.span
              key={bucket.id}
              className={`h-full origin-left ${FILL[bucket.id]}`}
              style={{ flexBasis: `${share * 100}%`, minWidth: 4 }}
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.15 + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
            />
          );
        })}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {BUCKETS.map((bucket) => {
          const value = buckets[bucket.id];
          const share = total > 0 ? value / total : 0;
          return (
            <div key={bucket.id} className="flex flex-col gap-1">
              <dt className="t-body-sm flex items-center gap-2 text-secondary">
                <span aria-hidden="true" className={`size-2 shrink-0 ${FILL[bucket.id]} ${bucket.id === "wallet" ? "outline outline-1 outline-line-strong" : ""}`} />
                {bucket.label}
              </dt>
              <dd className="t-data-md text-primary">
                {formatUsd(value)}
                <span className="t-data-sm ml-2 text-secondary">{formatPercent(share, 1)}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      {idleShare >= 0.5 && (
        <p className="t-body-sm border-t border-line pt-4 text-secondary">
          {formatPercent(idleShare, 0)} of your portfolio is idle and earns nothing.{" "}
          <Link href="/vaults/tier" className="text-primary underline underline-offset-4">
            See the TIER Vault for USDC
          </Link>
        </p>
      )}
    </section>
  );
}
