"use client";

import { PulseDots } from "@/components/ui/PulseDots";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AmountField } from "@/components/swap/AmountField";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CheckIcon, ExternalIcon } from "@/components/ui/icons";
import { NetworkMenu } from "./NetworkMenu";
import { Segmented } from "@/components/ui/Segmented";
import { SummaryRow as Row } from "@/components/ui/SummaryRow";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { COOLDOWN_DAYS, MIN_STAKE } from "@/lib/staking";
import { INITIAL_BALANCES, NETWORK_FEE_USD, USD_PRICE } from "@/lib/swap";
import { useReducedMotion } from "@/lib/use-media-query";
import { useStake } from "./StakeContext";
import { useWallet } from "@/components/wallet/WalletContext";

const TABS = ["Stake", "Unstake"] as const;
// The demo runs on a fixed day so the dates match the rest of the product.
const TODAY = "01 Dec 2026";
const UNLOCK = "15 Dec 2026";

type Tab = (typeof TABS)[number];
type Status = "idle" | "pending" | "success";

function Beat({ value, decimals = 2 }: { value: number; decimals?: number }) {
  return (
    <>
      {formatNumber(value, decimals)}{" "}
      <span className="text-secondary">BEAT</span>
    </>
  );
}

export function StakePanel() {
  const reduceMotion = useReducedMotion();
  const { connected, openConnect } = useWallet();
  const { network, setNetwork } = useStake();
  const [tab, setTab] = useState<Tab>("Stake");
  const [amount, setAmount] = useState("2500");
  const [unstakeAmount, setUnstakeAmount] = useState("");
  const [balance, setBalance] = useState(INITIAL_BALANCES.BEAT);
  const [staked, setStaked] = useState(0);
  const [cooling, setCooling] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [receipt, setReceipt] = useState(0);

  const busy = status === "pending";
  const value = Number(amount) || 0;
  const unstakeValue = Number(unstakeAmount) || 0;

  const stakeError =
    connected && value > balance
      ? `Insufficient BEAT. Balance: ${formatNumber(balance, 2, 5)} BEAT`
      : value > 0 && value < MIN_STAKE
        ? `Minimum stake is ${MIN_STAKE} BEAT`
        : undefined;
  const unstakeError =
    unstakeValue > staked
      ? `You have ${formatNumber(staked)} BEAT staked`
      : undefined;

  const stakeCta =
    value <= 0
      ? { label: "Enter amount", disabled: true }
      : connected && value > balance
        ? { label: "Insufficient BEAT", disabled: true }
        : value < MIN_STAKE
          ? { label: "Below minimum", disabled: true }
          : busy
            ? { label: "Staking", disabled: true }
            : { label: "Stake", disabled: false };

  const unstakeCta =
    staked <= 0
      ? { label: "No stake yet", disabled: true }
      : unstakeValue <= 0
        ? { label: "Enter amount", disabled: true }
        : unstakeError
          ? { label: "More than staked", disabled: true }
          : busy
            ? { label: "Starting cooldown", disabled: true }
            : { label: "Start cooldown", disabled: false };

  function stake() {
    setStatus("pending");
    window.setTimeout(() => {
      setBalance((b) => b - value);
      setStaked((s) => s + value);
      setReceipt(value);
      setStatus("success");
    }, 1600);
  }

  function startCooldown() {
    setStatus("pending");
    window.setTimeout(() => {
      setStaked((s) => s - unstakeValue);
      setCooling(unstakeValue);
      setUnstakeAmount("");
      setStatus("idle");
    }, 1400);
  }

  function cancelCooldown() {
    setStaked((s) => s + cooling);
    setCooling(0);
  }

  function done() {
    setAmount("");
    setStatus("idle");
  }

  return (
    <section
      aria-label="Stake BEAT"
      className="overflow-hidden rounded-lg bg-surface"
    >
      <header className="flex h-[52px] items-center justify-between gap-4 border-b border-line px-4">
        <h2 className="t-label-display whitespace-nowrap text-secondary">
          {tab === "Stake" ? "Stake BEAT" : "Unstake BEAT"}
        </h2>
        <NetworkMenu
          value={network}
          onChange={setNetwork}
          disabled={busy || cooling > 0}
        />
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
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
                <p className="t-display-sm text-primary">Stake confirmed</p>
                <p className="t-body-md text-secondary">
                  You staked {formatNumber(receipt)} BEAT on {network.name}.
                  Rewards start with the next block.
                </p>
              </div>
            </div>
            <dl className="flex flex-col gap-3">
              <Row label="Staked">
                <Beat value={staked} />
              </Row>
              <Row label="Est. APY">{formatPercent(network.apy)}</Row>
              <Row label="Est. yearly rewards">
                <Beat value={staked * network.apy} />
              </Row>
            </dl>
            <a
              href="#"
              className="t-label-sm flex min-h-11 items-center gap-2 self-start text-primary underline underline-offset-4"
            >
              View on explorer <ExternalIcon size={14} />
            </a>
            <Button variant="secondary" onClick={done}>
              Done
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key={`${tab}-${cooling > 0}`}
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
                label="Stake or unstake"
              />

              {tab === "Stake" && (
                <>
                  <AmountField
                    label="Amount"
                    token="BEAT"
                    balance={balance}
                    balanceLabel={
                      connected ? "Balance" : "Connect to see balance"
                    }
                    hideBalance={!connected}
                    usdValue={value * USD_PRICE.BEAT}
                    value={amount}
                    onChange={setAmount}
                    disabled={busy}
                    error={stakeError}
                  />
                  <dl className="flex flex-col gap-3">
                    <Row label="Staked">
                      <Beat value={staked} decimals={staked > 0 ? 2 : 0} />
                    </Row>
                    <Row label="Est. APY" info>
                      {formatPercent(network.apy)}
                    </Row>
                    <Row label="Est. yearly rewards" info>
                      <Beat value={value * network.apy} />
                    </Row>
                    <Row label="Cooldown" info>
                      {COOLDOWN_DAYS}{" "}
                      <span className="text-secondary">days</span>
                    </Row>
                    <Row label="Network fee" info>
                      ≈ {formatUsd(NETWORK_FEE_USD)}
                    </Row>
                  </dl>
                </>
              )}

              {tab === "Unstake" && cooling <= 0 && (
                <>
                  <AmountField
                    label="Amount"
                    token="BEAT"
                    balance={staked}
                    balanceLabel="Staked"
                    usdValue={unstakeValue * USD_PRICE.BEAT}
                    value={unstakeAmount}
                    onChange={setUnstakeAmount}
                    disabled={busy || staked <= 0}
                    error={unstakeError}
                  />
                  <dl className="flex flex-col gap-3">
                    <Row label="Still staked">
                      <Beat
                        value={Math.max(staked - unstakeValue, 0)}
                        decimals={staked > 0 ? 2 : 0}
                      />
                    </Row>
                    <Row label="Cooldown" info>
                      {COOLDOWN_DAYS}{" "}
                      <span className="text-secondary">days</span>
                    </Row>
                    <Row label="Withdrawable on" info>
                      {staked > 0 ? UNLOCK : "After the cooldown"}
                    </Row>
                    <Row label="Rewards in cooldown">None</Row>
                  </dl>
                </>
              )}

              {tab === "Unstake" && cooling > 0 && (
                <>
                  <div className="flex flex-col gap-3">
                    <p className="t-label-display text-secondary">Cooldown</p>
                    <p className="t-data-xl text-primary">
                      {COOLDOWN_DAYS}{" "}
                      <span className="t-data-lg text-secondary">
                        days left
                      </span>
                    </p>
                    <div
                      role="img"
                      aria-label={`Day 1 of ${COOLDOWN_DAYS}`}
                      className="flex gap-1"
                    >
                      {Array.from({ length: COOLDOWN_DAYS }, (_, day) => (
                        <span
                          key={day}
                          className={`h-2 flex-1 rounded-[1px] ${day === 0 ? "bg-accent" : "bg-raised"}`}
                        />
                      ))}
                    </div>
                    <p className="t-label-sm flex justify-between text-secondary">
                      <span>Day 1 of {COOLDOWN_DAYS}</span>
                      <span>Ends {UNLOCK}</span>
                    </p>
                  </div>
                  <dl className="flex flex-col gap-3">
                    <Row label="Unstaking">
                      <Beat value={cooling} />
                    </Row>
                    <Row label="Still staked">
                      <Beat value={staked} />
                    </Row>
                    <Row label="Started">{TODAY}</Row>
                    <Row label="Withdrawable on">{UNLOCK}</Row>
                    <Row label="Rewards in cooldown">None</Row>
                  </dl>
                </>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-line p-4">
              {tab === "Stake" && (
                <>
                  <Alert title={`Unstaking takes ${COOLDOWN_DAYS} days`}>
                    During the cooldown your BEAT earns no rewards and cannot be
                    moved.
                  </Alert>
                  {connected ? (
                    <Button
                      disabled={stakeCta.disabled}
                      onClick={stake}
                      aria-busy={busy}
                    >
                      {stakeCta.label}
                      {busy && <PulseDots />}
                    </Button>
                  ) : (
                    <Button onClick={openConnect}>Connect wallet</Button>
                  )}
                </>
              )}
              {tab === "Unstake" && cooling <= 0 && (
                <>
                  <Alert
                    tone={staked > 0 ? "warning" : "info"}
                    title={
                      staked > 0
                        ? "No rewards during cooldown"
                        : "Nothing staked yet"
                    }
                  >
                    {staked > 0
                      ? `Your BEAT stops earning today and cannot be moved until ${UNLOCK}.`
                      : "Stake BEAT first. You can start a cooldown on any part of it later."}
                  </Alert>
                  <Button
                    disabled={unstakeCta.disabled}
                    onClick={startCooldown}
                    aria-busy={busy}
                  >
                    {unstakeCta.label}
                    {busy && <PulseDots />}
                  </Button>
                </>
              )}
              {tab === "Unstake" && cooling > 0 && (
                <>
                  <Alert title="No rewards during cooldown">
                    You can cancel and keep staking. A new unstake starts the{" "}
                    {COOLDOWN_DAYS} days again.
                  </Alert>
                  <Button disabled>Withdraw on 15 Dec</Button>
                  <Button variant="secondary" onClick={cancelCooldown}>
                    Cancel unstake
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
