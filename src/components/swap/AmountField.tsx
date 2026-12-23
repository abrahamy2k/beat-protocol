"use client";

import { useId, useState } from "react";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { formatNumber, formatUsd, splitDecimals } from "@/lib/format";
import { sanitizeAmount, type TokenSymbol } from "@/lib/swap";
import { TokenMenu } from "./TokenMenu";

type Props = {
  label: string;
  token: TokenSymbol;
  /** Tokens the user can pick from. With fewer than two the chip is static. */
  tokens?: TokenSymbol[];
  onTokenChange?: (token: TokenSymbol) => void;
  balance: number;
  balanceLabel?: string;
  /** Hide the balance and its chips, for a disconnected wallet. */
  hideBalance?: boolean;
  usdValue: number;
  /** Editable field: raw text the user typed. */
  value?: string;
  onChange?: (value: string) => void;
  /** Read only field: the quoted amount. */
  output?: number;
  error?: string;
  disabled?: boolean;
  /** Turns typed or pasted text into the field value. Defaults to the swap screen's sanitizer. */
  parse?: (raw: string) => string;
};

/** Long amounts step down in size so they are never cut off. Eight characters fit at full size. */
function amountSize(chars: number) {
  if (chars <= 8) return undefined;
  return Math.max(16, Math.floor(165 / (0.6 * chars)));
}

export function AmountField({
  label,
  token,
  tokens,
  onTokenChange,
  balance,
  balanceLabel = "Balance",
  hideBalance,
  usdValue,
  value,
  onChange,
  output,
  error,
  disabled,
  parse = sanitizeAmount,
}: Props) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const editable = onChange !== undefined;
  const numeric = Number(value) || 0;
  const [int, dec] = splitDecimals(numeric);
  const showMirror = editable && !focused && numeric > 0;
  const shown = editable ? (focused ? (value ?? "") : formatNumber(numeric)) : formatNumber(output ?? 0);
  const fontSize = amountSize(shown.length);

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="t-label-display text-secondary">
        {label}
      </label>

      <div
        className={`flex h-[68px] items-center gap-3 rounded-md bg-field px-3 transition-shadow ${
          error ? "shadow-[inset_0_0_0_2px_var(--color-feedback-negative)]" : focused ? "shadow-[inset_0_0_0_2px_var(--color-border-strong)]" : ""
        }`}
      >
        <div className="relative min-w-0 flex-1">
          {editable ? (
            <>
              <input
                id={id}
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                disabled={disabled}
                value={value}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => onChange(parse(event.target.value))}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={{ outline: "none", fontSize }}
                className={`t-input-amount w-full bg-transparent outline-none placeholder:text-placeholder disabled:cursor-not-allowed ${
                  showMirror ? "text-transparent caret-primary" : "text-primary"
                }`}
              />
              {showMirror && (
                <span aria-hidden="true" style={{ fontSize }} className="t-input-amount pointer-events-none absolute inset-0 truncate text-primary">
                  {int}
                  <span className="text-secondary">{dec}</span>
                </span>
              )}
            </>
          ) : (
            <output id={id} style={{ fontSize }} className="t-input-amount block truncate text-primary" aria-live="polite">
              {output && output > 0 ? <RollingNumber value={output} /> : <span className="text-placeholder">0</span>}
            </output>
          )}
        </div>

        {onTokenChange && tokens && tokens.length > 1 ? (
          <TokenMenu value={token} options={tokens} onChange={onTokenChange} field={label} disabled={disabled} />
        ) : (
          <span className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-canvas py-1 pl-1 pr-3 text-primary">
            <TokenIcon symbol={token} size={32} />
            <span className="t-label-display">{token}</span>
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="t-data-sm text-secondary">≈ {formatUsd(usdValue)}</span>
        {error && (
          <span id={`${id}-error`} role="alert" className="t-body-sm text-negative">
            {error}
          </span>
        )}
        <div className="flex h-5 items-center justify-between gap-2">
          <span className="t-body-sm text-secondary">{balanceLabel}</span>
          <span className={hideBalance ? "hidden" : "flex items-center gap-2"}>
            <span className="t-data-sm text-primary">
              {formatNumber(balance, 2, 5)} {token}
            </span>
            {editable &&
              [
                ["50%", 0.5],
                ["MAX", 1],
              ].map(([text, share]) => (
                <button
                  key={text}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(parse(String(Math.floor(balance * (share as number) * 100) / 100)))}
                  className="tap-target t-label-sm h-5 rounded-xs bg-chip px-2 text-primary transition-colors hover:bg-accent hover:text-on-accent disabled:pointer-events-none"
                >
                  {text}
                </button>
              ))}
          </span>
        </div>
      </div>
    </div>
  );
}
