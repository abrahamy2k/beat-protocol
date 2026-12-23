import { describe, expect, it } from "vitest";
import { amountValue, parseAmountInput, toAmountText } from "./amount";

describe("parseAmountInput", () => {
  it.each([
    ["46,553.90", "46553.90"],
    ["46553.90", "46553.90"],
    ["$1,000", "1000"],
    ["1,000,000.25", "1000000.25"],
    ["1.000.000", "1000000"],
    ["46.553,90", "46553.90"],
    ["46 553,90", "46553.90"],
    ["1,234 USDC", "1234"],
  ])("reads pasted %s as %s", (input, expected) => {
    expect(parseAmountInput(input)).toBe(expected);
  });

  it.each([
    ["0,5", "0.5"],
    ["12,75", "12.75"],
    ["0,500", "0.500"],
    ["1,5000", "1.5000"],
  ])("reads a comma decimal %s as %s", (input, expected) => {
    expect(parseAmountInput(input)).toBe(expected);
  });

  it("keeps a single dot as a decimal point while typing", () => {
    expect(parseAmountInput("1.")).toBe("1.");
    expect(parseAmountInput("1.000")).toBe("1.000");
    expect(parseAmountInput("1.0005")).toBe("1.0005");
    expect(parseAmountInput(",")).toBe("0.");
  });

  it("ignores a second decimal point typed by mistake", () => {
    expect(parseAmountInput("1.5.")).toBe("1.5");
    expect(parseAmountInput("1.5.2")).toBe("1.52");
    expect(parseAmountInput("1,234.5,")).toBe("1234.5");
  });

  it("caps decimals at six and drops leading zeros", () => {
    expect(parseAmountInput("0.1234567891")).toBe("0.123456");
    expect(parseAmountInput("000012")).toBe("12");
    expect(parseAmountInput("0")).toBe("0");
  });

  it("returns empty text for input without digits", () => {
    expect(parseAmountInput("")).toBe("");
    expect(parseAmountInput("abc")).toBe("");
  });
});

describe("amountValue", () => {
  it("reads numbers and treats anything else as zero", () => {
    expect(amountValue("46553.90")).toBe(46553.9);
    expect(amountValue("")).toBe(0);
    expect(amountValue("1.")).toBe(1);
  });
});

describe("toAmountText", () => {
  it("rounds down and trims trailing zeros", () => {
    expect(toAmountText(2940)).toBe("2940");
    expect(toAmountText(1463.8291234567)).toBe("1463.829123");
    expect(toAmountText(1.999999, 2)).toBe("1.99");
    expect(toAmountText(0)).toBe("");
  });
});
