"use client";

import { PulseDots } from "@/components/ui/PulseDots";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";
import { AmountField } from "@/components/swap/AmountField";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  ExternalIcon,
} from "@/components/ui/icons";
import { NetworkMenu } from "@/components/staking/NetworkMenu";
import { NETWORKS } from "@/lib/staking";
import { Segmented } from "@/components/ui/Segmented";
import { SummaryRow as Row } from "@/components/ui/SummaryRow";
import { formatNumber, formatUsd } from "@/lib/format";
import { INITIAL_BALANCES, NETWORK_FEE_USD, STABLES, isStable, type Stable, type TokenSymbol } from "@/lib/swap";
import { useWallet } from "@/components/wallet/WalletContext";

const SHARE_PRICE = 2.47;
const MIN_DEPOSIT = 10;
const ETH = NETWORKS[0];
const TABS = ["Deposit", "Withdraw"] as const;

type Tab = (typeof TABS)[number];
type Step = "idle" | "approving" | "approved" | "depositing" | "success";

export function DepositPanel() {
  const reduceMotion = useReducedMotion();
  const { connected, openConnect } = useWallet();
  const [tab, setTab] = useState<Tab>("Deposit");
  const [amount, setAmount] = useState("5000");
  // USDT deposits count 1:1 as USDC in this mock.
  const [stable, setStable] = useState<Stable>("USDC");
  const [balances, setBalances] = useState({ USDC: INITIAL_BALANCES.USDC, USDT: INITIAL_BALANCES.USDT });
  const [shares, setShares] = useState(0);
  const [step, setStep] = useState<Step>("idle");
  const [receipt, setReceipt] = useState({ amount: 0, token: stable, shares: 0 });

  const value = Number(amount) || 0;
  const balance = balances[stable];
  const tier = value / SHARE_PRICE;
  const empty = value <= 0;
  const insufficient = connected && value > balance;
  const belowMin = !empty && value < MIN_DEPOSIT;
  const busy = step === "approving" || step === "depositing";
  const approved = step === "approved" || step === "depositing";

  const error = insufficient
    ? `Insufficient ${stable}. Balance: ${formatNumber(balance)} ${stable}`
    : belowMin
      ? `Minimum deposit is ${MIN_DEPOSIT} ${stable}`
      : undefined;

  const cta = empty
    ? { label: "Enter amount", disabled: true }
    : insufficient
      ? { label: `Insufficient ${stable}`, disabled: true }
      : belowMin
        ? { label: "Below minimum", disabled: true }
        : step === "approving"
          ? { label: "Approving", disabled: true }
          : step === "depositing"
            ? { label: "Depositing", disabled: true }
            : approved
              ? { label: "Deposit", disabled: false }
              : { label: `Approve ${stable}`, disabled: false };

  function submit() {
    if (step === "idle") {
      setStep("approving");
      window.setTimeout(() => setStep("approved"), 1400);
      return;
    }
    setStep("depositing");
    window.setTimeout(() => {
      setBalances((b) => ({ ...b, [stable]: b[stable] - value }));
      setShares((s) => s + tier);
      setReceipt({ amount: value, token: stable, shares: tier });
      setStep("success");
    }, 1600);
  }

  function reset() {
    setAmount("");
    setStep("idle");
  }

  function pickToken(token: TokenSymbol) {
    if (isStable(token)) setStable(token);
  }

  return (
    <section
      aria-label="Deposit into the TIER Vault"
      className="overflow-hidden rounded-lg bg-surface"
    >
      <header className="flex h-[52px] items-center justify-between border-b border-line px-4">
        <h2 className="t-label-display whitespace-nowrap text-secondary">
          {tab === "Deposit" ? `Deposit ${stable}` : "Withdraw"}
        </h2>
        <NetworkMenu
          value={ETH}
          onChange={() => {}}
          networks={[ETH]}
          showApy={false}
          note="The TIER Vault runs on ETH Mainnet only."
          disabled={busy}
        />
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {step === "success" ? (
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
                <p className="t-display-sm text-primary">Deposit confirmed</p>
                <p className="t-body-md text-secondary">
                  You deposited {formatNumber(receipt.amount)} {receipt.token} and
                  received {formatNumber(receipt.shares)} TIER.
                </p>
              </div>
            </div>
            <dl className="flex flex-col gap-3">
              <Row label="Your TIER">
                {formatNumber(shares)}{" "}
                <span className="text-secondary">TIER</span>
              </Row>
              <Row label="Est. APY">11.30%</Row>
              <Row label="Unlocks">
                15 to 30 Jan <span className="text-secondary">2027</span>
              </Row>
            </dl>
            <a
              href="#"
              className="t-label-sm flex min-h-11 items-center gap-2 self-start text-primary underline underline-offset-4"
            >
              View on explorer <ExternalIcon size={14} />
            </a>
            <Button variant="secondary" onClick={reset}>
              Done
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key={tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <div className="flex flex-col gap-4 p-4">
              <Segmented
                options={TABS}
                value={tab}
                onChange={setTab}
                label="Deposit or withdraw"
              />

              {tab === "Deposit" ? (
                <>
                  <AmountField
                    label="Amount"
                    token={stable}
                    tokens={STABLES}
                    onTokenChange={pickToken}
                    balance={balance}
                    balanceLabel={
                      connected ? "Balance" : "Connect to see balance"
                    }
                    hideBalance={!connected}
                    usdValue={value}
                    value={amount}
                    onChange={setAmount}
                    disabled={busy}
                    error={error}
                  />
                  <dl className="flex flex-col gap-3">
                    <Row label="You'll get" info>
                      {formatNumber(tier)}{" "}
                      <span className="text-secondary">TIER</span>
                    </Row>
                    <Row label="Share price" info>
                      {formatUsd(SHARE_PRICE)}
                    </Row>
                    <Row label="Est. APY" info>
                      11.30%
                    </Row>
                    <Row label="Maturity" info>
                      45 to 60 <span className="text-secondary">days</span>
                    </Row>
                    {!empty && (
                      <Row label="Network fee" info>
                        ≈ {formatUsd(NETWORK_FEE_USD)}
                      </Row>
                    )}
                  </dl>
                </>
              ) : (
                <>
                  <AmountField
                    label="Amount"
                    token="TIER"
                    balance={shares}
                    balanceLabel="Deposited"
                    usdValue={shares * SHARE_PRICE}
                    output={shares}
                  />
                  <dl className="flex flex-col gap-3">
                    <Row label="You'll get" info>
                      ≈ {formatNumber(shares * SHARE_PRICE)}{" "}
                      <span className="text-secondary">USDC</span>
                    </Row>
                    <Row label="Share price" info>
                      {formatUsd(SHARE_PRICE)}
                    </Row>
                    <Row label="Unlocks" info>
                      {shares > 0 ? (
                        <>
                          15 to 30 Jan{" "}
                          <span className="text-secondary">2027</span>
                        </>
                      ) : (
                        "After you deposit"
                      )}
                    </Row>
                  </dl>
                </>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-line p-4">
              {tab === "Deposit" ? (
                <>
                  {!empty && !error && (
                    <ol
                      className="t-label-sm flex items-center gap-3 text-secondary"
                      aria-label="Steps"
                    >
                      <li
                        className={`flex items-center gap-2 ${approved ? "text-positive" : "text-primary"}`}
                      >
                        <span
                          className={`flex size-5 items-center justify-center rounded-full ${approved ? "bg-positive text-on-accent" : "bg-raised"}`}
                        >
                          {approved ? <CheckIcon size={12} /> : "1"}
                        </span>
                        Approve
                      </li>
                      <li aria-hidden="true" className="h-px flex-1 bg-line" />
                      <li
                        className={`flex items-center gap-2 ${approved ? "text-primary" : ""}`}
                      >
                        <span className="flex size-5 items-center justify-center rounded-full bg-raised">
                          2
                        </span>
                        Deposit
                      </li>
                    </ol>
                  )}
                  <Alert title="Locked until maturity">
                    No withdrawals before maturity, 45 to 60 days after you
                    deposit.
                  </Alert>
                  {connected ? (
                    <Button
                      disabled={cta.disabled}
                      onClick={submit}
                      aria-busy={busy}
                    >
                      {cta.label}
                      {busy && <PulseDots />}
                    </Button>
                  ) : (
                    <Button onClick={openConnect}>Connect wallet</Button>
                  )}
                </>
              ) : (
                <>
                  <Alert
                    tone={shares > 0 ? "warning" : "info"}
                    title={
                      shares > 0
                        ? "Locked until maturity"
                        : "Nothing to withdraw yet"
                    }
                  >
                    {shares > 0
                      ? "Deposited 1 Dec 2026. Withdrawals open 45 to 60 days later, between 15 Jan and 30 Jan 2027."
                      : "Make a deposit first. Your TIER unlocks 45 to 60 days after the deposit."}
                  </Alert>
                  <Button disabled>
                    {shares > 0 ? "Locked until 15 Jan" : "No deposit yet"}
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
