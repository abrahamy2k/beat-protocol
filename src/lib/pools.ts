// Mock liquidity pools. Reserves come from the swap model, so a pool here and a quote on the
// swap screen always agree. Volumes, fees and positions are demo data.

import { reserve, SWAP_FEE, USD_PRICE, type Asset, type Stable } from "./swap";

export type PoolId = "beat-usdc" | "beat-usdt" | "tier-usdc" | "tier-usdt";

export type Pool = {
  id: PoolId;
  base: Asset;
  quote: Stable;
  /** Fee charged on every swap, paid to liquidity providers. */
  fee: number;
  /** Units of base and quote held by the pool. */
  reserves: { base: number; quote: number };
  tvlUsd: number;
  volume24hUsd: number;
  volume7dUsd: number;
  /** Swap fees over the last 7 days, annualised against TVL. */
  apr: number;
  /** Extra BEAT emissions paid to LP stakers, annualised. Zero when the pool has no incentive. */
  incentiveApr: number;
  lpTokenSupply: number;
};

export type LpPosition = {
  poolId: PoolId;
  lpTokens: number;
  /** Fees earned since the position opened, in quote units. */
  unclaimedFees: number;
  openedAt: string;
};

const VOLUME_7D: Record<PoolId, number> = {
  "beat-usdc": 2_184_300,
  "beat-usdt": 1_046_900,
  "tier-usdc": 612_480,
  "tier-usdt": 318_220,
};

const INCENTIVE_APR: Record<PoolId, number> = {
  "beat-usdc": 0.084,
  "beat-usdt": 0.052,
  "tier-usdc": 0,
  "tier-usdt": 0,
};

function makePool(id: PoolId, base: Asset, quote: Stable): Pool {
  const reserves = { base: reserve(base), quote: reserve(quote) };
  const tvlUsd = reserves.base * USD_PRICE[base] + reserves.quote * USD_PRICE[quote];
  const volume7dUsd = VOLUME_7D[id];
  return {
    id,
    base,
    quote,
    fee: SWAP_FEE,
    reserves,
    tvlUsd,
    volume24hUsd: volume7dUsd / 7,
    volume7dUsd,
    apr: ((volume7dUsd * SWAP_FEE) / tvlUsd) * (365 / 7),
    incentiveApr: INCENTIVE_APR[id],
    lpTokenSupply: Math.sqrt(reserves.base * reserves.quote),
  };
}

export const POOLS: Pool[] = [
  makePool("beat-usdc", "BEAT", "USDC"),
  makePool("beat-usdt", "BEAT", "USDT"),
  makePool("tier-usdc", "TIER", "USDC"),
  makePool("tier-usdt", "TIER", "USDT"),
];

export function getPool(id: string): Pool | undefined {
  return POOLS.find((p) => p.id === id);
}

/** The connected demo wallet holds one position. */
export const INITIAL_POSITIONS: LpPosition[] = [
  { poolId: "beat-usdc", lpTokens: 4_812.5, unclaimedFees: 38.42, openedAt: "2026-10-02" },
];

/** Share of the pool and underlying amounts for a number of LP tokens. */
export function positionValue(pool: Pool, lpTokens: number) {
  const share = pool.lpTokenSupply > 0 ? lpTokens / pool.lpTokenSupply : 0;
  const base = pool.reserves.base * share;
  const quote = pool.reserves.quote * share;
  return { share, base, quote, usd: base * USD_PRICE[pool.base] + quote * USD_PRICE[pool.quote] };
}

/** Quote amount needed to add `baseAmount` at the current pool price, and LP tokens minted. */
export function quoteAddLiquidity(pool: Pool, baseAmount: number) {
  const quoteAmount = (baseAmount * pool.reserves.quote) / pool.reserves.base;
  const lpTokens = (baseAmount / pool.reserves.base) * pool.lpTokenSupply;
  return { quoteAmount, lpTokens, share: lpTokens / (pool.lpTokenSupply + lpTokens) };
}

export function poolLabel(pool: Pool) {
  return `${pool.base}/${pool.quote}`;
}
