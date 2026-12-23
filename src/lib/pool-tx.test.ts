import { describe, expect, it } from "vitest";
import { getPool, type Pool } from "./pools";
import { INITIAL_ALLOWANCES, addLiquiditySteps, approve, demoHash, spend } from "./pool-tx";

const beatUsdc = getPool("beat-usdc") as Pool;
const beatUsdt = getPool("beat-usdt") as Pool;

describe("addLiquiditySteps", () => {
  it("asks for both approvals on a fresh pool", () => {
    expect(addLiquiditySteps(beatUsdt, 100, 147, {})).toEqual(["approve-base", "approve-quote", "add"]);
  });

  it("skips an approval the allowance already covers", () => {
    expect(addLiquiditySteps(beatUsdc, 2000, 2940, INITIAL_ALLOWANCES)).toEqual(["approve-base", "add"]);
  });

  it("asks again when the amount grows past the allowance", () => {
    const approved = approve(approve({}, "beat-usdc", "BEAT", 2000), "beat-usdc", "USDC", 2940);
    expect(addLiquiditySteps(beatUsdc, 2000, 2940, approved)).toEqual(["add"]);
    expect(addLiquiditySteps(beatUsdc, 2500, 3675, approved)).toEqual(["approve-base", "approve-quote", "add"]);
  });

  it("keeps approvals per pool", () => {
    const approved = approve({}, "beat-usdc", "BEAT", 5000);
    expect(addLiquiditySteps(beatUsdt, 100, 147, approved)).toEqual(["approve-base", "approve-quote", "add"]);
  });

  it("uses up the allowance the pool spends", () => {
    const approved = approve({}, "beat-usdc", "BEAT", 2000);
    expect(spend(approved, "beat-usdc", "BEAT", 2000)["beat-usdc:BEAT"]).toBe(0);
    expect(spend(approved, "beat-usdc", "BEAT", 5000)["beat-usdc:BEAT"]).toBe(0);
  });
});

describe("demoHash", () => {
  it("is a stable 32 byte hex string", () => {
    expect(demoHash("a")).toMatch(/^0x[0-9a-f]{64}$/);
    expect(demoHash("a")).toBe(demoHash("a"));
    expect(demoHash("a")).not.toBe(demoHash("b"));
  });
});
