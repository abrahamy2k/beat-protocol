// Mock liquidity pools. Reserves come from the swap model, so a pool here and a quote on the
// swap screen always agree. Volumes, fees and positions are demo data.

import { pairReserves, SWAP_FEE, USD_PRICE, type Asset, type Stable } from "./swap";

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
  const [baseReserve, quoteReserve] = pairReserves(base, quote);
  const reserves = { base: baseReserve, quote: quoteReserve };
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

/** Base amount that pairs with `quoteAmount` at the current pool price. The inverse of quoteAddLiquidity. */
export function baseForQuote(pool: Pool, quoteAmount: number) {
  return (quoteAmount * pool.reserves.base) / pool.reserves.quote;
}

/** Pool price: quote units per one base unit, or base per quote when inverted. */
export function poolPrice(pool: Pool, inverted = false) {
  return inverted ? pool.reserves.base / pool.reserves.quote : pool.reserves.quote / pool.reserves.base;
}

/** Share of each side by value. Constant product pools hold both sides in equal value. */
export function poolComposition(pool: Pool) {
  const baseUsd = pool.reserves.base * USD_PRICE[pool.base];
  const quoteUsd = pool.reserves.quote * USD_PRICE[pool.quote];
  const total = baseUsd + quoteUsd;
  return {
    base: { amount: pool.reserves.base, usd: baseUsd, weight: total > 0 ? baseUsd / total : 0 },
    quote: { amount: pool.reserves.quote, usd: quoteUsd, weight: total > 0 ? quoteUsd / total : 0 },
  };
}

/**
 * Tokens returned for burning `fraction` (0 to 1) of a position's LP tokens.
 * Removing liquidity is pro rata, so it has no price impact and no swap fee.
 */
export function quoteRemoveLiquidity(pool: Pool, lpTokens: number, fraction: number) {
  const clamped = Math.min(Math.max(fraction, 0), 1);
  const burned = lpTokens * clamped;
  const { base, quote, usd } = positionValue(pool, burned);
  return { lpTokens: burned, base, quote, usd, remaining: lpTokens - burned };
}

/** Pool state after liquidity moves in (positive) or out (negative). Prices stay put. */
export function applyLiquidity(pool: Pool, base: number, quote: number, lpTokens: number): Pool {
  const reserves = { base: pool.reserves.base + base, quote: pool.reserves.quote + quote };
  return {
    ...pool,
    reserves,
    tvlUsd: reserves.base * USD_PRICE[pool.base] + reserves.quote * USD_PRICE[pool.quote],
    lpTokenSupply: pool.lpTokenSupply + lpTokens,
  };
}

export function totalApr(pool: Pool) {
  return pool.apr + pool.incentiveApr;
}

// Chart history. Deterministic, so server and client draw the same bars.

export type PoolMetric = "TVL" | "Volume" | "Fees";
export type PoolTimeframe = "1W" | "1M" | "6M" | "1Y";
export type PoolPoint = { t: number; v: number };

export const POOL_METRICS: PoolMetric[] = ["TVL", "Volume", "Fees"];
export const POOL_TIMEFRAMES: PoolTimeframe[] = ["1W", "1M", "6M", "1Y"];

const DAY_MS = 24 * 60 * 60 * 1000;
/** The demo runs on a fixed day so dates match the rest of the product. */
const SERIES_END = Date.UTC(2026, 11, 1);

/** Daily bars for a week and a month, weekly bars for longer spans. */
const FRAMES: Record<PoolTimeframe, { points: number; step: number; label: string }> = {
  "1W": { points: 7, step: DAY_MS, label: "Past week" },
  "1M": { points: 30, step: DAY_MS, label: "Past month" },
  "6M": { points: 26, step: 7 * DAY_MS, label: "Past 6 months" },
  "1Y": { points: 52, step: 7 * DAY_MS, label: "Past year" },
};

const SEEDS: Record<PoolId, number> = { "beat-usdc": 13, "beat-usdt": 29, "tier-usdc": 47, "tier-usdt": 61 };

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function timeframeSpan(tf: PoolTimeframe) {
  return FRAMES[tf].label;
}

/** Whether a timeframe is drawn in daily or weekly steps. */
export function timeframeStep(tf: PoolTimeframe): "day" | "week" {
  return FRAMES[tf].step === DAY_MS ? "day" : "week";
}

/** One daily volume per day for the past year, scaled so the last seven days add up to `volume7dUsd`. */
function dailyVolumes(pool: Pool) {
  const rand = random(SEEDS[pool.id]);
  const days = 364;
  const raw = Array.from({ length: days }, (_, i) => {
    const trend = 0.55 + 0.45 * (i / (days - 1));
    const weekly = 1 + 0.12 * Math.sin((i / 7) * Math.PI * 2);
    return trend * weekly * (0.6 + rand() * 0.8);
  });
  const lastWeek = raw.slice(-7).reduce((sum, v) => sum + v, 0);
  return raw.map((v) => (v / lastWeek) * pool.volume7dUsd);
}

/** Daily TVL for the past year, ending on today's TVL. */
function dailyTvl(pool: Pool) {
  const rand = random(SEEDS[pool.id] + 101);
  const days = 364;
  const walk: number[] = [0];
  for (let i = 1; i < days; i++) walk.push(walk[i - 1] + (rand() - 0.5) * 0.012);
  const drift = walk[days - 1];
  return walk.map((w, i) => {
    const x = i / (days - 1);
    const growth = 0.62 + 0.38 * x * x * (3 - 2 * x);
    return pool.tvlUsd * growth * (1 + w - x * drift);
  });
}

const seriesCache = new Map<string, PoolPoint[]>();

/**
 * History for the chart. TVL is a level, so each point is the value at the end of the step.
 * Volume and fees are flows, so each point adds up the days in its step.
 */
export function getPoolSeries(pool: Pool, metric: PoolMetric, tf: PoolTimeframe): PoolPoint[] {
  const key = `${pool.id}-${metric}-${tf}`;
  const cached = seriesCache.get(key);
  if (cached) return cached;

  const { points, step } = FRAMES[tf];
  const daysPerPoint = step / DAY_MS;
  const daily = metric === "TVL" ? dailyTvl(pool) : dailyVolumes(pool).map((v) => (metric === "Fees" ? v * pool.fee : v));
  const series = Array.from({ length: points }, (_, i) => {
    const endDay = daily.length - (points - 1 - i) * daysPerPoint;
    const slice = daily.slice(endDay - daysPerPoint, endDay);
    const v = metric === "TVL" ? slice[slice.length - 1] : slice.reduce((sum, x) => sum + x, 0);
    return { t: SERIES_END - (points - 1 - i) * step, v };
  });

  seriesCache.set(key, series);
  return series;
}

/** Headline figure for a metric: the latest TVL, or the total volume or fees over the span. */
export function seriesHeadline(series: PoolPoint[], metric: PoolMetric) {
  if (series.length === 0) return 0;
  return metric === "TVL" ? series[series.length - 1].v : series.reduce((sum, p) => sum + p.v, 0);
}
