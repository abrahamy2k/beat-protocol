// The demo wallet's portfolio, built from the same mock data every screen uses: wallet balances
// and prices from swap.ts, staking rates from staking.ts, the TIER share price, and the LP
// position from pools.ts. The staked amount, reward accrual and activity are demo data.

import { getPool, INITIAL_POSITIONS, positionValue, poolLabel, type Pool } from "./pools";
import { NETWORKS, type Network } from "./staking";
import { INITIAL_BALANCES, NETWORK_FEE_USD, USD_PRICE, type TokenSymbol } from "./swap";

const DAY = 24 * 60 * 60 * 1000;
/** The demo runs on a fixed day so the dates match the rest of the product. */
export const DEMO_NOW = Date.UTC(2026, 11, 1, 12);

export const TIER_APY = 0.113;
/** Demo vault deposit on 17 Nov 2026. TIER unlocks 45 to 60 days later. */
export const TIER_UNLOCK = "1 to 16 Jan 2027";

/** Demo stake: 2,500 BEAT on ETH Mainnet since 15 Oct 2026, rewards last claimed on 12 Nov. */
const STAKE = { amount: 2500, network: NETWORKS[0], lastClaim: Date.UTC(2026, 10, 12, 12) };

export type Balances = Record<TokenSymbol, number>;

export type PortfolioState = {
  balances: Balances;
  staked: number;
  stakingRewards: number;
  /** TIER shares held count as the vault position, not idle tokens. */
  tierShares: number;
  lpTokens: number;
  lpFees: number;
};

export type Bucket = "wallet" | "staked" | "vault" | "liquidity";

export const BUCKETS: { id: Bucket; label: string }[] = [
  { id: "staked", label: "Staked" },
  { id: "vault", label: "Vault" },
  { id: "liquidity", label: "Liquidity" },
  { id: "wallet", label: "Idle in wallet" },
];

function accrued(amount: number, apy: number, since: number) {
  return amount * apy * ((DEMO_NOW - since) / (365 * DAY));
}

export function lpPool(): Pool {
  const pool = getPool(INITIAL_POSITIONS[0].poolId);
  if (!pool) throw new Error("Demo LP pool is missing");
  return pool;
}

export function stakeNetwork(): Network {
  return STAKE.network;
}

export function initialPortfolio(): PortfolioState {
  return {
    balances: { ...INITIAL_BALANCES },
    staked: STAKE.amount,
    stakingRewards: Math.round(accrued(STAKE.amount, STAKE.network.apy, STAKE.lastClaim) * 100) / 100,
    tierShares: INITIAL_BALANCES.TIER,
    lpTokens: INITIAL_POSITIONS[0].lpTokens,
    lpFees: INITIAL_POSITIONS[0].unclaimedFees,
  };
}

export function emptyPortfolio(): PortfolioState {
  return {
    balances: { BEAT: 0, TIER: 0, USDC: 0, USDT: 0 },
    staked: 0,
    stakingRewards: 0,
    tierShares: 0,
    lpTokens: 0,
    lpFees: 0,
  };
}

/** Idle tokens: everything in the wallet except TIER, which is the vault position. */
export const IDLE_TOKENS: TokenSymbol[] = ["BEAT", "USDC", "USDT"];

export type Summary = {
  total: number;
  buckets: Record<Bucket, number>;
  lp: ReturnType<typeof positionValue>;
  claimableUsd: number;
  /** Est. yearly yield in USD across earning positions. */
  yearlyUsd: number;
};

export function lpApr(pool: Pool) {
  return pool.apr + pool.incentiveApr;
}

export function summarize(state: PortfolioState): Summary {
  const pool = lpPool();
  const lp = positionValue(pool, state.lpTokens);
  const wallet = IDLE_TOKENS.reduce((sum, token) => sum + state.balances[token] * USD_PRICE[token], 0);
  const staked = (state.staked + state.stakingRewards) * USD_PRICE.BEAT;
  const vault = state.tierShares * USD_PRICE.TIER;
  const liquidity = lp.usd + state.lpFees * USD_PRICE[pool.quote];
  const claimableUsd = state.stakingRewards * USD_PRICE.BEAT + state.lpFees * USD_PRICE[pool.quote];
  const yearlyUsd = state.staked * USD_PRICE.BEAT * STAKE.network.apy + vault * TIER_APY + lp.usd * lpApr(pool);
  return {
    total: wallet + staked + vault + liquidity,
    buckets: { wallet, staked, vault, liquidity },
    lp,
    claimableUsd,
    yearlyUsd,
  };
}

/** One claim per contract, so each source with a balance costs one network fee. */
export function claimPlan(state: PortfolioState) {
  const pool = lpPool();
  const items = [
    state.stakingRewards > 0 && {
      id: "staking" as const,
      label: "BEAT Staking",
      amount: state.stakingRewards,
      token: "BEAT" as TokenSymbol,
      usd: state.stakingRewards * USD_PRICE.BEAT,
    },
    state.lpFees > 0 && {
      id: "pool" as const,
      label: `${poolLabel(pool)} fees`,
      amount: state.lpFees,
      token: pool.quote as TokenSymbol,
      usd: state.lpFees * USD_PRICE[pool.quote],
    },
  ].filter((item) => item !== false);
  const usd = items.reduce((sum, item) => sum + item.usd, 0);
  const feeUsd = items.length * NETWORK_FEE_USD;
  return { items, usd, feeUsd, feeShare: usd > 0 ? feeUsd / usd : 0 };
}

