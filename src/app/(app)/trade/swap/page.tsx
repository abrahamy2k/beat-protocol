import type { Metadata } from "next";
import { CandleChart } from "@/components/charts/CandleChart";
import { SwapPanel } from "@/components/swap/SwapPanel";
import { PairHeader } from "@/components/trade/PairHeader";
import { RecentSwaps } from "@/components/trade/RecentSwaps";

export const metadata: Metadata = {
  title: "Swap BEAT/USDC",
};

export default function SwapPage() {
  return (
    <>
      <PairHeader />
      <div className="flex flex-1 flex-col lg:flex-row">
        <main className="order-2 flex min-w-0 flex-1 flex-col gap-12 px-4 py-8 md:px-6 lg:order-1 lg:py-10">
          <h1 className="sr-only max-md:hidden">Swap BEAT/USDC</h1>
          <CandleChart />
          <RecentSwaps />
        </main>
        <aside className="order-1 border-line px-4 pt-2 md:px-6 md:pt-6 lg:order-2 lg:w-[408px] lg:shrink-0 lg:border-l lg:py-12">
          <div className="lg:sticky lg:top-12">
            <SwapPanel />
          </div>
        </aside>
      </div>
    </>
  );
}
