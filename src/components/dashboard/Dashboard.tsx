"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActionDock } from "@/components/shell/ActionDock";
import { PulseLine } from "@/components/landing/PulseLine";
import { Button } from "@/components/ui/Button";
import { WarningIcon } from "@/components/ui/icons";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { WalletAvatar } from "@/components/ui/WalletAvatar";
import { useWallet } from "@/components/wallet/WalletContext";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import {
  DEMO_ACTIVITY,
  TIER_APY,
  applyClaim,
  claimPlan,
  emptyPortfolio,
  initialPortfolio,
  lpApr,
  lpPool,
  summarize,
  type Activity,
  type ClaimId,
  type PortfolioState,
} from "@/lib/portfolio";
import { NETWORKS } from "@/lib/staking";
import { shortAddress } from "@/lib/wallet";
import { ActivityList } from "./ActivityList";
import { Allocation } from "./Allocation";
import { Flatline } from "./Flatline";
import { NetWorthChart } from "./NetWorthChart";
import { Positions } from "./Positions";
import { RewardsPanel } from "./RewardsPanel";

type Load = "loading" | "ready" | "error";

const LOAD_MS = 900;
const REFRESH_MS = 800;
const MAX_STAKE_APY = Math.max(...NETWORKS.map((n) => n.apy));

/** Shared page frame: content column, and the 408px action column on desktop. */
function Frame({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className={`grid min-w-0 flex-1 grid-cols-1 ${aside ? "lg:grid-cols-[minmax(0,1fr)_408px]" : ""}`}>
      <main className="flex min-w-0 flex-col gap-8 px-4 pb-40 pt-4 md:gap-12 md:px-8 md:pt-8 lg:col-start-1 lg:row-start-1 lg:pb-24 lg:pt-12">
        <div className="flex w-full max-w-[880px] flex-col gap-8 md:gap-12">{children}</div>
      </main>
      {aside && <aside className="border-line lg:col-start-2 lg:row-start-1 lg:border-l lg:px-6 lg:py-12">{aside}</aside>}
    </div>
  );
}

function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="t-display-lg text-primary">{title}</h1>
      <div className="t-body-md text-secondary">{children}</div>
    </div>
  );
}

const PRODUCTS = [
  { href: "/staking/beat", icon: <TokenIcon symbol="BEAT" size={32} />, name: "Stake BEAT", rate: `Up to ${formatPercent(MAX_STAKE_APY)} est. APY` },
  { href: "/vaults/tier", icon: <TokenIcon symbol="TIER" size={32} />, name: "Deposit USDC in TIER", rate: `${formatPercent(TIER_APY)} est. APY` },
  { href: "/pools/beat-usdc", icon: <TokenIcon symbol="USDC" size={32} />, name: "Provide BEAT/USDC", rate: `${formatPercent(lpApr(lpPool()))} APR` },
  { href: "/trade/swap", icon: <TokenIcon symbol="USDT" size={32} />, name: "Swap tokens", rate: "0.30% pool fee" },
];

