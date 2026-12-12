"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { NETWORKS, type Network, type NetworkId } from "@/lib/staking";

type Value = { network: Network; setNetwork: (id: NetworkId) => void };

const StakeContext = createContext<Value | null>(null);

/** Shares the selected network between the networks list and the stake panel. */
export function StakeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<NetworkId>("eth");
  const value = useMemo(() => ({ network: NETWORKS.find((n) => n.id === id) ?? NETWORKS[0], setNetwork: setId }), [id]);
  return <StakeContext value={value}>{children}</StakeContext>;
}

export function useStake() {
  const value = use(StakeContext);
  if (!value) throw new Error("useStake needs a StakeProvider above it");
  return value;
}
