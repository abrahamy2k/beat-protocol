// Mock BEAT/USDC candles. Deterministic, so server and client agree.

export type Interval = "1m" | "5m" | "15m" | "1H" | "4H" | "1D";

export type Candle = {
  t: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export const INTERVALS: Interval[] = ["1m", "5m", "15m", "1H", "4H", "1D"];

/** Every interval returns the same number of candles so they can animate into each other. */
export const CANDLES = 48;

const MINUTE = 60 * 1000;
const END = Date.UTC(2026, 11, 1, 14, 32);
const LAST = 1.47;

const STEP: Record<Interval, number> = {
  "1m": MINUTE,
  "5m": 5 * MINUTE,
  "15m": 15 * MINUTE,
  "1H": 60 * MINUTE,
  "4H": 240 * MINUTE,
  "1D": 1440 * MINUTE,
};

// How far each interval travels and how nervous it is.
const SHAPE: Record<Interval, { start: number; swing: number; seed: number }> = {
  "1m": { start: 1.4655, swing: 0.0016, seed: 3 },
  "5m": { start: 1.458, swing: 0.0035, seed: 17 },
  "15m": { start: 1.446, swing: 0.006, seed: 29 },
  "1H": { start: 1.418, swing: 0.011, seed: 43 },
  "4H": { start: 1.36, swing: 0.022, seed: 61 },
  "1D": { start: 1.39, swing: 0.045, seed: 5 },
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

const round = (n: number) => Math.round(n * 10000) / 10000;

const cache = new Map<Interval, Candle[]>();

export function getCandles(interval: Interval): Candle[] {
  const cached = cache.get(interval);
  if (cached) return cached;

  const { start, swing, seed } = SHAPE[interval];
  const rand = mulberry32(seed);

  // Closing prices: a random walk pinned to the first and last value.
  const walk: number[] = [0];
  for (let i = 1; i <= CANDLES; i++) walk.push(walk[i - 1] + (rand() - 0.5) * 2 * swing);
  const drift = walk[CANDLES];
  // The daily view dips hard in the middle, the way the design shows it.
  const dip = (x: number) => (interval === "1D" ? -0.17 * Math.sin(Math.PI * x) ** 2 : 0);
  const closes = walk.map((w, i) => {
    const x = i / CANDLES;
    return start + (LAST - start) * x + (w - x * drift) + dip(x);
  });

  const candles = Array.from({ length: CANDLES }, (_, i) => {
    const open = closes[i];
    const close = closes[i + 1];
    const body = Math.abs(close - open);
    const high = Math.max(open, close) + (0.2 + rand()) * (body * 0.6 + swing * 0.35);
    const low = Math.min(open, close) - (0.2 + rand()) * (body * 0.6 + swing * 0.35);
    return {
      t: END - (CANDLES - 1 - i) * STEP[interval],
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
      volume: Math.round((8 + rand() * 22 + (body / swing) * 14) * 10) / 10,
    };
  });

  cache.set(interval, candles);
  return candles;
}

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options });
const TIME = fmt({ hour: "2-digit", minute: "2-digit", hour12: false });
const DAY = fmt({ day: "numeric", month: "short" });
const DAY_TIME = fmt({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });

export function formatCandleTick(t: number, interval: Interval) {
  if (interval === "1D") return DAY.format(t);
  if (interval === "4H" || interval === "1H") return DAY_TIME.format(t);
  return TIME.format(t);
}
