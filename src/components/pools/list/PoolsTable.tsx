"use client";

import Link from "next/link";
import { useId, useMemo, useState, type ReactNode } from "react";
import { InfoTip } from "@/components/ui/InfoTip";
import { PairIcons } from "./PairIcons";
import { compactUsd, DEFAULT_SORT, nextSort, SORT_LABEL, totalApr, visiblePools, type Sort, type SortKey } from "./pool-list";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon, WarningIcon } from "@/components/ui/icons";
import { formatPercent } from "@/lib/format";
import { poolLabel, POOLS, type Pool, type PoolId } from "@/lib/pools";

export type ListStatus = "ready" | "loading" | "error";

type Props = { status: ListStatus; heldPools: ReadonlySet<PoolId>; onRetry: () => void };

const APR_TIP = (
  <>
    <strong className="font-medium">Fees</strong>: swap fees from the last 7 days, annualised against TVL.{" "}
    <strong className="font-medium">BEAT</strong>: rewards paid to liquidity providers of incentivised pools. Both change with volume and
    prices.
  </>
);

function Money({ value }: { value: number }) {
  const [int, dim] = compactUsd(value);
  return (
    <>
      {int}
      <span className="text-secondary">{dim}</span>
    </>
  );
}

/** Fee APR in lime, BEAT rewards in lavender, at their share of the total. */
function AprSplit({ pool }: { pool: Pool }) {
  const total = totalApr(pool);
  return (
    <span className="flex flex-col gap-1.5">
      <span className="t-data-md text-primary">{formatPercent(total)}</span>
      <span aria-hidden="true" className="flex h-1 w-16 gap-px overflow-hidden rounded-full bg-raised">
        <span className="h-full bg-accent" style={{ width: `${(pool.apr / total) * 100}%` }} />
        {pool.incentiveApr > 0 && <span className="h-full flex-1 bg-[var(--lavender-300)]" />}
      </span>
      <span className="t-data-sm text-secondary">
        {formatPercent(pool.apr)} fees{pool.incentiveApr > 0 ? ` + ${formatPercent(pool.incentiveApr)} BEAT` : ""}
      </span>
    </span>
  );
}

function Chips({ pool, held }: { pool: Pool; held: boolean }) {
  if (!held && pool.incentiveApr === 0) return null;
  return (
    <span className="flex flex-wrap gap-1.5">
      {pool.incentiveApr > 0 && <span className="t-label-sm rounded-xs bg-chip px-1.5 py-0.5 text-primary">BEAT rewards</span>}
      {held && <span className="t-label-sm rounded-xs bg-accent px-1.5 py-0.5 text-on-accent">Your pool</span>}
    </span>
  );
}

function SortArrow({ active, dir }: { active: boolean; dir: Sort["dir"] }) {
  return (
    <ChevronDownIcon
      size={14}
      className={`shrink-0 transition-transform ${active ? "text-primary" : "text-tertiary"} ${active && dir === "asc" ? "rotate-180" : ""}`}
    />
  );
}

function SortHeader({ column, sort, onSort, children }: { column: SortKey; sort: Sort; onSort: (key: SortKey) => void; children?: ReactNode }) {
  const active = sort.key === column;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === "desc" ? "descending" : "ascending") : "none"} className="px-4 text-right font-normal">
      <span className="inline-flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => onSort(column)}
          className={`tap-target inline-flex items-center gap-1 [text-transform:inherit] transition-colors hover:text-primary ${active ? "text-primary" : ""}`}
        >
          <span className="sr-only">Sort by </span>
          {SORT_LABEL[column]}
          <SortArrow active={active} dir={sort.dir} />
        </button>
        {children}
      </span>
    </th>
  );
}

