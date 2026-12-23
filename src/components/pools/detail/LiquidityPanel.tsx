"use client";

import { useState } from "react";
import { NetworkBadge } from "@/components/ui/NetworkBadge";
import { Segmented } from "@/components/ui/Segmented";
import { useWallet } from "@/components/wallet/WalletContext";
import { poolLabel } from "@/lib/pools";
import { AddLiquidity } from "./AddLiquidity";
import { PANEL_ID, focusPanel } from "./focus";
import { usePool, type PanelTab } from "./PoolContext";
import { RemoveLiquidity } from "./RemoveLiquidity";

const TABS: readonly PanelTab[] = ["Add", "Remove"];

/**
 * Add and remove liquidity, in the same panel language as staking and the vault.
 * Both flows stay mounted, so a transaction in flight keeps its state when the tab changes.
 */
export function LiquidityPanel() {
  const { pool, tab, setTab, network } = usePool();
  const { connected } = useWallet();
  const [busy, setBusy] = useState<Record<PanelTab, boolean>>({ Add: false, Remove: false });
  const wrong = connected && network !== "eth";

  return (
    <section id={PANEL_ID} tabIndex={-1} aria-label={`${tab} liquidity, ${poolLabel(pool)}`} className="overflow-hidden rounded-lg bg-surface outline-offset-4">
      <header className="flex h-[52px] items-center justify-between gap-4 border-b border-line px-4">
        <h2 className="t-label-display whitespace-nowrap text-secondary">{tab === "Add" ? "Add liquidity" : "Remove liquidity"}</h2>
        <span className={`t-label-sm flex items-center gap-2 ${wrong ? "text-warning" : "text-primary"}`}>
          <NetworkBadge id={wrong ? "polygon" : "eth"} size={18} />
          {wrong ? "Polygon" : "ETH Mainnet"}
        </span>
      </header>

      <div className="px-4 pt-4">
        <Segmented
          options={TABS}
          value={tab}
          onChange={(next) => {
            if (busy.Add || busy.Remove) return;
            setTab(next);
          }}
          label="Add or remove liquidity"
        />
      </div>

      <div hidden={tab !== "Add"}>
        <AddLiquidity onBusyChange={(value) => setBusy((b) => ({ ...b, Add: value }))} />
      </div>
      <div hidden={tab !== "Remove"}>
        <RemoveLiquidity
          onBusyChange={(value) => setBusy((b) => ({ ...b, Remove: value }))}
          onAdd={() => {
            setTab("Add");
            focusPanel();
          }}
        />
      </div>
    </section>
  );
}