function ProductLinks({ title }: { title: string }) {
  return (
    <section aria-labelledby="start-title" className="flex flex-col gap-4">
      <h2 id="start-title" className="t-label-md text-primary">
        {title}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {PRODUCTS.map((product) => (
          <li key={product.href}>
            <Link href={product.href} className="flex items-center gap-4 rounded-lg bg-surface p-4 transition-colors hover:bg-raised">
              {product.icon}
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="t-body-md text-primary">{product.name}</span>
                <span className="t-data-sm text-secondary">{product.rate}</span>
              </span>
              <span aria-hidden="true" className="t-label-md text-secondary">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Disconnected() {
  const { openConnect } = useWallet();
  return (
    <Frame>
      <Heading title="Portfolio">
        <p>Connect a wallet to see your net worth, every position and what you can claim, in one place.</p>
      </Heading>
      <Flatline label="Net worth">
        <p className="t-body-sm text-secondary">No pulse yet. The line starts when a wallet connects.</p>
      </Flatline>
      <div className="max-w-xs">
        <Button onClick={openConnect}>Connect wallet</Button>
      </div>
      <ProductLinks title="Or look around first" />
    </Frame>
  );
}

function Loading() {
  return (
    <Frame aside={<div className="hidden h-[420px] rounded-lg bg-surface lg:block" />}>
      <div role="status" className="flex flex-col gap-8 md:gap-12">
        <span className="sr-only">Reading balances</span>
        <div className="flex flex-col gap-3" aria-hidden="true">
          <div className="h-10 w-56 rounded-sm bg-surface" />
          <div className="h-5 w-72 max-w-full rounded-sm bg-surface" />
        </div>
        <div className="flex h-[330px] flex-col justify-between rounded-lg bg-surface p-6" aria-hidden="true">
          <div className="flex flex-col gap-3">
            <span className="t-label-sm text-secondary">Reading balances</span>
            <div className="h-10 w-48 rounded-sm bg-raised" />
          </div>
          <div className="overflow-hidden">
            <PulseLine columns={90} />
          </div>
        </div>
        <div className="h-[140px] rounded-lg bg-surface" aria-hidden="true" />
      </div>
    </Frame>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Frame>
      <Heading title="Portfolio">
        <p>Your wallet is connected.</p>
      </Heading>
      <div role="alert" className="flex max-w-lg flex-col gap-6 rounded-lg bg-surface p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-raised text-warning">
            <WarningIcon />
          </span>
          <div className="flex flex-col gap-2">
            <p className="t-display-sm text-primary">Balances did not load</p>
            <p className="t-body-md text-secondary">The data service did not answer in time. Your funds are not affected, only this view.</p>
          </div>
        </div>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    </Frame>
  );
}

/** The visitor sees the disconnected view. Every new connection mounts a fresh read of the wallet. */
export function Dashboard() {
  const { connected } = useWallet();
  return connected ? <Connected /> : <Disconnected />;
}

function Connected() {
  const { address } = useWallet();
  const [load, setLoad] = useState<Load>("loading");
  const [mode, setMode] = useState<"demo" | "empty" | "error">("demo");
  const [state, setState] = useState<PortfolioState>(initialPortfolio);
  const [activity, setActivity] = useState<Activity[]>(DEMO_ACTIVITY);
  const [pulse, setPulse] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const failedOnce = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  // `?portfolio=empty` shows a wallet with nothing in it, `?portfolio=error` a failed first load.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("portfolio");
    if (param === "empty" || param === "error") {
      // Reading the URL after mount keeps the server markup and the first client render identical.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode(param);
      if (param === "empty") {
        setState(emptyPortfolio());
        setActivity([]);
      }
    }
  }, []);

  const read = useCallback(() => {
    window.clearTimeout(timer.current);
    setLoad("loading");
    timer.current = window.setTimeout(() => {
      if (mode === "error" && !failedOnce.current) {
        failedOnce.current = true;
        setLoad("error");
        return;
      }
      setLoad("ready");
    }, LOAD_MS);
  }, [mode]);

  // First read on mount. The loading state is already set, so only the timer starts here.
  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    timer.current = window.setTimeout(() => {
      if (modeRef.current === "error" && !failedOnce.current) {
        failedOnce.current = true;
        setLoad("error");
        return;
      }
      setLoad("ready");
    }, LOAD_MS);
    return () => window.clearTimeout(timer.current);
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    timer.current = window.setTimeout(() => {
      setRefreshing(false);
      setPulse((p) => p + 1);
    }, REFRESH_MS);
  }, []);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const onClaimed = useCallback((id: ClaimId) => {
    const current = stateRef.current;
    const item = claimPlan(current).items.find((i) => i.id === id);
    if (!item) return;
    const next = applyClaim(current, id);
    stateRef.current = next;
    setState(next);
    setActivity((list) => [
      { id: `claim-${id}-${list.length}`, date: "1 Dec", kind: "Claim", detail: item.label, amount: `+${formatNumber(item.amount)} ${item.token}`, tone: "positive" },
      ...list,
    ]);
  }, []);

  const onFinished = useCallback(() => setPulse((p) => p + 1), []);

  const summary = useMemo(() => summarize(state), [state]);
  const plan = claimPlan(state);

  if (load === "loading") return <Loading />;
  if (load === "error") return <LoadError onRetry={read} />;

  const isEmpty = summary.total <= 0;
  const heading = (
    <Heading title="Portfolio">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="flex items-center gap-2">
          <WalletAvatar address={address} size={16} />
          <span className="t-data-sm text-primary">{shortAddress(address)}</span>
        </span>
        <span>Demo wallet. All figures are simulated.</span>
      </p>
    </Heading>
  );

  if (isEmpty) {
    return (
      <Frame aside={<RewardsPanel state={state} onClaimed={onClaimed} onFinished={onFinished} />}>
        {heading}
        <Flatline label="Net worth">
          <p className="t-body-sm text-secondary">This wallet holds nothing on Beat yet. The line starts with your first deposit.</p>
        </Flatline>
        <ProductLinks title="Start here" />
        <ActivityList items={activity} />
      </Frame>
    );
  }

  return (
    <Frame
      aside={
        <div className="lg:sticky lg:top-12">
          <ActionDock
            action="Claim rewards"
            note={plan.items.length > 0 ? `${formatUsd(plan.usd)} claimable · ${plan.items.length} signatures` : "Nothing to claim right now."}
            label="Claim rewards"
          >
            <RewardsPanel state={state} onClaimed={onClaimed} onFinished={onFinished} />
          </ActionDock>
        </div>
      }
    >
      {heading}
      <NetWorthChart total={summary.total} pulse={pulse} refreshing={refreshing} onRefresh={refresh} />
      <div aria-live="polite" className="sr-only">
        {pulse > 0 ? `Balances read. Net worth ${formatUsd(summary.total)}.` : ""}
      </div>
      <Allocation buckets={summary.buckets} total={summary.total} yearlyUsd={summary.yearlyUsd} />
      <Positions state={state} summary={summary} />
      <ActivityList items={activity} />
    </Frame>
  );
}