const SHORT_LABEL: Record<SortKey, string> = { tvl: "TVL", volume: "Volume", apr: "APR" };
const SORT_OPTIONS: Array<{ value: string; label: string }> = (["tvl", "volume", "apr"] as const).flatMap((key) => [
  { value: `${key}-desc`, label: `${SHORT_LABEL[key]}, highest` },
  { value: `${key}-asc`, label: `${SHORT_LABEL[key]}, lowest` },
]);

function Toolbar({
  query,
  onQuery,
  incentivisedOnly,
  onIncentivised,
  sort,
  onSort,
  disabled,
}: {
  query: string;
  onQuery: (value: string) => void;
  incentivisedOnly: boolean;
  onIncentivised: (value: boolean) => void;
  sort: Sort;
  onSort: (sort: Sort) => void;
  disabled: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label htmlFor={`${id}-search`} className="sr-only">
        Search pools by token
      </label>
      <div className="relative sm:w-[280px]">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.67" aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary">
          <circle cx="9" cy="9" r="5.8" />
          <path d="m13.3 13.3 3.4 3.4" strokeLinecap="round" />
        </svg>
        <input
          id={`${id}-search`}
          type="search"
          value={query}
          disabled={disabled}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search by token"
          autoComplete="off"
          spellCheck={false}
          className="t-body-md h-11 w-full rounded-sm bg-field pl-9 pr-3 text-primary placeholder:text-placeholder disabled:opacity-50"
        />
      </div>

      <div className="flex items-center justify-between gap-3 sm:contents">
        <label className="t-label-md flex h-11 shrink-0 cursor-pointer items-center gap-3 whitespace-nowrap text-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
          <input
            type="checkbox"
            role="switch"
            checked={incentivisedOnly}
            disabled={disabled}
            onChange={(event) => onIncentivised(event.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative h-6 w-10 shrink-0 rounded-full bg-field transition-colors peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-primary after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-on-accent motion-reduce:after:transition-none"
          />
          Incentivised only
        </label>

        {/* Phones have no column headers, so sorting lives here. */}
        <div className="relative min-w-0 lg:hidden">
          <label htmlFor={`${id}-sort`} className="sr-only">
            Sort pools
          </label>
          <select
            id={`${id}-sort`}
            value={`${sort.key}-${sort.dir}`}
            disabled={disabled}
            onChange={(event) => {
              const [key, dir] = event.target.value.split("-") as [SortKey, Sort["dir"]];
              onSort({ key, dir });
            }}
            className="t-label-md h-11 w-full min-w-0 appearance-none truncate rounded-sm bg-field pl-3 pr-9 text-primary disabled:opacity-50"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary" />
        </div>
      </div>
    </div>
  );
}

function Bar({ className = "" }: { className?: string }) {
  return <span className={`block animate-pulse rounded-xs bg-raised motion-reduce:animate-none ${className}`} />;
}

function LoadingRows() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      {POOLS.map((pool) => (
        <div key={pool.id} className="flex h-[88px] items-center gap-4 border-b border-line px-4">
          <span className="size-7 animate-pulse rounded-full bg-raised motion-reduce:animate-none" />
          <Bar className="h-4 w-28" />
          <Bar className="ml-auto hidden h-4 w-16 lg:block" />
          <Bar className="hidden h-4 w-20 lg:block" />
          <Bar className="hidden h-4 w-20 lg:block" />
          <Bar className="h-4 w-20" />
          <Bar className="hidden h-10 w-32 lg:block" />
        </div>
      ))}
    </div>
  );
}

function Message({ icon, title, body, action }: { icon?: ReactNode; title: string; body: string; action: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 border-b border-line px-4 py-10 sm:items-center sm:text-center">
      {icon}
      <div className="flex flex-col gap-1">
        <p className="t-label-md text-primary">{title}</p>
        <p className="t-body-sm max-w-sm text-secondary">{body}</p>
      </div>
      <div className="w-full sm:w-auto">{action}</div>
    </div>
  );
}

