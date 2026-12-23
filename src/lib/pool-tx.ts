// Transaction steps for adding liquidity. Each token needs an allowance for the pool contract
// before the pool can pull it, so the sequence is: approve base, approve quote, add.
// A step is skipped when the existing allowance already covers the amount.

import type { Pool, PoolId } from "./pools";
import type { TokenSymbol } from "./swap";

export type AddStep = "approve-base" | "approve-quote" | "add";

/** Allowance each pool contract holds per token, in token units. Keyed by pool, then token. */
export type Allowances = Partial<Record<`${PoolId}:${TokenSymbol}`, number>>;

/** The demo wallet approved USDC for BEAT/USDC when it opened its position. BEAT needs a new approval. */
export const INITIAL_ALLOWANCES: Allowances = { "beat-usdc:USDC": 10_000 };

export function allowanceOf(allowances: Allowances, poolId: PoolId, token: TokenSymbol) {
  return allowances[`${poolId}:${token}`] ?? 0;
}

/**
 * Steps still needed to add `base` and `quote` to `pool`. Approvals are exact, so a larger
 * amount, or the same amount on another pool, needs a new approval.
 */
export function addLiquiditySteps(pool: Pool, base: number, quote: number, allowances: Allowances): AddStep[] {
  const steps: AddStep[] = [];
  if (allowanceOf(allowances, pool.id, pool.base) < base) steps.push("approve-base");
  if (allowanceOf(allowances, pool.id, pool.quote) < quote) steps.push("approve-quote");
  steps.push("add");
  return steps;
}

/** Allowances after an approval of exactly `amount`. */
export function approve(allowances: Allowances, poolId: PoolId, token: TokenSymbol, amount: number): Allowances {
  return { ...allowances, [`${poolId}:${token}`]: amount };
}

/** Allowances after the pool pulls `amount`: what it spends is no longer approved. */
export function spend(allowances: Allowances, poolId: PoolId, token: TokenSymbol, amount: number): Allowances {
  return { ...allowances, [`${poolId}:${token}`]: Math.max(allowanceOf(allowances, poolId, token) - amount, 0) };
}

/** A demo transaction hash, stable for the same inputs so the receipt does not flicker. */
export function demoHash(seed: string) {
  let h1 = 0x811c9dc5;
  let out = "0x";
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < seed.length; i++) h1 = Math.imul(h1 ^ (seed.charCodeAt(i) + round), 0x01000193) >>> 0;
    out += h1.toString(16).padStart(8, "0");
  }
  return out;
}
