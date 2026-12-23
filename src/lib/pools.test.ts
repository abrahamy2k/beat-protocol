import { describe, expect, it } from "vitest";
import {
  INITIAL_POSITIONS,
  POOLS,
  applyLiquidity,
  baseForQuote,
  getPool,
  getPoolSeries,
  poolComposition,
  poolPrice,
  positionValue,
  quoteAddLiquidity,
  quoteRemoveLiquidity,
  seriesHeadline,
  type Pool,
} from "./pools";

const pool = getPool("beat-usdc") as Pool;

describe("pool model", () => {
  it("prices BEAT/USDC at the swap screen rate", () => {
    expect(poolPrice(pool)).toBeCloseTo(1.47, 2);
    expect(poolPrice(pool, true)).toBeCloseTo(1 / 1.47, 3);
  });

  it("holds both sides in equal value", () => {
    const { base, quote } = poolComposition(pool);
    expect(base.weight).toBeCloseTo(0.5, 3);
    expect(base.weight + quote.weight).toBeCloseTo(1, 10);
    expect(base.usd + quote.usd).toBeCloseTo(pool.tvlUsd, 4);
  });
});

describe("positionValue", () => {
  it("is zero for no LP tokens", () => {
    expect(positionValue(pool, 0)).toEqual({ share: 0, base: 0, quote: 0, usd: 0 });
  });

  it("is the whole pool for the whole supply", () => {
    const whole = positionValue(pool, pool.lpTokenSupply);
    expect(whole.share).toBeCloseTo(1, 10);
    expect(whole.base).toBeCloseTo(pool.reserves.base, 6);
    expect(whole.usd).toBeCloseTo(pool.tvlUsd, 4);
  });

  it("values the demo position pro rata", () => {
    const { lpTokens } = INITIAL_POSITIONS[0];
    const value = positionValue(pool, lpTokens);
    expect(value.share).toBeCloseTo(lpTokens / pool.lpTokenSupply, 12);
    expect(value.usd).toBeCloseTo(pool.tvlUsd * value.share, 4);
  });
});

describe("quoteAddLiquidity", () => {
  it("pairs 2,000 BEAT with about 2,940 USDC", () => {
    const quote = quoteAddLiquidity(pool, 2000);
    expect(quote.quoteAmount).toBeCloseTo(2940, 0);
    expect(baseForQuote(pool, quote.quoteAmount)).toBeCloseTo(2000, 8);
  });

  it("mints LP tokens in proportion to the deposit", () => {
    const quote = quoteAddLiquidity(pool, pool.reserves.base);
    expect(quote.lpTokens).toBeCloseTo(pool.lpTokenSupply, 6);
    expect(quote.share).toBeCloseTo(0.5, 10);
  });

  it("mints nothing for nothing", () => {
    expect(quoteAddLiquidity(pool, 0)).toEqual({ quoteAmount: 0, lpTokens: 0, share: 0 });
  });

  it("keeps the price unchanged after the deposit", () => {
    const quote = quoteAddLiquidity(pool, 2000);
    const next = applyLiquidity(pool, 2000, quote.quoteAmount, quote.lpTokens);
    expect(poolPrice(next)).toBeCloseTo(poolPrice(pool), 12);
    expect(positionValue(next, quote.lpTokens).base).toBeCloseTo(2000, 6);
  });
});

describe("quoteRemoveLiquidity", () => {
  const lp = 4812.5;

  it("returns half of each side for 50%", () => {
    const half = quoteRemoveLiquidity(pool, lp, 0.5);
    const whole = positionValue(pool, lp);
    expect(half.lpTokens).toBe(lp / 2);
    expect(half.base).toBeCloseTo(whole.base / 2, 10);
    expect(half.quote).toBeCloseTo(whole.quote / 2, 10);
    expect(half.remaining).toBe(lp / 2);
  });

  it("clamps the fraction between 0 and 1", () => {
    expect(quoteRemoveLiquidity(pool, lp, 1.5).lpTokens).toBe(lp);
    expect(quoteRemoveLiquidity(pool, lp, -1).lpTokens).toBe(0);
  });

  it("round trips an add without loss", () => {
    const add = quoteAddLiquidity(pool, 1000);
    const next = applyLiquidity(pool, 1000, add.quoteAmount, add.lpTokens);
    const back = quoteRemoveLiquidity(next, add.lpTokens, 1);
    expect(back.base).toBeCloseTo(1000, 6);
    expect(back.quote).toBeCloseTo(add.quoteAmount, 6);
  });
});

describe("getPoolSeries", () => {
  it.each(POOLS.map((p) => p.id))("ends %s TVL on today's TVL", (id) => {
    const p = getPool(id) as Pool;
    const tvl = getPoolSeries(p, "TVL", "1M");
    expect(tvl).toHaveLength(30);
    expect(seriesHeadline(tvl, "TVL")).toBeCloseTo(p.tvlUsd, 2);
  });

  it("adds up the past week of volume to the 7 day figure", () => {
    const week = getPoolSeries(pool, "Volume", "1W");
    expect(seriesHeadline(week, "Volume")).toBeCloseTo(pool.volume7dUsd, 4);
    const fees = getPoolSeries(pool, "Fees", "1W");
    expect(seriesHeadline(fees, "Fees")).toBeCloseTo(pool.volume7dUsd * pool.fee, 4);
  });

  it("is deterministic and steps weekly past a month", () => {
    const a = getPoolSeries(pool, "Volume", "1Y");
    expect(a).toHaveLength(52);
    expect(a[51].t - a[50].t).toBe(7 * 24 * 60 * 60 * 1000);
    expect(a[51].v).toBeCloseTo(pool.volume7dUsd, 4);
  });
});
