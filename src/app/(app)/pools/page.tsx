import type { Metadata } from "next";
import { PoolsIndex } from "@/components/pools/list/PoolsIndex";
import { ProtocolStats } from "@/components/pools/list/ProtocolStats";
import { TopBar } from "@/components/shell/TopBar";
import { CheckerStrip } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Liquidity Pools",
  description: "Add liquidity to a Beat Protocol pool and earn a share of every swap, plus BEAT on incentivised pools.",
};

export default function PoolsPage() {
  return (
    <>
      <TopBar parent="Liquidity Pools" current="All pools" />
      <main className="flex min-w-0 flex-1 flex-col gap-10 px-4 pb-24 pt-4 md:gap-12 md:px-8 md:pt-8 lg:pt-12">
        <div className="flex max-w-[1200px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="t-display-lg text-primary">Liquidity Pools</h1>
            <p className="t-body-md max-w-[560px] text-secondary">
              Add tokens to a pool and earn a share of the 0.30% fee on every swap. Incentivised pools pay BEAT on top.
            </p>
          </div>
          <CheckerStrip />
          <ProtocolStats />
        </div>
        <div className="flex max-w-[1200px] flex-col gap-10 md:gap-12">
          <PoolsIndex />
        </div>
      </main>
    </>
  );
}
