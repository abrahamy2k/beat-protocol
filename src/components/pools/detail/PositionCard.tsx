"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PulseDots } from "@/components/ui/PulseDots";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { formatDate } from "@/lib/pool-format";
import { positionValue, totalApr } from "@/lib/pools";
import { useWallet } from "@/components/wallet/WalletContext";
import { usePool } from "./PoolContext";
import { focusPanel } from "./focus";

type Claim = { kind: "idle" } | { kind: "busy"; label: string } | { kind: "done"; amount: number } | { kind: "rejected" } | { kind: "failed" };

/** The wallet's liquidity in this pool: value, share, fees waiting to be claimed. */
export function PositionCard() {
  const { pool, position, network, setNetwork, runTx, claimFees, setTab } = usePool();
  const { connected, openConnect } = useWallet();
  const [claim, setClaim] = useState<Claim>({ kind: "idle" });

  if (!connected) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-lg bg-surface p-4 sm:p-6">
        <p className="t-display-sm text-primary">Connect to see your position</p>
        <p className="t-body-md text-secondary">Your liquidity, pool share and unclaimed fees show here.</p>
        <Button variant="secondary" className="sm:w-auto" onClick={openConnect}>
          Connect wallet
        </Button>
      </div>
    );
  }

  if (!position) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-lg bg-surface p-4 sm:p-6">
        <p className="t-display-sm text-primary">No liquidity here yet</p>
        <p className="t-body-md max-w-lg text-secondary">
          Supply {pool.base} and {pool.quote} in equal value to earn {formatPercent(pool.fee)} of every swap in this pool
          {pool.incentiveApr > 0 ? `, plus ${formatPercent(pool.incentiveApr)} in BEAT incentives` : ""}.
        </p>
        <Button
          variant="secondary"
          className="sm:w-auto"
          onClick={() => {
            setTab("Add");
            focusPanel();
          }}
        >
          Add liquidity
        </Button>
      </div>
    );
  }

  const value = positionValue(pool, position.lpTokens);
  const busy = claim.kind === "busy";
  const fees = position.unclaimedFees;

  async function onClaim() {
    if (network !== "eth") {
      setClaim({ kind: "busy", label: "Switching network" });
      window.setTimeout(() => {
        setNetwork("eth");
        setClaim({ kind: "idle" });
      }, 700);
      return;
    }
    setClaim({ kind: "busy", label: "Confirm in your wallet" });
    const result = await runTx(`claim-${pool.id}`, () => setClaim({ kind: "busy", label: "Claiming" }));
    if (result === "confirmed") setClaim({ kind: "done", amount: claimFees() });
    else setClaim({ kind: result });
  }

  const stats = [
    { label: "Value", value: formatUsd(value.usd), note: `Opened ${formatDate(position.openedAt)}` },
    { label: "Pool share", value: formatPercent(value.share, 4), note: `${formatNumber(position.lpTokens)} LP tokens` },
    { label: "Unclaimed fees", value: `${formatNumber(fees)} ${pool.quote}`, note: `≈ ${formatUsd(fees)}` },
    { label: "Est. APR", value: formatPercent(totalApr(pool)), note: `≈ ${formatUsd(value.usd * totalApr(pool))} a year` },
  ];

  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-surface">
      <dl className="grid grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
            <dt className="t-label-sm text-secondary">{stat.label}</dt>
            <dd className="flex flex-col gap-2">
              <span className="t-data-lg text-primary">{stat.value}</span>
              <span className="t-data-sm text-secondary">{stat.note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <p className="t-body-sm text-secondary">
          Made of <span className="t-data-sm text-primary">{formatNumber(value.base)} {pool.base}</span> and{" "}
          <span className="t-data-sm text-primary">{formatNumber(value.quote)} {pool.quote}</span>. The mix shifts as the price moves.
        </p>
        <div aria-live="polite" className="empty:hidden">
          {claim.kind === "done" && (
            <Alert tone="success" title="Fees claimed">
              {formatNumber(claim.amount)} {pool.quote} is in your wallet.
            </Alert>
          )}
          {claim.kind === "rejected" && (
            <Alert tone="warning" title="Rejected in your wallet">
              Nothing was claimed. Your fees are still here.
            </Alert>
          )}
          {claim.kind === "failed" && (
            <Alert tone="warning" title="Claim failed">
              The transaction did not go through. Your fees are still here. Try again.
            </Alert>
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="secondary" className="sm:w-auto" disabled={busy || fees <= 0} onClick={onClaim} aria-busy={busy}>
            {busy ? claim.label : fees <= 0 ? "No fees to claim" : network !== "eth" ? "Switch to ETH Mainnet" : `Claim ${formatNumber(fees)} ${pool.quote}`}
            {busy && <PulseDots />}
          </Button>
          <Button
            variant="ghost"
            className="sm:w-auto"
            disabled={busy}
            onClick={() => {
              setTab("Remove");
              focusPanel();
            }}
          >
            Remove liquidity
          </Button>
        </div>
      </div>
    </div>
  );
}
