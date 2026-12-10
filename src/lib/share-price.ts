// Mock TIER share price history. Deterministic, so server and client render the same curve.

export type Timeframe = "1D" | "1W" | "1M" | "6M" | "1Y" | "ALL";

export type PricePoint = {
  /** Unix time in ms */
  t: number;
  /** Share price in USD */
  v: number;
};

export const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "6M", "1Y", "ALL"];

/** Every series has the same number of points so the line can morph between timeframes. */
export const POINTS = 96;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const END = Date.UTC(2026, 11, 1, 12);
const LAST = 2.47;

type Shape = {
  span: number;
  start: number;
  noise: number;
  seed: number;
  label: string;
  /** Maps progress (0 to 1) to how much of the move from start to last has happened. */
  curve: (x: number) => number;
};

const linear = (x: number) => x;

const SHAPES: Record<Timeframe, Shape> = {
  "1D": { span: DAY, start: 2.4612, noise: 0.0016, seed: 11, label: "Past day", curve: linear },
  "1W": { span: 7 * DAY, start: 2.432, noise: 0.004, seed: 23, label: "Past week", curve: linear },
  "1M": {
    span: 30 * DAY,
    start: 2.3732,
    noise: 0.0045,
    seed: 7,
    label: "Past month",
    // Flat first weeks, one repricing step, then a slow climb.
    curve: (x) => (x < 0.66 ? 0.38 * (x / 0.66) : 0.8 + 0.2 * ((x - 0.66) / 0.34)),
  },
  "6M": { span: 182 * DAY, start: 2.214, noise: 0.012, seed: 41, label: "Past 6 months", curve: linear },
  "1Y": { span: 365 * DAY, start: 1.98, noise: 0.022, seed: 59, label: "Past year", curve: (x) => x * x * (3 - 2 * x) },
  ALL: {
    span: 753 * DAY,
    start: 1.1,
    noise: 0.03,
    seed: 83,
    label: "Since launch",
    // Runs up to the all time high at 2.75, then settles back.
    curve: (x) => (x < 0.62 ? 1.2044 * (x / 0.62) : 1.2044 - 0.2044 * ((x - 0.62) / 0.38)),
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

const cache = new Map<Timeframe, PricePoint[]>();

export function getSeries(tf: Timeframe): PricePoint[] {
  const cached = cache.get(tf);
  if (cached) return cached;

  const shape = SHAPES[tf];
  const rand = mulberry32(shape.seed);

  // Random walk pinned at both ends, so the series starts and finishes on the real values.
  const walk: number[] = [0];
  for (let i = 1; i < POINTS; i++) walk.push(walk[i - 1] + (rand() - 0.5) * 2 * shape.noise);
  const drift = walk[POINTS - 1];

  const series = Array.from({ length: POINTS }, (_, i) => {
    const x = i / (POINTS - 1);
    const base = shape.start + (LAST - shape.start) * shape.curve(x);
    const wobble = walk[i] - x * drift;
    return {
      t: END - shape.span + x * shape.span,
      v: Math.round((base + wobble) * 10000) / 10000,
    };
  });

  cache.set(tf, series);
  return series;
}

export function timeframeLabel(tf: Timeframe) {
  return SHAPES[tf].label;
}

const fmt = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options });

const FORMATS = {
  hour: fmt({ hour: "2-digit", minute: "2-digit", hour12: false }),
  day: fmt({ day: "numeric", month: "short" }),
  dayHour: fmt({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }),
  month: fmt({ month: "short", year: "2-digit" }),
  full: fmt({ day: "numeric", month: "short", year: "numeric" }),
};

/** Short label for the x axis. */
export function formatTick(t: number, tf: Timeframe) {
  if (tf === "1D") return FORMATS.hour.format(t);
  if (tf === "1W" || tf === "1M") return FORMATS.day.format(t);
  return FORMATS.month.format(t);
}

/** Longer label for the tooltip. */
export function formatMoment(t: number, tf: Timeframe) {
  if (tf === "1D") return FORMATS.hour.format(t);
  if (tf === "1W") return FORMATS.dayHour.format(t);
  if (tf === "1M") return FORMATS.day.format(t);
  return FORMATS.full.format(t);
}

/** Splits a price so the decimals can be dimmed: 2.47 becomes ["$2", ".47"]. */
export function splitUsd(value: number, decimals = 2): [string, string] {
  const [int, dec] = value.toFixed(decimals).split(".");
  return [`$${int}`, `.${dec}`];
}
