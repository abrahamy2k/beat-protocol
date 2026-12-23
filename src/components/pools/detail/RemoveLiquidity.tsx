"use client";

import { useId, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PulseDots } from "@/components/ui/PulseDots";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { useWallet } from "@/components/wallet/WalletContext";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { poolLabel, positionValue, quoteRemoveLiquidity } from "@/lib/pools";
import { NETWORK_FEE_USD } from "@/lib/swap";
import { usePool } from "./PoolContext";
import { TipRow } from "./TipRow";
import { FailureNotice, PanelFooter, PendingNotice, SuccessView, WrongNetworkNotice } from "./TxParts";

type Phase =
  | { kind: "form" }
  | { kind: "switching" }
  | { kind: "wallet" }
  | { kind: "pending"; hash: string }
  | { kind: "rejected" | "failed" };

type Receipt = { base: number; quote: number; fees: number; percent: number; hash: string };

const CHIPS = [25, 50, 75, 100] as const;

export function RemoveLiquidity({ onBusyChange, onAdd }: { onBusyChange: (busy: boolean) => void; onAdd: () => void }) {
  const { pool, position, network, setNetwork, runTx, removeLiquidity } = usePool();
  const { connected, openConnect } = useWallet();
  const sliderId = useId();
  const [percent, setPercent] = useState(50);
  const [phase, setPhase] = useState<Phase>({ kind: "form" });
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const busy = phase.kind === "wallet" || phase.kind === "pending" || phase.kind === "switching";
  const wrongNetwork = connected && network !== "eth";
  const lp = position?.lpTokens ?? 0;
  const fees = position?.unclaimedFees ?? 0;
  const out = quoteRemoveLiquidity(pool, lp, percent / 100);
  const hasPosition = connected && lp > 0;

  function update(next: Phase) {
    setPhase(next);
    onBusyChange(next.kind === "wallet" || next.kind === "pending" || next.kind === "switching");
  }

  function pick(value: number) {
    setPercent(value);
    if (phase.kind === "rejected" || phase.kind === "failed") update({ kind: "form" });
  }

  function switchNetwork() {
    update({ kind: "switching" });
    window.setTimeout(() => {
      setNetwork("eth");
      update({ kind: "form" });
    }, 700);
  }

  async function confirm() {
    update({ kind: "wallet" });
    let hash = "";
    const result = await runTx(`${pool.id}-remove-${percent}`, (submitted) => {
      hash = submitted;
      update({ kind: "pending", hash: submitted });
    });
    if (result !== "confirmed") {
      update({ kind: result });
      return;
    }
    removeLiquidity(out.base, out.quote, out.lpTokens);
    setReceipt({ base: out.base, quote: out.quote, fees, percent, hash });
    update({ kind: "form" });
  }

  if (receipt) {
    const left = position ? positionValue(pool, position.lpTokens) : null;
    return (
      <SuccessView
        title="Liquidity removed"
        body={`${formatNumber(receipt.base)} ${pool.base} and ${formatNumber(receipt.quote + receipt.fees)} ${pool.quote} are back in your wallet.`}
        hash={receipt.hash}
        actions={
          <Button
            variant="secondary"
            onClick={() => {
              setReceipt(null);
              setPercent(50);
            }}
          >
            Done
          </Button>
        }
      >
        <TipRow label="Removed">{receipt.percent}% of your position</TipRow>
        <TipRow label="Fees paid out">
          {formatNumber(receipt.fees)} <span className="text-secondary">{pool.quote}</span>
        </TipRow>
        <TipRow label="Position left">{left ? formatUsd(left.usd) : "None"}</TipRow>
      </SuccessView>
    );
  }

  if (connected && !hasPosition) {
    return (
      <div className="flex flex-col gap-4 p-4">
        <Alert title="Nothing to remove yet">Add liquidity to {poolLabel(pool)} first. You can take it out any time, in part or in full.</Alert>
        <Button variant="secondary" onClick={onAdd}>
          Add liquidity
        </Button>
      </div>
    );
  }

  const cta = wrongNetwork
    ? { label: phase.kind === "switching" ? "Switching network" : "Switch to ETH Mainnet", disabled: busy, action: switchNetwork }
    : phase.kind === "wallet"
      ? { label: "Confirm in your wallet", disabled: true, action: () => {} }
      : phase.kind === "pending"
        ? { label: "Removing liquidity", disabled: true, action: () => {} }
        : percent <= 0
          ? { label: "Choose an amount", disabled: true, action: () => {} }
          : phase.kind === "rejected" || phase.kind === "failed"
            ? { label: "Try again", disabled: false, action: confirm }
            : { label: percent === 100 ? "Remove all liquidity" : `Remove ${percent}%`, disabled: false, action: confirm };

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-3">
          <label htmlFor={sliderId} className="t-label-display text-secondary">
            Amount to remove
          </label>
          <p className="t-data-xl text-primary" aria-hidden="true">
            {percent}
            <span className="text-secondary">%</span>
          </p>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={100}
            step={1}
            value={percent}
            disabled={busy || !connected}
            onChange={(event) => pick(Number(event.target.value))}
            aria-valuetext={`${percent}% of your position`}
            className="h-6 w-full cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-accent-primary)_var(--fill),var(--color-bg-field)_var(--fill))] [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[var(--color-bg-surface)] [&::-webkit-slider-thumb]:bg-primary [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--color-accent-primary)_var(--fill),var(--color-bg-field)_var(--fill))] [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[var(--color-bg-surface)] [&::-moz-range-thumb]:bg-primary"
            style={{ ["--fill" as string]: `${percent}%` }}
          />
          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Quick amounts">
            {CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                aria-pressed={percent === chip}
                disabled={busy || !connected}
                onClick={() => pick(chip)}
                className={`tap-target t-label-sm h-8 rounded-xs transition-colors disabled:pointer-events-none disabled:opacity-50 ${
                  percent === chip ? "bg-primary text-on-accent" : "bg-chip text-primary hover:bg-accent hover:text-on-accent"
                }`}
              >
                {chip === 100 ? "MAX" : `${chip}%`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-md bg-raised p-3">
          <p className="t-label-display text-secondary">You receive</p>
          {[
            { token: pool.base, amount: connected ? out.base : 0 },
            { token: pool.quote, amount: connected ? out.quote : 0 },
          ].map((row) => (
            <div key={row.token} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <TokenIcon symbol={row.token} size={24} />
                <span className="t-label-display text-primary">{row.token}</span>
              </span>
              <span className="t-data-md text-primary">{formatNumber(row.amount)}</span>
            </div>
          ))}
        </div>

        <dl className="flex flex-col gap-3">
          <TipRow label="Value">≈ {formatUsd(connected ? out.usd : 0)}</TipRow>
          <TipRow label="Unclaimed fees" tip="Any removal also pays out the fees your position has earned.">
            {formatNumber(connected ? fees : 0)} <span className="text-secondary">{pool.quote}</span>
          </TipRow>
          <TipRow label="LP tokens burned">{formatNumber(connected ? out.lpTokens : 0)}</TipRow>
          <TipRow label="Price impact" tip="Removing takes your share of both reserves, so the pool price does not move.">
            {formatPercent(0)}
          </TipRow>
          <TipRow label="Network fee">≈ {formatUsd(NETWORK_FEE_USD)}</TipRow>
        </dl>
      </div>

      <PanelFooter
        notices={
          <>
            {wrongNetwork && <WrongNetworkNotice pair={poolLabel(pool)} />}
            {phase.kind === "wallet" && (
              <Alert title="Confirm in your wallet">
                {`Burning ${formatNumber(out.lpTokens)} LP tokens for ${formatNumber(out.base)} ${pool.base} and ${formatNumber(out.quote)} ${pool.quote}.`}
              </Alert>
            )}
            {phase.kind === "pending" && <PendingNotice title="Removing liquidity" hash={phase.hash} />}
            {(phase.kind === "rejected" || phase.kind === "failed") && <FailureNotice kind={phase.kind} action="Your position is unchanged." />}
            {phase.kind === "form" && !wrongNetwork && connected && (
              <Alert title="No lockup">Withdraw any time. What you get back follows the price, so it can differ from what you put in.</Alert>
            )}
          </>
        }
      >
        {connected ? (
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
