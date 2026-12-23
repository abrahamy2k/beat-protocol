"use client";

import { useState } from "react";
import { PulseLine } from "@/components/landing/PulseLine";
import { Alert } from "@/components/ui/Alert";
import { CheckIcon, CopyIcon } from "@/components/ui/icons";
import { shortAddress } from "@/lib/wallet";

export type StepState = "done" | "skipped" | "current" | "upcoming";
export type StepItem = { key: string; label: string; state: StepState };

/** Numbered transaction steps. Approvals that already exist show as done, so nobody signs twice. */
export function StepList({ steps }: { steps: StepItem[] }) {
  return (
    <ol aria-label="Transaction steps" className="flex flex-col gap-2">
      {steps.map((step, index) => {
        const complete = step.state === "done" || step.state === "skipped";
        return (
          <li
            key={step.key}
            aria-current={step.state === "current" ? "step" : undefined}
            className={`t-label-sm flex items-center gap-3 ${complete ? "text-positive" : step.state === "current" ? "text-primary" : "text-secondary"}`}
          >
            <span
              className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
                complete ? "bg-positive text-on-accent" : step.state === "current" ? "bg-primary text-on-accent" : "bg-raised"
              }`}
            >
              {complete ? <CheckIcon size={12} /> : index + 1}
            </span>
            <span className="flex-1">{step.label}</span>
            <span className="t-data-sm text-secondary">
              {step.state === "skipped" ? "Already approved" : step.state === "done" ? "Approved" : ""}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Demo transaction hash with a copy action. There is no explorer page for a demo transaction. */
export function TxHash({ hash }: { hash: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="t-body-sm text-secondary">Demo transaction</span>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(hash).then(() => setCopied(true));
        }}
        aria-label={copied ? "Transaction hash copied" : `Copy transaction hash ${shortAddress(hash)}`}
        className="tap-target t-data-sm flex items-center gap-2 text-primary transition-colors hover:text-accent"
      >
        {shortAddress(hash)}
        {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      </button>
    </div>
  );
}

/** The block is on its way: the heartbeat runs while the network confirms. */
export function PendingNotice({ title, hash }: { title: string; hash: string }) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-md bg-raised p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="t-body-sm text-primary">{title}</p>
        <p className="t-body-sm text-secondary">Usually under 30 s</p>
      </div>
      <PulseLine columns={80} />
      <TxHash hash={hash} />
    </div>
  );
}

export function FailureNotice({ kind, action }: { kind: "rejected" | "failed"; action: string }) {
  return kind === "rejected" ? (
    <Alert tone="warning" title="Rejected in your wallet">
      Nothing was signed and no funds moved. {action}
    </Alert>
  ) : (
    <Alert tone="warning" title="Transaction failed">
      The network reverted it, so your tokens did not move. The network fee was spent. {action}
    </Alert>
  );
}

export function WrongNetworkNotice({ pair }: { pair: string }) {
  return (
    <Alert tone="warning" title="Your wallet is on Polygon">
      {pair} runs on ETH Mainnet. Switch network to continue.
    </Alert>
  );
}

/**
 * Notices, then the action. In the phone sheet the action sticks to the bottom edge, so the
 * next step stays in reach however long the form above it gets.
 */
export function PanelFooter({ notices, children }: { notices: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <div className="flex flex-col gap-4 border-t border-line px-4 pt-4 empty:pt-0">{notices}</div>
      <div className="sticky bottom-0 z-10 flex flex-col bg-[linear-gradient(to_top,var(--color-bg-surface)_calc(100%-16px),transparent)] p-4 lg:static">
        {children}
      </div>
    </>
  );
}

/** Confirmation view shared by add and remove. */
export function SuccessView({
  title,
  body,
  hash,
  children,
  actions,
}: {
  title: string;
  body: string;
  hash: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-col items-start gap-4 pt-4">
        <span className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent">
          <CheckIcon />
        </span>
        <div className="flex flex-col gap-2" role="status">
          <p className="t-display-sm text-primary">{title}</p>
          <p className="t-body-md text-secondary">{body}</p>
        </div>
      </div>
      <dl className="flex flex-col gap-3">{children}</dl>
      <TxHash hash={hash} />
      <div className="flex flex-col gap-3">{actions}</div>
    </div>
  );
}
