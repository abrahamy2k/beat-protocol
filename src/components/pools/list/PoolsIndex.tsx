"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PoolsTable, type ListStatus } from "./PoolsTable";
import { YourPositions } from "./YourPositions";
import { INITIAL_POSITIONS, type LpPosition } from "@/lib/pools";
import { useWallet } from "@/components/wallet/WalletContext";

/** How long a retry shows the loading rows before the pools come back. */
const RETRY_MS = 900;

/**
 * Positions and the pools table. Pool data is local demo data, so it renders at once.
 * Review states from the URL: `?state=loading` holds the skeleton, `?state=error` shows the
 * failure and its retry, `?positions=none` shows a connected wallet with no liquidity.
 */
export function PoolsIndex() {
  const [status, setStatus] = useState<ListStatus>("ready");
  const [positions, setPositions] = useState<LpPosition[]>(INITIAL_POSITIONS);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const state = params.get("state");
    // Reading the URL after mount keeps the server markup and the first client render identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (state === "loading" || state === "error") setStatus(state);
    if (params.get("positions") === "none") setPositions([]);
    return () => window.clearTimeout(timer.current);
  }, []);

  const retry = useCallback(() => {
    setStatus("loading");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("ready"), RETRY_MS);
  }, []);

  const { connected } = useWallet();
  // Without a wallet nothing is held, so no row says "Your pool" or "Manage".
  const held = useMemo(() => new Set(connected ? positions.map((p) => p.poolId) : []), [connected, positions]);

  return (
    <>
      <YourPositions positions={positions} loading={status === "loading"} />
      <PoolsTable status={status} heldPools={held} onRetry={retry} />
    </>
  );
}
