"use client";

import { useId } from "react";
import { usePool, type Outcome, type WalletNetwork } from "./PoolContext";

type Option<T extends string> = { value: T; label: string };

function Choice<T extends string>({ legend, options, value, onChange }: { legend: string; options: Option<T>[]; value: T; onChange: (value: T) => void }) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="t-label-sm mb-2 text-secondary">{legend}</legend>
      <div className="flex gap-1 rounded-sm bg-raised p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className={`t-label-sm relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-xs transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--color-border-strong)] ${
              option.value === value ? "bg-field text-primary" : "text-secondary hover:text-primary"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const OUTCOMES: Option<Outcome>[] = [
  { value: "confirm", label: "Confirms" },
  { value: "reject", label: "Rejected" },
  { value: "fail", label: "Fails" },
];

const NETWORKS: Option<WalletNetwork>[] = [
  { value: "eth", label: "ETH Mainnet" },
  { value: "polygon", label: "Polygon" },
];

/**
 * The demo wallet is simulated. These controls let a reviewer reach every state of the flow
 * without a real wallet: a rejection, an onchain failure and the wrong network.
 */
export function DemoControls() {
  const { outcome, setOutcome, network, setNetwork } = usePool();
  return (
    <section aria-labelledby="demo-controls-title" className="flex flex-col gap-4 rounded-lg border border-dashed border-line p-4">
      <div className="flex flex-col gap-1">
        <h2 id="demo-controls-title" className="t-label-display text-primary">
          Demo wallet
        </h2>
        <p className="t-body-sm text-secondary">Simulated. No real transactions. Pick how the wallet responds to try every state.</p>
      </div>
      <Choice legend="Next transaction" options={OUTCOMES} value={outcome} onChange={setOutcome} />
      <Choice legend="Wallet network" options={NETWORKS} value={network} onChange={setNetwork} />
    </section>
  );
}
