import { parseAmountInput } from "./amount";

// Mock constant product pools, one per asset against the stables. Sized so the numbers match
// the design: selling 1,000 BEAT returns 1,463.83 USDC with 0.12% price impact.
// TIER trades at its vault share price in a pool of the same depth. USDC and USDT are 1:1.

export type TokenSymbol = "BEAT" | "TIER" | "USDC" | "USDT";
export type Asset = "BEAT" | "TIER";
export type Stable = "USDC" | "USDT";

export const ASSETS: Asset[] = ["BEAT", "TIER"];
export const STABLES: Stable[] = ["USDC", "USDT"];

export const TOKENS: Record<TokenSymbol, { name: string; decimals: number }> = {
  BEAT: { name: "Beat", decimals: 18 },
  TIER: { name: "TIER Vault share", decimals: 18 },
  USDC: { name: "USD Coin", decimals: 6 },
  USDT: { name: "Tether USD", decimals: 6 },
};

export const USD_PRICE: Record<TokenSymbol, number> = { BEAT: 1.47, TIER: 2.47, USDC: 1, USDT: 1 };

/** Stable side of every pool, in USD. The asset side is the same value at the asset's price. */
const POOL_DEPTH_USD = 1_219_859.41;
const ASSET_RESERVES: Record<Asset, number> = { BEAT: 829_836.33, TIER: 493_870.21 };

export const SWAP_FEE = 0.003;
export const SLIPPAGE = 0.005;
export const NETWORK_FEE_USD = 2.14;
export const HIGH_IMPACT = 0.05;

export const INITIAL_BALANCES: Record<TokenSymbol, number> = {
  BEAT: 7590.81943,
  TIER: 2024.29,
  USDC: 46553.9,
  USDT: 12400,
};

export function isStable(token: TokenSymbol): token is Stable {
  return token === "USDC" || token === "USDT";
}

export function reserve(token: TokenSymbol) {
  return isStable(token) ? POOL_DEPTH_USD : ASSET_RESERVES[token];
}

/** Depth of each asset and stable pool relative to BEAT/USDC, the deepest market. */
const PAIR_DEPTH: Record<`${Asset}/${Stable}`, number> = {
  "BEAT/USDC": 1,
  "BEAT/USDT": 0.55,
  "TIER/USDC": 0.4,
  "TIER/USDT": 0.22,
};

/** Reserves of the pool that trades `from` against `to`, in that order. */
export function pairReserves(from: TokenSymbol, to: TokenSymbol): [number, number] {
  const asset = isStable(from) ? (isStable(to) ? null : to) : from;
  const stable = isStable(from) ? from : isStable(to) ? to : null;
  const depth = asset && stable ? PAIR_DEPTH[`${asset}/${stable}`] : 1;
  return [reserve(from) * depth, reserve(to) * depth];
}

export type Quote = {
  from: TokenSymbol;
  to: TokenSymbol;
  amountIn: number;
  amountOut: number;
  /** Units of `to` per one unit of `from`, before fee and impact. */
  rate: number;
  fee: number;
  priceImpact: number;
  minReceived: number;
};

export function getQuote(from: TokenSymbol, to: TokenSymbol, amountIn: number): Quote {
  const [x, y] = pairReserves(from, to);
  const fee = amountIn * SWAP_FEE;
  const net = Math.max(amountIn - fee, 0);
  const amountOut = (y * net) / (x + net);
  return {
    from,
    to,
    amountIn,
    amountOut,
    rate: y / x,
    fee,
    priceImpact: net / (x + net),
    minReceived: amountOut * (1 - SLIPPAGE),
  };
}

/** Normalises typed or pasted amounts, so "46,553.90" reads as 46553.90. See parseAmountInput. */
export function sanitizeAmount(input: string) {
  return parseAmountInput(input, 6);
}
