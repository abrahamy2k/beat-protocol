"use client";

import { NetworkBadge } from "@/components/ui/NetworkBadge";
import { ExternalIcon } from "@/components/ui/icons";
import { formatNumber, splitDecimals } from "@/lib/format";
import { NETWORKS } from "@/lib/staking";
import { useStake } from "./StakeContext";

/** One row per network. Picking a row sets the network in the stake panel. */
export function NetworksList() {
  const { network, setNetwork } = useStake();

  return (
    <div className="flex flex-col gap-4">
      <div aria-hidden="true" className="t-label-sm hidden grid-cols-[1fr_120px_180px_72px] items-center border-b border-line px-4 pb-3 text-secondary md:grid">
        <span>Network</span>
        <span className="text-right">Est. APY</span>
        <span className="text-right">Total staked</span>
        <span className="text-right">Explorer</span>
      </div>

      <div role="radiogroup" aria-label="Network" className="-mt-4 flex flex-col">
        {NETWORKS.map((item) => {
          const selected = item.id === network.id;
          const [int, dec] = splitDecimals(item.apy * 100);
          return (
            <div key={item.id} className="relative flex items-center border-b border-line">
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setNetwork(item.id)}
                className={`grid min-h-16 flex-1 grid-cols-[1fr_auto] items-center gap-x-4 px-0 py-3 text-left transition-colors md:grid-cols-[1fr_120px_180px] md:px-4 ${
                  selected ? "bg-surface" : "hover:bg-surface"
                }`}
                style={{ outlineOffset: -2 }}
              >
                <span className="flex items-center gap-3 pl-3 md:pl-0">
                  <NetworkBadge id={item.id} />
                  <span className="flex flex-col gap-0.5">
                    <span className="t-body-md text-primary">{item.name}</span>
                    <span className="t-label-sm text-secondary md:hidden">{formatNumber(item.staked, 0)} BEAT staked</span>
                  </span>
                </span>
                <span className="flex flex-col items-end gap-0.5 pr-3 md:pr-0">
                  <span className="t-data-md text-primary">
                    {int}
                    <span className="text-secondary">{dec}%</span>
                  </span>
                  <span className="t-label-sm text-secondary md:hidden">Est. APY</span>
                </span>
                <span className="t-data-md hidden text-right text-primary md:block">
                  {formatNumber(item.staked, 0)} <span className="text-secondary">BEAT</span>
                </span>
              </button>
              {selected && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
              <a href="#networks" aria-label={`${item.name} on the block explorer`} className="tap-target hidden w-[72px] justify-end pr-4 text-secondary transition-colors hover:text-primary md:flex">
                <ExternalIcon size={18} />
              </a>
            </div>
          );
        })}
      </div>

      <p className="t-body-sm text-secondary">Rates are estimates and vary by network. Pick a network here or in the Stake panel.</p>
    </div>
  );
}
