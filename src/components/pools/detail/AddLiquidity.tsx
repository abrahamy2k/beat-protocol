"use client";

import { useState } from "react";
import { AmountField } from "@/components/swap/AmountField";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PulseDots } from "@/components/ui/PulseDots";
import { useWallet } from "@/components/wallet/WalletContext";
import { amountValue, parseAmountInput, toAmountText } from "@/lib/amount";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { addLiquiditySteps, approve, spend, type AddStep } from "@/lib/pool-tx";
import { baseForQuote, poolLabel, positionValue, quoteAddLiquidity, totalApr } from "@/lib/pools";
import { NETWORK_FEE_USD, SLIPPAGE, USD_PRICE } from "@/lib/swap";
import { usePool } from "./PoolContext";
import { TipRow } from "./TipRow";
import { FailureNotice, PanelFooter, PendingNotice, StepList, SuccessView, WrongNetworkNotice, type StepItem } from "./TxParts";

type Phase =
  | { kind: "form" }
  | { kind: "switching" }
  | { kind: "wallet"; step: AddStep }
  | { kind: "pending"; step: AddStep; hash: string }
  | { kind: "rejected" | "failed"; step: AddStep };

type Receipt = { base: number; quote: number; lpTokens: number; hash: string };

const ALL_STEPS: AddStep[] = ["approve-base", "approve-quote", "add"];

