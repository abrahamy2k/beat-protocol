// Pure helpers for the pools index: totals, search, filter and sort. No React, so they are easy to test.

import { formatNumber } from "@/lib/format";
import { POOLS, type Pool } from "@/lib/pools";
import { TOKENS } from "@/lib/swap";

export type SortKey = "tvl" | "volume" | "apr";
export type SortDir = "desc" | "asc";
export type Sort = { key: SortKey; dir: SortDir };

export const SORT_LABEL: Record<SortKey, string> = { tvl: "TVL", volume: "Volume 24h", apr: "APR" };
export const DEFAULT_SORT: Sort = { key: "tvl", dir: "desc" };

export function totalApr(pool: Pool) {
  return pool.apr + pool.incentiveApr;
}

export function fees24h(pool: Pool) {
  return pool.volume24hUsd * pool.fee;
}

export function protocolTotals(pools: Pool[] = POOLS) {
  return {
    liquidity: pools.reduce((sum, p) => sum + p.tvlUsd, 0),
    volume24h: pools.reduce((sum, p) => sum + p.volume24hUsd, 0),
    fees24h: pools.reduce((sum, p) => sum + fees24h(p), 0),
    pools: pools.length,
    incentivised: pools.filter((p) => p.incentiveApr > 0).length,
  };
}

/** Matches the start of a symbol, a token name word or the pair label: "beat", "teth", "tier/us". "eth" finds nothing. */
export function matchesQuery(pool: Pool, query: string) {
  const terms = query.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (terms.length === 0) return true;
  const pair = `${pool.base}/${pool.quote}`.toLowerCase();
  const words = [pool.base, pool.quote, TOKENS[pool.base].name, TOKENS[pool.quote].name].join(" ").toLowerCase().split(/\s+/);
  return terms.every((term) => pair.startsWith(term) || words.some((word) => word.startsWith(term)));
}

const VALUE: Record<SortKey, (pool: Pool) => number> = {
  tvl: (p) => p.tvlUsd,
  volume: (p) => p.volume24hUsd,
  apr: totalApr,
};

/** Sorts by the chosen column. Ties fall back to 24h volume, then to the pair label, so the order never jumps. */
export function sortPools(pools: Pool[], sort: Sort) {
  const sign = sort.dir === "desc" ? -1 : 1;
  const value = VALUE[sort.key];
  return [...pools].sort((a, b) => {
    const diff = value(a) - value(b);
    // Pools built from equal depth differ by cents at most. Within 0.01% of each other is a tie.
    if (Math.abs(diff) > Math.max(Math.abs(value(a)), Math.abs(value(b))) * 1e-4) return sign * diff;
    const volume = b.volume24hUsd - a.volume24hUsd;
    if (volume !== 0) return volume;
    return a.id.localeCompare(b.id);
  });
}

export function visiblePools(pools: Pool[], { query, incentivisedOnly, sort }: { query: string; incentivisedOnly: boolean; sort: Sort }) {
  const filtered = pools.filter((p) => matchesQuery(p, query) && (!incentivisedOnly || p.incentiveApr > 0));
  return sortPools(filtered, sort);
}

/** Next sort after a header click: a new column starts high to low, the same column flips. */
export function nextSort(current: Sort, key: SortKey): Sort {
  if (current.key !== key) return { key, dir: "desc" };
  return { key, dir: current.dir === "desc" ? "asc" : "desc" };
}

/** 2439718.8 becomes ["$2", ".44M"], so the decimals and the unit can be dimmed. */
export function compactUsd(value: number): [string, string] {
  const units: Array<[number, string]> = [
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"],
  ];
  for (const [size, unit] of units) {
    if (Math.abs(value) >= size) {
      const [int, dec] = formatNumber(value / size, 2).split(".");
      return [`$${int}`, `.${dec}${unit}`];
    }
  }
  const [int, dec] = formatNumber(value, 2).split(".");
  return [`$${int}`, `.${dec}`];
}