function ActionLink({ pool, held, className = "" }: { pool: Pool; held: boolean; className?: string }) {
  return (
    <Link
      href={`/pools/${pool.id}`}
      aria-label={`${held ? "Manage" : "Add liquidity to"} ${poolLabel(pool)}`}
      className={`t-button-lg relative z-10 inline-flex h-10 items-center justify-center whitespace-nowrap rounded-sm px-4 transition-colors ${
        held ? "text-primary underline underline-offset-4 hover:text-secondary" : "bg-field text-primary hover:brightness-125"
      } ${className}`}
    >
      {held ? "Manage" : "Add liquidity"}
    </Link>
  );
}

export function PoolsTable({ status, heldPools, onRetry }: Props) {
  const [query, setQuery] = useState("");
  const [incentivisedOnly, setIncentivisedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const pools = useMemo(() => visiblePools(POOLS, { query, incentivisedOnly, sort }), [query, incentivisedOnly, sort]);
  const ready = status === "ready";
  const filtered = query.trim() !== "" || incentivisedOnly;

  const clear = () => {
    setQuery("");
    setIncentivisedOnly(false);
  };

  const noResults = (
    <Message
      title={query.trim() ? `No pools match “${query.trim()}”` : "No pools match these filters"}
      body={
        incentivisedOnly && query.trim()
          ? "Try another token, or include pools without BEAT rewards."
          : "Pools pair BEAT or TIER with USDC or USDT. Try one of those."
      }
      action={
        <Button variant="secondary" onClick={clear} className="sm:w-auto">
          Clear filters
        </Button>
      }
    />
  );

  return (
    <section id="all-pools" aria-labelledby="all-pools-title" aria-busy={status === "loading" || undefined} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-baseline gap-3">
          <h2 id="all-pools-title" className="t-label-md text-primary">
            All pools
          </h2>
          {ready && (
            <span className="t-label-sm text-secondary" aria-live="polite">
              {filtered ? `${pools.length} of ${POOLS.length}` : `${POOLS.length} pools`}
            </span>
          )}
        </div>
        <Toolbar
          query={query}
          onQuery={setQuery}
          incentivisedOnly={incentivisedOnly}
          onIncentivised={setIncentivisedOnly}
          sort={sort}
          onSort={setSort}
          disabled={!ready}
        />
      </div>

      <div className="border-t border-line">
        {status === "loading" ? (
          <>
            <p className="sr-only" role="status">
              Loading pools
            </p>
            <LoadingRows />
          </>
        ) : status === "error" ? (
          <div role="alert">
            <Message
              icon={<WarningIcon size={20} className="text-warning" />}
              title="Pools did not load"
              body="The pool data did not come back from the network. Your funds are safe, nothing was sent."
              action={
                <Button variant="secondary" onClick={onRetry} className="sm:w-auto">
                  Try again
                </Button>
              }
            />
          </div>
        ) : pools.length === 0 ? (
          noResults
        ) : (
          <>
            {/* Desktop: a sortable table. Each row opens the pool. */}
            <table className="hidden w-full border-collapse lg:table">
              <caption className="sr-only">Liquidity pools, sorted by {SORT_LABEL[sort.key]}, {sort.dir === "desc" ? "high to low" : "low to high"}</caption>
              <thead>
                <tr className="t-label-sm h-11 border-b border-line text-secondary">
                  <th scope="col" className="px-4 text-left font-normal">
                    Pool
                  </th>
                  <th scope="col" className="px-4 text-right font-normal">
                    Fee
                  </th>
                  <SortHeader column="tvl" sort={sort} onSort={(key) => setSort((s) => nextSort(s, key))} />
                  <SortHeader column="volume" sort={sort} onSort={(key) => setSort((s) => nextSort(s, key))} />
                  <SortHeader column="apr" sort={sort} onSort={(key) => setSort((s) => nextSort(s, key))}>
                    <InfoTip label="How APR works" align="end">
                      {APR_TIP}
                    </InfoTip>
                  </SortHeader>
                  <th scope="col" className="px-4 text-right font-normal">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {pools.map((pool) => {
                  const held = heldPools.has(pool.id);
                  return (
                    <tr
                      key={pool.id}
                      className="group relative h-[88px] border-b border-line transition-colors hover:bg-surface has-[a[data-row]:focus-visible]:bg-surface has-[a[data-row]:focus-visible]:shadow-[inset_0_0_0_2px_var(--color-accent-primary)] [--ring:var(--color-bg-canvas)] hover:[--ring:var(--color-bg-surface)]"
                    >
                      <th scope="row" className="px-4 text-left font-normal">
                        <span className="flex items-center gap-3">
                          <PairIcons base={pool.base} quote={pool.quote} />
                          <span className="flex flex-col gap-1">
                            <Link
                              href={`/pools/${pool.id}`}
                              data-row
                              className="t-label-md text-primary after:absolute after:inset-0 focus-visible:outline-none!"
                            >
                              {poolLabel(pool)}
                            </Link>
                            <Chips pool={pool} held={held} />
                          </span>
                        </span>
                      </th>
                      <td className="t-data-md px-4 text-right text-secondary">{formatPercent(pool.fee)}</td>
                      <td className="t-data-md px-4 text-right text-primary">
                        <Money value={pool.tvlUsd} />
                      </td>
                      <td className="t-data-md px-4 text-right text-primary">
                        <Money value={pool.volume24hUsd} />
                      </td>
                      <td className="px-4 text-right">
                        <span className="inline-flex justify-end text-right [&>span]:items-end">
                          <AprSplit pool={pool} />
                        </span>
                      </td>
                      <td className="w-[1%] px-4 text-right">
                        <ActionLink pool={pool} held={held} className="min-w-[132px]" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Phones and tablets: one card per pool, same order and data. */}
            <ul className="flex flex-col lg:hidden" aria-label="Liquidity pools">
              {pools.map((pool) => {
                const held = heldPools.has(pool.id);
                return (
                  <li
                    key={pool.id}
                    className="relative flex flex-col gap-4 border-b border-line px-1 py-5 has-[a[data-row]:focus-visible]:bg-surface has-[a[data-row]:focus-visible]:shadow-[inset_0_0_0_2px_var(--color-accent-primary)] [--ring:var(--color-bg-canvas)]"
                  >
                    <div className="flex items-center gap-3">
                      <PairIcons base={pool.base} quote={pool.quote} size={32} />
                      <div className="flex flex-col gap-1">
                        <Link href={`/pools/${pool.id}`} data-row className="t-label-md text-primary after:absolute after:inset-0 focus-visible:outline-none!">
                          {poolLabel(pool)}
                        </Link>
                        <Chips pool={pool} held={held} />
                      </div>
                      <span className="t-data-sm ml-auto text-secondary">{formatPercent(pool.fee)} fee</span>
                    </div>
                    <dl className="grid grid-cols-3 gap-3">
                      <div className="flex flex-col gap-1">
                        <dt className="t-label-sm text-secondary">TVL</dt>
                        <dd className="t-data-md text-primary">
                          <Money value={pool.tvlUsd} />
                        </dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="t-label-sm text-secondary">Volume 24h</dt>
                        <dd className="t-data-md text-primary">
                          <Money value={pool.volume24hUsd} />
                        </dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="t-label-sm flex items-center gap-1 text-secondary">
                          APR
                          <span className="relative z-10 inline-flex">
                            <InfoTip label="How APR works" align="end">
                              {APR_TIP}
                            </InfoTip>
                          </span>
                        </dt>
                        <dd>
                          <AprSplit pool={pool} />
                        </dd>
                      </div>
                    </dl>
                    <ActionLink pool={pool} held={held} className={held ? "self-start px-0" : "w-full"} />
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
