"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { WALLET_ADDRESS } from "@/lib/wallet";

type Status = "connected" | "disconnected";

type Value = {
  status: Status;
  connected: boolean;
  address: string;
  /** True while the connect dialog is open. */
  connectOpen: boolean;
  openConnect: () => void;
  closeConnect: () => void;
  connect: () => void;
  disconnect: () => void;
};

const WalletContext = createContext<Value | null>(null);

/**
 * Demo wallet state for the app. It starts connected so every flow can be tried at once.
 * `?wallet=off` starts disconnected and `?connect=1` also opens the dialog.
 */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("connected");
  const [connectOpen, setConnectOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("wallet") === "off" || params.get("connect") === "1") {
      // Reading the URL after mount keeps the server markup and the first client render identical.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("disconnected");
      if (params.get("connect") === "1") setConnectOpen(true);
    }
  }, []);

  const openConnect = useCallback(() => setConnectOpen(true), []);
  const closeConnect = useCallback(() => setConnectOpen(false), []);
  const connect = useCallback(() => {
    setStatus("connected");
    setConnectOpen(false);
  }, []);
  const disconnect = useCallback(() => setStatus("disconnected"), []);

  const value = useMemo(
    () => ({ status, connected: status === "connected", address: WALLET_ADDRESS, connectOpen, openConnect, closeConnect, connect, disconnect }),
    [status, connectOpen, openConnect, closeConnect, connect, disconnect],
  );

  return <WalletContext value={value}>{children}</WalletContext>;
}

export function useWallet() {
  const value = use(WalletContext);
  if (!value) throw new Error("useWallet needs a WalletProvider above it");
  return value;
}
