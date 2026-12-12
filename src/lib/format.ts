const cache = new Map<string, Intl.NumberFormat>();

function formatter(min: number, max: number) {
  const key = `${min}-${max}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat("en-US", { minimumFractionDigits: min, maximumFractionDigits: max });
    cache.set(key, f);
  }
  return f;
}

/** 1463.829 becomes "1,463.83". */
export function formatNumber(value: number, decimals = 2, maxDecimals = decimals) {
  return formatter(decimals, maxDecimals).format(value);
}

/** Splits a formatted number so the decimals can be dimmed: ["1,463", ".83"]. */
export function splitDecimals(value: number, decimals = 2): [string, string] {
  const [int, dec] = formatNumber(value, decimals).split(".");
  return [int, dec ? `.${dec}` : ""];
}

export function formatUsd(value: number, decimals = 2) {
  return `$${formatNumber(value, decimals)}`;
}

export function formatPercent(value: number, decimals = 2) {
  return `${formatNumber(value * 100, decimals)}%`;
}
