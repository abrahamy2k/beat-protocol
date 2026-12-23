// Amount input parsing for the pool screens. People paste amounts the way their wallet or
// spreadsheet shows them, so "46,553.90", "46 553,90" and "$1,000" must all read correctly.

const MAX_DECIMALS = 6;

function trimDecimals(int: string, dec: string | undefined, maxDecimals: number) {
  const whole = int.replace(/^0+(?=\d)/, "");
  if (dec === undefined) return whole;
  return `${whole || "0"}.${dec.slice(0, maxDecimals)}`;
}

/**
 * Normalises typed or pasted text to a plain decimal string such as "46553.9".
 *
 * Separators are read the way a person means them:
 * - Both "," and "." present: the last one is the decimal point, the other groups thousands.
 * - The same separator between groups of three digits groups thousands ("1,000,000", "1.000.000").
 * - A single comma before exactly three digits groups thousands ("1,000"). A single dot never does.
 * - Any other separator is the decimal point ("0,5", "12,75", "1."); extra ones are dropped.
 *
 * Everything that is not a digit or a separator is dropped, and decimals stop at six.
 */
export function parseAmountInput(input: string, maxDecimals = MAX_DECIMALS): string {
  let cleaned = input.replace(/[^\d.,]/g, "");
  if (cleaned === "") return "";

  // A separator typed after a complete amount ("1,234.5,") is a slip, not a new decimal point.
  if (/[.,]$/.test(cleaned) && /[.,]/.test(cleaned.slice(0, -1))) cleaned = cleaned.slice(0, -1);

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");

  if (lastComma !== -1 && lastDot !== -1) {
    const decimalAt = Math.max(lastComma, lastDot);
    const int = cleaned.slice(0, decimalAt).replace(/[.,]/g, "");
    const dec = cleaned.slice(decimalAt + 1).replace(/[.,]/g, "");
    return trimDecimals(int, dec, maxDecimals);
  }

  const separator = lastComma !== -1 ? "," : lastDot !== -1 ? "." : null;
  if (separator === null) return trimDecimals(cleaned, undefined, maxDecimals);

  const [int, ...rest] = cleaned.split(separator);
  const grouped = /^\d{1,3}$/.test(int) && /[1-9]/.test(int) && rest.every((group) => /^\d{3}$/.test(group));

  // "1,000,000" and a pasted "1,000" group thousands. A lone "." is always a decimal point,
  // so typing "1.000" on the way to "1.0005" never jumps to a thousand.
  if (grouped && (rest.length > 1 || separator === ",")) return trimDecimals(int + rest.join(""), undefined, maxDecimals);
  return trimDecimals(int, rest.join(""), maxDecimals);
}

/** Number value of a parsed amount string. Empty or invalid text is zero. */
export function amountValue(text: string): number {
  const value = Number(text);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Writes a computed amount back into a field: at most `decimals` places, trailing zeros trimmed. */
export function toAmountText(value: number, decimals = MAX_DECIMALS): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  const factor = 10 ** decimals;
  const rounded = Math.floor(value * factor + 1e-9) / factor;
  return rounded.toFixed(decimals).replace(/\.?0+$/, "");
}