export function AddLiquidity({ onBusyChange }: { onBusyChange: (busy: boolean) => void }) {
  const { pool, position, balances, allowances, setAllowances, network, setNetwork, runTx, addLiquidity } = usePool();
  const { connected, openConnect } = useWallet();
  const [baseText, setBaseText] = useState("2000");
  const [quoteText, setQuoteText] = useState(() => toAmountText(quoteAddLiquidity(pool, 2000).quoteAmount, 2));
  const [phase, setPhase] = useState<Phase>({ kind: "form" });
  const [approvedNow, setApprovedNow] = useState<AddStep[]>([]);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const base = amountValue(baseText);
  const quote = amountValue(quoteText);
  const empty = base <= 0 || quote <= 0;
  const lowBase = connected && base > balances[pool.base];
  const lowQuote = connected && quote > balances[pool.quote];
  const busy = phase.kind === "wallet" || phase.kind === "pending" || phase.kind === "switching";
  const wrongNetwork = connected && network !== "eth";

  const needed = addLiquiditySteps(pool, base, quote, allowances);
  const step = needed[0];
  // Fewer LP tokens of the two sides, as the pool contract mints. Typing keeps them in ratio anyway.
  const lpTokens = empty ? 0 : Math.min(base / pool.reserves.base, quote / pool.reserves.quote) * pool.lpTokenSupply;
  const shareAfter = lpTokens > 0 ? ((position?.lpTokens ?? 0) + lpTokens) / (pool.lpTokenSupply + lpTokens) : 0;
  const valueUsd = base * USD_PRICE[pool.base] + quote * USD_PRICE[pool.quote];

  const labels: Record<AddStep, string> = {
    "approve-base": `Approve ${pool.base}`,
    "approve-quote": `Approve ${pool.quote}`,
    add: "Add liquidity",
  };
  const pendingLabels: Record<AddStep, string> = {
    "approve-base": `Approving ${pool.base}`,
    "approve-quote": `Approving ${pool.quote}`,
    add: "Adding liquidity",
  };

  const steps: StepItem[] = ALL_STEPS.map((key) => ({
    key,
    label: labels[key],
    state: needed.includes(key) ? (key === step ? "current" : "upcoming") : approvedNow.includes(key) ? "done" : "skipped",
  }));

  function setPhaseAndBusy(next: Phase) {
    setPhase(next);
    onBusyChange(next.kind === "wallet" || next.kind === "pending" || next.kind === "switching");
  }

  function onBase(text: string) {
    setBaseText(text);
    setQuoteText(text === "" ? "" : toAmountText(quoteAddLiquidity(pool, amountValue(text)).quoteAmount, 2));
    if (phase.kind === "rejected" || phase.kind === "failed") setPhaseAndBusy({ kind: "form" });
  }

  function onQuote(text: string) {
    setQuoteText(text);
    setBaseText(text === "" ? "" : toAmountText(baseForQuote(pool, amountValue(text)), 6));
    if (phase.kind === "rejected" || phase.kind === "failed") setPhaseAndBusy({ kind: "form" });
  }

  function switchNetwork() {
    setPhaseAndBusy({ kind: "switching" });
    window.setTimeout(() => {
      setNetwork("eth");
      setPhaseAndBusy({ kind: "form" });
    }, 700);
  }

  async function run(current: AddStep) {
    setPhaseAndBusy({ kind: "wallet", step: current });
    let hash = "";
    const result = await runTx(`${pool.id}-${current}-${base}`, (submitted) => {
      hash = submitted;
      setPhaseAndBusy({ kind: "pending", step: current, hash: submitted });
    });
    if (result !== "confirmed") {
      setPhaseAndBusy({ kind: result, step: current });
      return;
    }
    if (current === "approve-base") {
      setAllowances((a) => approve(a, pool.id, pool.base, base));
      setApprovedNow((list) => [...list, current]);
      setPhaseAndBusy({ kind: "form" });
      return;
    }
    if (current === "approve-quote") {
      setAllowances((a) => approve(a, pool.id, pool.quote, quote));
      setApprovedNow((list) => [...list, current]);
      setPhaseAndBusy({ kind: "form" });
      return;
    }
    addLiquidity(base, quote, lpTokens);
    setAllowances((a) => spend(spend(a, pool.id, pool.base, base), pool.id, pool.quote, quote));
    setReceipt({ base, quote, lpTokens, hash });
    setPhaseAndBusy({ kind: "form" });
  }

  if (receipt) {
    const now = positionValue(pool, position?.lpTokens ?? receipt.lpTokens);
    return (
      <SuccessView
        title="Liquidity added"
        body={`You added ${formatNumber(receipt.base)} ${pool.base} and ${formatNumber(receipt.quote)} ${pool.quote} to ${poolLabel(pool)}. Fees start with the next swap.`}
        hash={receipt.hash}
        actions={
          <Button
            variant="secondary"
            onClick={() => {
              setReceipt(null);
              setBaseText("");
              setQuoteText("");
              setApprovedNow([]);
            }}
          >
            Add more
          </Button>
        }
      >
        <TipRow label="Your position">{formatUsd(now.usd)}</TipRow>
        <TipRow label="Pool share">{formatPercent(now.share, 4)}</TipRow>
        <TipRow label="LP tokens received">{formatNumber(receipt.lpTokens)}</TipRow>
        <TipRow label="Est. APR">{formatPercent(totalApr(pool))}</TipRow>
      </SuccessView>
    );
  }

  const cta = !connected
    ? null
    : wrongNetwork
      ? { label: phase.kind === "switching" ? "Switching network" : "Switch to ETH Mainnet", disabled: busy, action: switchNetwork }
      : phase.kind === "wallet"
        ? { label: "Confirm in your wallet", disabled: true, action: () => {} }
        : phase.kind === "pending"
          ? { label: pendingLabels[phase.step], disabled: true, action: () => {} }
          : empty
            ? { label: "Enter an amount", disabled: true, action: () => {} }
            : lowBase
              ? { label: `Insufficient ${pool.base}`, disabled: true, action: () => {} }
              : lowQuote
                ? { label: `Insufficient ${pool.quote}`, disabled: true, action: () => {} }
                : phase.kind === "rejected" || phase.kind === "failed"
                  ? { label: `Try again: ${labels[step].toLowerCase()}`, disabled: false, action: () => run(step) }
                  : { label: labels[step], disabled: false, action: () => run(step) };

  // Any change of amounts or pool recomputes `needed`, so a larger amount asks for a new approval.
  const showSteps = connected && !wrongNetwork && !empty && !lowBase && !lowQuote;

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <AmountField
          label={`Supply ${pool.base}`}
          token={pool.base}
          balance={balances[pool.base]}
          balanceLabel={connected ? "Balance" : "Connect to see balance"}
          hideBalance={!connected}
          usdValue={base * USD_PRICE[pool.base]}
          value={baseText}
          onChange={onBase}
          parse={parseAmountInput}
          disabled={busy}
          error={lowBase ? `Insufficient ${pool.base}. Balance: ${formatNumber(balances[pool.base], 2, 5)} ${pool.base}` : undefined}
        />
        <AmountField
          label={`Supply ${pool.quote}`}
          token={pool.quote}
          balance={balances[pool.quote]}
          balanceLabel={connected ? "Balance" : "Connect to see balance"}
          hideBalance={!connected}
          usdValue={quote * USD_PRICE[pool.quote]}
          value={quoteText}
          onChange={onQuote}
          parse={parseAmountInput}
          disabled={busy}
          error={lowQuote ? `Insufficient ${pool.quote}. Balance: ${formatNumber(balances[pool.quote])} ${pool.quote}` : undefined}
        />
        <p className="t-body-sm text-secondary">Amounts stay in the pool ratio. Change one and the other follows.</p>

        <dl className="flex flex-col gap-3">
          <TipRow label="LP tokens to receive" tip="Your claim on the pool. Burn them to take your share of both reserves back.">
            {formatNumber(lpTokens)}
          </TipRow>
          <TipRow label="Share of pool" tip="Your part of the pool after this deposit. You earn the same part of every swap fee.">
            {formatPercent(shareAfter, 4)}
          </TipRow>
          <TipRow label="Deposit value">≈ {formatUsd(valueUsd)}</TipRow>
          <TipRow label="Est. APR" tip="Swap fees over the past 7 days plus BEAT incentives, annualised. Variable.">
            {formatPercent(totalApr(pool))}
          </TipRow>
          {!empty && (
            <>
              <TipRow label="Slippage tolerance" tip="If the pool price moves more than this before your transaction lands, it reverts and your tokens stay put.">
                {formatPercent(SLIPPAGE)}
              </TipRow>
              <TipRow label="Network fee">≈ {formatUsd(NETWORK_FEE_USD)}</TipRow>
            </>
          )}
        </dl>
      </div>

      <PanelFooter
        notices={
          <>
            {showSteps && <StepList steps={steps} />}
            {wrongNetwork && <WrongNetworkNotice pair={poolLabel(pool)} />}
            {phase.kind === "pending" && <PendingNotice title={phase.step === "add" ? "Adding liquidity" : pendingLabels[phase.step]} hash={phase.hash} />}
            {phase.kind === "wallet" && (
              <Alert title="Confirm in your wallet">
                {phase.step === "add"
                  ? `Supplying ${formatNumber(base)} ${pool.base} and ${formatNumber(quote)} ${pool.quote}.`
                  : "Approve each token once so the pool can move exactly this amount."}
              </Alert>
            )}
            {(phase.kind === "rejected" || phase.kind === "failed") && <FailureNotice kind={phase.kind} action="Try again when ready." />}
            {phase.kind === "form" && !wrongNetwork && (
              <Alert title="Price can move">
                {`If the pool price moves more than ${formatPercent(SLIPPAGE)} before it lands, the transaction reverts and your tokens stay in your wallet.`}
              </Alert>
            )}
          </>
        }
      >
        {cta ? (
          <Button disabled={cta.disabled} onClick={cta.action} aria-busy={busy}>
            {cta.label}
            {busy && <PulseDots />}
          </Button>
        ) : (
          <Button onClick={openConnect}>Connect wallet</Button>
        )}
      </PanelFooter>
    </>
  );
}
