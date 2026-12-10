import type { Metadata } from "next";
import { SharePriceChart } from "@/components/charts/SharePriceChart";

export const metadata: Metadata = {
  title: "Chart lab · Beat Protocol",
};

export default function ChartLab() {
  return (
    <main className="mx-auto flex w-full max-w-[814px] flex-1 flex-col gap-12 px-6 py-12 md:px-12 md:py-24">
      <header className="flex flex-col gap-2">
        <p className="t-label-sm text-secondary">Lab / 01</p>
        <h1 className="t-display-lg text-primary">Share price chart</h1>
        <p className="t-body-md max-w-xl text-secondary">
          First pass at the motion for charts. Move across the line to scrub, or use the arrow keys.
          Switching timeframe morphs the curve instead of redrawing it.
        </p>
      </header>

      <SharePriceChart />
    </main>
  );
}
