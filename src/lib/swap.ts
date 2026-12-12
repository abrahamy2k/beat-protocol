// Mock constant product pool for BEAT/USDC. Sized so the numbers match the design:
// selling 1,000 BEAT returns 1,463.83 USDC with 0.12% price impact.

export type TokenSymbol = "BEAT" | "USDC";

export const USD_PRICE: Record<TokenSymbol, number> = { BEAT: 1.47, USDC: 1 };

const RESERVES: Record<TokenSymbol, number> = { BEAT: 829_836.33, USDC: 1_219_859.41 };

export const SWAP_FEE = 0.003;
export const SLIPPAGE = 0.005;
export const NETWORK_FEE_USD = 2.14;
export const HIGH_IMPACT = 0.05;

export const INITIAL_BALANCES: Record<TokenSymbol, number> = { BEAT: 7590.81943, USDC: 46553.9 };

export function other(token: TokenSymbol): TokenSymbol {
  return token === "BEAT" ? "USDC" : "BEAT";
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

export function getQuote(from: TokenSymbol, amountIn: number): Quote {
  const to = other(from);
  const x = RESERVES[from];
  const y = RESERVES[to];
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

/** Keeps digits and a single dot, at most six decimals. "1,2a3.4567891" becomes "123.456789". */
export function sanitizeAmount(input: string) {
  const cleaned = input.replace(/,/g, ".").replace(/[^\d.]/g, "");
  const [int, ...rest] = cleaned.split(".");
  if (rest.length === 0) return int;
  return `${int}.${rest.join("").slice(0, 6)}`;
}
