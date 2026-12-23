"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CheckIcon, WarningIcon } from "@/components/ui/icons";
import { PulseDots } from "@/components/ui/PulseDots";
import { SummaryRow as Row } from "@/components/ui/SummaryRow";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { NETWORK_FEE_USD, claimPlan, type ClaimId, type PortfolioState } from "@/lib/portfolio";
import { useReducedMotion } from "@/lib/use-media-query";

type Plan = ReturnType<typeof claimPlan>;
type Item = Plan["items"][number];
type Phase = "idle" | "review" | "signing" | "confirming" | "rejected" | "success";

const SIGN_MS = 1400;
const CONFIRM_MS = 1300;
/** Above this share, the panel says plainly that fees eat a visible part of the claim. */
const FEE_WARNING = 0.05;

type Props = {
  state: PortfolioState;
  onClaimed: (id: ClaimId) => void;
  onFinished: () => void;
};

/** Claimable rewards and the Claim all flow. One signature per contract, each with its own fee. */
export function RewardsPanel({ state, onClaimed, onFinished }: Props) {
  const reduceMotion = useReducedMotion();
  const plan = claimPlan(state);
  const [phase, setPhase] = useState<Phase>("idle");
  // The batch is frozen when the user confirms, so the list does not shrink while it runs.
  const [batch, setBatch] = useState<Item[]>([]);
  const [done, setDone] = useState<ClaimId[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Move focus to the panel title when the step changes, so screen readers hear the new step.
  useEffect(() => {
    if (phase !== "idle") headingRef.current?.focus();
  }, [phase]);

  const remaining = batch.filter((item) => !done.includes(item.id));
  const current = remaining[0];

  function run(queue: Item[], claimed: ClaimId[]) {
    const next = queue.find((item) => !claimed.includes(item.id));
    if (!next) {
      setPhase("success");
      onFinished();
      return;
    }
    setPhase("signing");
    timer.current = window.setTimeout(() => {
      setPhase("confirming");
      timer.current = window.setTimeout(() => {
        const nowDone = [...claimed, next.id];
        setDone(nowDone);
        onClaimed(next.id);
        run(queue, nowDone);
      }, CONFIRM_MS);
    }, SIGN_MS);
  }

  function confirm() {
    setBatch(plan.items);
    setDone([]);
    run(plan.items, []);
  }

  function reject() {
    window.clearTimeout(timer.current);
    setPhase("rejected");
  }

  function retry() {
    run(batch, done);
  }

  function reset() {
    setBatch([]);
    setDone([]);
    setPhase("idle");
  }

  const claimedItems = batch.filter((item) => done.includes(item.id));
  const claimedUsd = claimedItems.reduce((sum, item) => sum + item.usd, 0);
  const view = phase === "signing" || phase === "confirming" ? "pending" : phase;
  const title =
    phase === "review" ? "Review claim" : view === "pending" ? "Claiming" : phase === "rejected" ? "Claim stopped" : phase === "success" ? "Claimed" : "Rewards";

  return (
    <section aria-labelledby="rewards-title" className="overflow-hidden rounded-lg bg-surface">
      <header className="flex h-[52px] items-center justify-between border-b border-line px-4">
        <h2 id="rewards-title" ref={headingRef} tabIndex={-1} className="t-label-display whitespace-nowrap text-secondary outline-none">
          {title}
        </h2>
        {view === "pending" && (
          <span className="t-label-sm flex items-center gap-2 text-primary">
            {batch.length - remaining.length + 1} of {batch.length}
          </span>
        )}
      </header>

      <div aria-live="polite" className="sr-only">
        {phase === "signing" && current ? `Confirm the ${current.label} claim in your wallet.` : ""}
        {phase === "confirming" && current ? `${current.label} claim sent. Waiting for the network.` : ""}
        {phase === "success" ? "All rewards claimed." : ""}
        {phase === "rejected" ? "Claim rejected in wallet." : ""}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="flex flex-col gap-6 p-4"
        >
          {view === "idle" && <Idle plan={plan} onClaim={() => setPhase("review")} />}

          {view === "review" && (
            <>
              <ItemList items={plan.items} />
              <dl className="flex flex-col gap-3 border-t border-line pt-4">
                <Row label="You claim">{formatUsd(plan.usd)}</Row>
                <Row label="Signatures">{plan.items.length}</Row>
                <Row label="Network fees" info>
                  ≈ {formatUsd(plan.feeUsd)} <span className="text-secondary">in ETH</span>
                </Row>
                <Row label="Fees as share of claim">{formatPercent(plan.feeShare, 1)}</Row>
              </dl>
              {plan.feeShare > FEE_WARNING ? (
                <Alert tone="warning" title={`Fees take ${formatPercent(plan.feeShare, 1)} of this claim`}>
                  Rewards keep accruing if you wait. Claiming later spreads the same fees over a larger amount.
                </Alert>
              ) : (
                <Alert title="One signature per contract">
                  Staking and the pool are separate contracts. Each claim is its own transaction.
                </Alert>
              )}
              <div className="flex flex-col gap-2">
                <Button onClick={confirm}>Confirm in wallet</Button>
                <Button variant="ghost" onClick={() => setPhase("idle")}>
                  Back
                </Button>
              </div>
            </>
          )}

          {view === "pending" && (
            <>
              <ol className="flex flex-col gap-3" aria-label="Claim steps">
                {batch.map((item) => {
                  const isDone = done.includes(item.id);
                  const isCurrent = current?.id === item.id;
                  return (
                    <li key={item.id} className={`flex items-center gap-3 rounded-md p-3 ${isCurrent ? "bg-raised" : ""}`}>
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${isDone ? "bg-positive text-on-accent" : "bg-field text-primary"}`}
                      >
                        {isDone ? <CheckIcon size={12} /> : <TokenIcon symbol={item.token} size={24} />}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="t-body-sm text-primary">{item.label}</span>
                        <span className="t-data-sm text-secondary">
                          {formatNumber(item.amount)} {item.token}
                        </span>
                      </span>
                      <span className="t-label-sm flex items-center gap-2 text-primary">
                        {isDone ? (
                          <span className="text-positive">Claimed</span>
                        ) : isCurrent ? (
                          <>
                            {phase === "signing" ? "Sign" : "On chain"}
                            <span className="text-accent">
                              <PulseDots />
                            </span>
                          </>
                        ) : (
                          <span className="text-secondary">Next</span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="t-body-sm text-secondary">
                {phase === "signing" ? "Confirm in your wallet. Each claim costs about " + formatUsd(NETWORK_FEE_USD) + " in ETH." : "Sent. Waiting for the network to confirm."}
              </p>
              <Button disabled aria-busy="true">
                {phase === "signing" ? "Waiting for signature" : "Confirming"}
                <PulseDots />
              </Button>
              {phase === "signing" && (
                <button
                  type="button"
                  onClick={reject}
                  className="t-label-sm min-h-11 self-center text-secondary underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Demo: reject in wallet
                </button>
              )}
            </>
          )}

          {view === "rejected" && (
            <>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-raised text-warning">
                  <WarningIcon />
                </span>
                <div className="flex flex-col gap-2">
                  <p className="t-display-sm text-primary">Rejected in wallet</p>
                  <p className="t-body-md text-secondary">
                    {claimedItems.length > 0
                      ? `${claimedItems.map((item) => `${formatNumber(item.amount)} ${item.token}`).join(" and ")} already reached your wallet. The rest is still claimable.`
                      : "Nothing was claimed and no fee was charged."}
                  </p>
                </div>
              </div>
              <ItemList items={remaining} />
              <div className="flex flex-col gap-2">
                <Button onClick={retry}>{claimedItems.length > 0 ? "Claim the rest" : "Try again"}</Button>
                <Button variant="ghost" onClick={reset}>
                  Not now
                </Button>
              </div>
            </>
          )}

          {view === "success" && (
            <>
              <div className="flex flex-col items-start gap-4 pt-2">
                <span className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent">
                  <CheckIcon />
                </span>
                <div className="flex flex-col gap-2">
                  <p className="t-display-sm text-primary">Rewards claimed</p>
                  <p className="t-body-md text-secondary">
                    {claimedItems.map((item) => `${formatNumber(item.amount)} ${item.token}`).join(" and ")} moved to your wallet. Your net worth
                    stays the same: the value moved from positions to your wallet.
                  </p>
                </div>
              </div>
              <dl className="flex flex-col gap-3">
                <Row label="Claimed">{formatUsd(claimedUsd)}</Row>
                <Row label="Network fees">≈ {formatUsd(claimedItems.length * NETWORK_FEE_USD)}</Row>
              </dl>
              <Button variant="secondary" onClick={reset}>
                Done
              </Button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function ItemList({ items }: { items: Item[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3 rounded-md bg-raised p-3">
          <TokenIcon symbol={item.token} size={24} />
          <span className="t-body-sm flex-1 text-primary">{item.label}</span>
          <span className="flex flex-col items-end">
            <span className="t-data-sm text-primary">
              {formatNumber(item.amount)} <span className="text-secondary">{item.token}</span>
            </span>
            <span className="t-data-sm text-secondary">{formatUsd(item.usd)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Idle({ plan, onClaim }: { plan: Plan; onClaim: () => void }) {
  if (plan.items.length === 0) {
    return (
      <>
        <div className="flex flex-col gap-2">
          <span className="t-label-sm text-secondary">Claimable</span>
          <p className="t-data-xl text-primary">
            $0<span className="text-secondary">.00</span>
          </p>
          <p className="t-body-sm text-secondary">Nothing to claim right now. Staking rewards accrue every block and pool fees with every swap.</p>
        </div>
        <Button disabled>Nothing to claim</Button>
      </>
    );
  }
  const [int, dec] = formatUsd(plan.usd).split(".");
  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="t-label-sm text-secondary">Claimable</span>
        <p className="t-data-xl text-primary">
          {int}
          <span className="text-secondary">.{dec}</span>
        </p>
        <p className="t-body-sm text-secondary">
          From {plan.items.length} {plan.items.length === 1 ? "source" : "sources"}. TIER Vault yield settles at maturity, so there is nothing to claim there
          yet.
        </p>
      </div>
      <ItemList items={plan.items} />
      <dl className="flex flex-col gap-3">
        <Row label="Network fees" info>
          ≈ {formatUsd(plan.feeUsd)} <span className="text-secondary">· {plan.items.length} signatures</span>
        </Row>
      </dl>
      <Button onClick={onClaim}>Claim all</Button>
    </>
  );
}
