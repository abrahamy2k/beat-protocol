"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  ExternalIcon,
  RefreshIcon,
  SettingsIcon,
  SwapVerticalIcon,
  WarningIcon,
} from "@/components/ui/icons";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import {
  ASSETS,
  HIGH_IMPACT,
  INITIAL_BALANCES,
  NETWORK_FEE_USD,
  SLIPPAGE,
  STABLES,
  SWAP_FEE,
  USD_PRICE,
  getQuote,
  isStable,
  type Asset,
  type Stable,
  type TokenSymbol,
} from "@/lib/swap";
import { SummaryRow as Row } from "@/components/ui/SummaryRow";
import { AmountField } from "./AmountField";
import { PulseDots } from "@/components/ui/PulseDots";
import { useWallet } from "@/components/wallet/WalletContext";

type Status = "idle" | "pending" | "success";

type Receipt = {
  from: TokenSymbol;
  to: TokenSymbol;
  sold: number;
  bought: number;
};

export function SwapPanel() {
  const reduceMotion = useReducedMotion();
  const { connected, openConnect } = useWallet();
  const [asset, setAsset] = useState<Asset>("BEAT");
  const [stable, setStable] = useState<Stable>("USDC");
  // Sell an asset for a stable, or the other way round after a flip.
  const [sellAsset, setSellAsset] = useState(true);
  const [amount, setAmount] = useState("1000");
  const [balances, setBalances] = useState(INITIAL_BALANCES);
  const [status, setStatus] = useState<Status>("idle");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [flips, setFlips] = useState(0);

  const from = sellAsset ? asset : stable;
  const to = sellAsset ? stable : asset;
  const amountIn = Number(amount) || 0;
  const quote = useMemo(() => getQuote(from, to, amountIn), [from, to, amountIn]);

  const empty = amountIn <= 0;
  const insufficient = connected && amountIn > balances[from];
  const highImpact = !empty && quote.priceImpact > HIGH_IMPACT;
  const pending = status === "pending";

  const cta = empty
    ? { label: "Enter amount", disabled: true }
    : insufficient
      ? { label: `Insufficient ${from}`, disabled: true }
      : pending
        ? { label: "Swapping", disabled: true }
        : highImpact
          ? { label: "Swap anyway", disabled: false }
          : { label: "Swap", disabled: false };

  function pickToken(token: TokenSymbol) {
    if (isStable(token)) setStable(token);
    else setAsset(token);
  }

  function flip() {
    setFlips((n) => n + 1);
    setSellAsset((state) => !state);
    setAmount(empty ? "" : String(Math.round(quote.amountOut * 100) / 100));
  }

  function submit() {
    setStatus("pending");
    const done = { from, to, sold: amountIn, bought: quote.amountOut };
    window.setTimeout(() => {
      setBalances((b) => ({
        ...b,
        [from]: b[from] - done.sold,
        [to]: b[to] + done.bought,
      }));
      setReceipt(done);
      setStatus("success");
    }, 1600);
  }

  function reset() {
    setAmount("");
    setReceipt(null);
    setStatus("idle");
  }

  return (
    <section
      aria-label="Swap"
      className="overflow-hidden rounded-lg bg-surface"
    >
      <header className="flex h-[52px] items-center justify-between border-b border-line px-4">
        <h2 className="t-label-display text-secondary">Swap</h2>
        <button
          type="button"
          aria-label="Slippage settings"
          className="tap-target rounded-xs text-secondary transition-colors hover:text-primary"
        >
          <SettingsIcon />
        </button>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {status === "success" && receipt ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-6 p-4"
          >
            <div className="flex flex-col items-start gap-4 pt-4">
              <span className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent">
                <CheckIcon />
              </span>
              <div className="flex flex-col gap-2">
                <p className="t-display-sm text-primary">Swap confirmed</p>
                <p className="t-body-md text-secondary">
                  You sold {formatNumber(receipt.sold)} {receipt.from} and
                  received {formatNumber(receipt.bought)} {receipt.to}.
                </p>
              </div>
            </div>
            <dl className="flex flex-col gap-3">
              <Row label={`${receipt.from} balance`}>
                {formatNumber(balances[receipt.from], 2, 5)}{" "}
                <span className="text-secondary">{receipt.from}</span>
              </Row>
              <Row label={`${receipt.to} balance`}>
                {formatNumber(balances[receipt.to])}{" "}
                <span className="text-secondary">{receipt.to}</span>
              </Row>
            </dl>
            <a
              href="#"
              className="t-label-sm flex min-h-11 items-center gap-2 self-start text-primary underline underline-offset-4"
            >
              View on explorer <ExternalIcon size={14} />
            </a>
            <Button variant="secondary" onClick={reset}>
              New swap
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex flex-col gap-4 p-4">
              <AmountField
                label="Sell"
                balanceLabel={connected ? "Balance" : "Connect to see balance"}
                hideBalance={!connected}
                token={from}
                tokens={sellAsset ? ASSETS : STABLES}
                onTokenChange={pickToken}
                balance={balances[from]}
                usdValue={amountIn * USD_PRICE[from]}
                value={amount}
                onChange={setAmount}
                disabled={pending}
                error={
                  insufficient
                    ? `Insufficient ${from}. Balance: ${formatNumber(balances[from])} ${from}`
                    : undefined
                }
              />

              <div className="flex justify-center">
                <motion.button
                  type="button"
                  aria-label="Switch sell and buy tokens"
                  onClick={flip}
                  disabled={pending}
                  animate={{ rotate: flips * 180 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 300, damping: 22 }
                  }
                  className="tap-target flex size-8 items-center justify-center rounded-full bg-raised text-primary transition-colors hover:bg-field"
                >
                  <SwapVerticalIcon />
                </motion.button>
              </div>

              <AmountField
                label="Buy"
                balanceLabel={connected ? "Balance" : "Connect to see balance"}
                hideBalance={!connected}
                token={to}
                tokens={sellAsset ? STABLES : ASSETS}
                onTokenChange={pickToken}
                balance={balances[to]}
                usdValue={quote.amountOut * USD_PRICE[to]}
                output={quote.amountOut}
              />

              <dl className="flex flex-col gap-3">
                <Row label="Rate">
                  <span className="flex items-center gap-2">
                    <RefreshIcon size={14} className="text-secondary" />1 {from}{" "}
                    = {formatNumber(quote.rate, 2, 4)}{" "}
                    <span className="text-secondary">{to}</span>
                  </span>
                </Row>
                <Row label="Price impact" info>
                  <span className={highImpact ? "text-negative" : undefined}>
                    {formatPercent(empty ? 0 : quote.priceImpact)}
                  </span>
                </Row>
                {!empty && (
                  <>
                    <Row label="Slippage tolerance" info>
                      {formatPercent(SLIPPAGE)}
                    </Row>
                    <Row label="Min received" info>
                      {formatNumber(quote.minReceived)}{" "}
                      <span className="text-secondary">{to}</span>
                    </Row>
                  </>
                )}
                <Row label="Swap fee">
                  {formatPercent(SWAP_FEE)}{" "}
                  <span className="text-secondary">
                    ({formatNumber(quote.fee, 0, 2)} {from})
                  </span>
                </Row>
                {!empty && (
                  <Row label="Network fee" info>
                    ≈ {formatUsd(NETWORK_FEE_USD)}
                  </Row>
                )}
              </dl>
            </div>

            <div className="flex flex-col gap-4 border-t border-line p-4">
              {highImpact && !insufficient && (
                <div
                  role="alert"
                  className="flex gap-3 rounded-md bg-raised p-3"
                >
                  <WarningIcon className="mt-0.5 shrink-0 text-warning" />
                  <div className="flex flex-col gap-1">
                    <p className="t-body-sm text-primary">High price impact</p>
                    <p className="t-body-sm text-secondary">
                      This trade moves the pool price by{" "}
                      {formatPercent(quote.priceImpact)}. Try a smaller amount.
                    </p>
                  </div>
                </div>
              )}
              {connected ? (
                <Button
                  variant={highImpact && !insufficient ? "danger" : "primary"}
                  disabled={cta.disabled}
                  onClick={submit}
                  aria-busy={pending}
                >
                  {cta.label}
                  {pending && <PulseDots />}
                </Button>
              ) : (
                <Button onClick={openConnect}>Connect wallet</Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
