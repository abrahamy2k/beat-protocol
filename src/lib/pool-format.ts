import { formatNumber } from "./format";

/** 2439718.82 becomes ["$2", ".44M"], so the scale can be dimmed like decimals elsewhere. */
export function splitCompactUsd(value: number): [string, string] {
  const abs = Math.abs(value);
  const [divisor, suffix] = abs >= 1e9 ? [1e9, "B"] : abs >= 1e6 ? [1e6, "M"] : abs >= 1e3 ? [1e3, "K"] : [1, ""];
  const [int, dec] = formatNumber(value / divisor, 2).split(".");
  return [`$${int}`, `.${dec}${suffix}`];
}

export function compactUsd(value: number) {
  return splitCompactUsd(value).join("");
}

/** Axis label: $1.2M, $640K, $12. */
export function axisUsd(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1e6) return `$${formatNumber(value / 1e6, 0, 2)}M`;
  if (abs >= 1e3) return `$${formatNumber(value / 1e3, 0, 1)}K`;
  return `$${formatNumber(value, 0, 0)}`;
}

const DATE = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

/** "2026-10-02" or a timestamp becomes "2 Oct 2026". */
export function formatDate(value: string | number) {
  return DATE.format(typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value);
}
