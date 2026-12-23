import { describe, expect, it } from "vitest";
import { getQuote, sanitizeAmount } from "./swap";

describe("sanitizeAmount", () => {
  it("reads a pasted amount with thousands separators", () => {
    expect(Number(sanitizeAmount("46,553.90"))).toBe(46553.9);
  });
  it("keeps a typed decimal comma", () => {
    expect(sanitizeAmount("0,5")).toBe("0.5");
  });
});

describe("getQuote", () => {
  it("returns the design figures for 1,000 BEAT to USDC", () => {
    const q = getQuote("BEAT", "USDC", 1000);
    expect(q.amountOut).toBeCloseTo(1463.83, 2);
    expect(q.priceImpact).toBeCloseTo(0.0012, 4);
  });
});