export type ClaimId = ReturnType<typeof claimPlan>["items"][number]["id"];

/** Moves one claimed reward into the wallet. Value moves, the total stays the same. */
export function applyClaim(state: PortfolioState, id: ClaimId): PortfolioState {
  if (id === "staking") {
    return { ...state, stakingRewards: 0, balances: { ...state.balances, BEAT: state.balances.BEAT + state.stakingRewards } };
  }
  const quote = lpPool().quote;
  return { ...state, lpFees: 0, balances: { ...state.balances, [quote]: state.balances[quote] + state.lpFees } };
}

// Net worth history. Deterministic, so server and client draw the same line.

export type NetWorthTimeframe = "1D" | "1W" | "1M" | "ALL";
export const NET_WORTH_TIMEFRAMES: NetWorthTimeframe[] = ["1D", "1W", "1M", "ALL"];
export const HISTORY_POINTS = 72;

type Shape = { span: number; start: number; noise: number; seed: number; label: string; steps?: [number, number][] };

/** `start` is the value at the left edge as a share of today's total. `steps` are deposits: [progress, share]. */
const SHAPES: Record<NetWorthTimeframe, Shape> = {
  "1D": { span: DAY, start: 0.9952, noise: 0.0011, seed: 5, label: "Past day" },
  "1W": { span: 7 * DAY, start: 0.9788, noise: 0.0024, seed: 17, label: "Past week" },
  "1M": { span: 30 * DAY, start: 0.9061, noise: 0.003, seed: 29, label: "Past month", steps: [[0.533, 0.0553]] },
  ALL: {
    span: 75 * DAY,
    start: 0.712,
    noise: 0.006,
    seed: 43,
    label: "Since 17 Sep 2026",
    // Liquidity added on 2 Oct, the stake on 15 Oct, the vault deposit on 17 Nov.
    steps: [
      [0.2, 0.129],
      [0.373, 0.04],
      [0.813, 0.0553],
    ],
  },
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type HistoryPoint = { t: number; v: number };

const shapeCache = new Map<NetWorthTimeframe, number[]>();

/** Series as shares of today's total. The last point is always exactly 1. */
function shape(tf: NetWorthTimeframe) {
  const cached = shapeCache.get(tf);
  if (cached) return cached;
  const s = SHAPES[tf];
  const rand = mulberry32(s.seed);
  const walk: number[] = [0];
  for (let i = 1; i < HISTORY_POINTS; i++) walk.push(walk[i - 1] + (rand() - 0.5) * 2 * s.noise);
  const drift = walk[HISTORY_POINTS - 1];
  const stepTotal = (s.steps ?? []).reduce((sum, [, share]) => sum + share, 0);
  const growth = 1 - s.start - stepTotal;
  const out = Array.from({ length: HISTORY_POINTS }, (_, i) => {
    const x = i / (HISTORY_POINTS - 1);
    const deposits = (s.steps ?? []).reduce((sum, [at, share]) => sum + (x >= at ? share : 0), 0);
    return s.start + growth * x + deposits + (walk[i] - x * drift);
  });
  out[HISTORY_POINTS - 1] = 1;
  shapeCache.set(tf, out);
  return out;
}

export function netWorthSeries(tf: NetWorthTimeframe, total: number): HistoryPoint[] {
  const s = SHAPES[tf];
  return shape(tf).map((share, i) => ({
    t: DEMO_NOW - s.span + (i / (HISTORY_POINTS - 1)) * s.span,
    v: share * total,
  }));
}

export function netWorthLabel(tf: NetWorthTimeframe) {
  return SHAPES[tf].label;
}

/** True when the window includes deposits, so the change is not all market movement. */
export function includesDeposits(tf: NetWorthTimeframe) {
  return (SHAPES[tf].steps?.length ?? 0) > 0;
}

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options });
const HOUR_FMT = fmt({ hour: "2-digit", minute: "2-digit", hour12: false });
const DAY_FMT = fmt({ day: "numeric", month: "short" });
const DAY_HOUR_FMT = fmt({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });

export function formatHistoryTick(t: number, tf: NetWorthTimeframe) {
  return tf === "1D" ? HOUR_FMT.format(t) : DAY_FMT.format(t);
}

export function formatHistoryMoment(t: number, tf: NetWorthTimeframe) {
  if (tf === "1D") return HOUR_FMT.format(t);
  if (tf === "1W") return DAY_HOUR_FMT.format(t);
  return DAY_FMT.format(t);
}

// Demo activity, newest first. Amounts match the positions above.

export type Activity = { id: string; date: string; kind: string; detail: string; amount: string; tone?: "positive" };

export const DEMO_ACTIVITY: Activity[] = [
  { id: "a4", date: "28 Nov", kind: "Swap", detail: "1,000 BEAT to USDC", amount: "1,463.83 USDC" },
  { id: "a5", date: "17 Nov", kind: "Deposit", detail: "TIER Vault", amount: "5,000.00 USDC" },
  { id: "a3", date: "12 Nov", kind: "Claim", detail: "BEAT Staking", amount: "+23.97 BEAT", tone: "positive" },
  { id: "a2", date: "15 Oct", kind: "Stake", detail: "ETH Mainnet", amount: "2,500.00 BEAT" },
  { id: "a1", date: "2 Oct", kind: "Add liquidity", detail: "BEAT/USDC", amount: "4,812.50 LP" },
];

export { NETWORK_FEE_USD };
