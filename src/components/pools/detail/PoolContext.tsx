"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { INITIAL_POSITIONS, applyLiquidity, getPool, type Pool, type PoolId } from "@/lib/pools";
import { INITIAL_ALLOWANCES, demoHash, type Allowances } from "@/lib/pool-tx";
import { INITIAL_BALANCES, type TokenSymbol } from "@/lib/swap";

/** What the demo wallet does with the next transaction. Reviewers pick it to see every state. */
export type Outcome = "confirm" | "reject" | "fail";
export type WalletNetwork = "eth" | "polygon";
export type PanelTab = "Add" | "Remove";
export type TxResult = "confirmed" | "rejected" | "failed";

type Position = { lpTokens: number; unclaimedFees: number; openedAt: string };

type Value = {
  pool: Pool;
  position: Position | null;
  balances: Record<TokenSymbol, number>;
  allowances: Allowances;
  setAllowances: (update: (current: Allowances) => Allowances) => void;
  network: WalletNetwork;
  setNetwork: (network: WalletNetwork) => void;
  outcome: Outcome;
  setOutcome: (outcome: Outcome) => void;
  tab: PanelTab;
  setTab: (tab: PanelTab) => void;
  /**
   * Runs one demo transaction: the wallet prompt, then the block. Calls `onSubmitted` with the
   * hash once the wallet signs. The chosen outcome applies once, then resets to confirm.
   */
  runTx: (seed: string, onSubmitted: (hash: string) => void) => Promise<TxResult>;
  addLiquidity: (base: number, quote: number, lpTokens: number) => void;
  removeLiquidity: (base: number, quote: number, lpTokens: number) => void;
  claimFees: () => number;
};

const PoolContext = createContext<Value | null>(null);

const WALLET_MS = 900;
const BLOCK_MS = 1500;

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

/**
 * Live state for one pool page: the pool reserves, the wallet's position and balances, token
 * approvals and the demo wallet's behaviour. `?network=polygon` starts on the wrong network
 * and `?tx=reject` or `?tx=fail` sets the next wallet response.
 */
export function PoolProvider({ poolId, children }: { poolId: PoolId; children: ReactNode }) {
  const initialPool = getPool(poolId) as Pool;
  const [pool, setPool] = useState(initialPool);
  const [position, setPosition] = useState<Position | null>(() => {
    const found = INITIAL_POSITIONS.find((p) => p.poolId === poolId);
    return found ? { lpTokens: found.lpTokens, unclaimedFees: found.unclaimedFees, openedAt: found.openedAt } : null;
  });
  const [balances, setBalances] = useState(INITIAL_BALANCES);
  const [allowances, setAllowancesState] = useState<Allowances>(INITIAL_ALLOWANCES);
  const [network, setNetwork] = useState<WalletNetwork>("eth");
  const [outcome, setOutcome] = useState<Outcome>("confirm");
  const [tab, setTab] = useState<PanelTab>("Add");
  const outcomeRef = useRef(outcome);
  const counter = useRef(0);

  useEffect(() => {
    outcomeRef.current = outcome;
  }, [outcome]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tx = params.get("tx");
    // Reading the URL after mount keeps the server markup and the first client render identical.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (params.get("network") === "polygon") setNetwork("polygon");
    if (tx === "reject" || tx === "fail") setOutcome(tx);
    if (params.get("tab") === "remove") setTab("Remove");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const setAllowances = useCallback((update: (current: Allowances) => Allowances) => setAllowancesState(update), []);

  const runTx = useCallback(async (seed: string, onSubmitted: (hash: string) => void): Promise<TxResult> => {
    const planned = outcomeRef.current;
    if (planned !== "confirm") {
      outcomeRef.current = "confirm";
      setOutcome("confirm");
    }
    await wait(WALLET_MS);
    if (planned === "reject") return "rejected";
    counter.current += 1;
    onSubmitted(demoHash(`${seed}-${counter.current}`));
    await wait(BLOCK_MS);
    return planned === "fail" ? "failed" : "confirmed";
  }, []);

  const addLiquidity = useCallback(
    (base: number, quote: number, lpTokens: number) => {
      setPool((p) => applyLiquidity(p, base, quote, lpTokens));
      setBalances((b) => ({ ...b, [initialPool.base]: b[initialPool.base] - base, [initialPool.quote]: b[initialPool.quote] - quote }));
      setPosition((p) => (p ? { ...p, lpTokens: p.lpTokens + lpTokens } : { lpTokens, unclaimedFees: 0, openedAt: "2026-12-01" }));
    },
    [initialPool.base, initialPool.quote],
  );

  const removeLiquidity = useCallback(
    (base: number, quote: number, lpTokens: number) => {
      setPool((p) => applyLiquidity(p, -base, -quote, -lpTokens));
      setPosition((p) => {
        if (!p) return p;
        const left = p.lpTokens - lpTokens;
        // Fees are paid out with any removal.
        return left > 1e-9 ? { ...p, lpTokens: left, unclaimedFees: 0 } : null;
      });
      setBalances((b) => ({
        ...b,
        [initialPool.base]: b[initialPool.base] + base,
        [initialPool.quote]: b[initialPool.quote] + quote + (position?.unclaimedFees ?? 0),
      }));
    },
    [initialPool.base, initialPool.quote, position?.unclaimedFees],
  );

  const claimFees = useCallback(() => {
    const fees = position?.unclaimedFees ?? 0;
    setPosition((p) => (p ? { ...p, unclaimedFees: 0 } : p));
    setBalances((b) => ({ ...b, [initialPool.quote]: b[initialPool.quote] + fees }));
    return fees;
  }, [initialPool.quote, position?.unclaimedFees]);

  const value = useMemo(
    () => ({
      pool,
      position,
      balances,
      allowances,
      setAllowances,
      network,
      setNetwork,
      outcome,
      setOutcome,
      tab,
      setTab,
      runTx,
      addLiquidity,
      removeLiquidity,
      claimFees,
    }),
    [pool, position, balances, allowances, setAllowances, network, outcome, tab, runTx, addLiquidity, removeLiquidity, claimFees],
  );

  return <PoolContext value={value}>{children}</PoolContext>;
}

export function usePool() {
  const value = use(PoolContext);
  if (!value) throw new Error("usePool needs a PoolProvider above it");
  return value;
}
