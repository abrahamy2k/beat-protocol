import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoControls } from "@/components/pools/detail/DemoControls";
import { LiquidityPanel } from "@/components/pools/detail/LiquidityPanel";
import { PoolChart } from "@/components/pools/detail/PoolChart";
import { PoolComposition } from "@/components/pools/detail/PoolComposition";
import { PoolProvider } from "@/components/pools/detail/PoolContext";
import { PoolHeader } from "@/components/pools/detail/PoolHeader";
import { PositionCard } from "@/components/pools/detail/PositionCard";
import { ActionDock } from "@/components/shell/ActionDock";
import { Subnav } from "@/components/shell/Subnav";
import { TopBar } from "@/components/shell/TopBar";
import { DefinitionRows, Section } from "@/components/ui/Section";
import { formatPercent } from "@/lib/format";
import { POOLS, getPool, poolLabel } from "@/lib/pools";

// Every pool page is prerendered from POOLS, so the route waits for its params instead of
// streaming a placeholder. Unknown ids render the 404 page.
export const instant = false;

export function generateStaticParams() {
  return POOLS.map((pool) => ({ id: pool.id }));
}

export async function generateMetadata({ params }: PageProps<"/pools/[id]">): Promise<Metadata> {
  const pool = getPool((await params).id);
  return { title: pool ? `${poolLabel(pool)} pool` : "Pool not found" };
}

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "composition", label: "Composition" },
  { id: "position", label: "Your position" },
  { id: "how-it-works", label: "How it works" },
  { id: "risks", label: "Risks" },
];

export default async function PoolPage({ params }: PageProps<"/pools/[id]">) {
  const pool = getPool((await params).id);
  if (!pool) notFound();

  const label = poolLabel(pool);
  const steps = [
    { title: "Supply both tokens", body: `Add ${pool.base} and ${pool.quote} in equal value. You get LP tokens for your share.` },
    { title: "Earn on every swap", body: `${formatPercent(pool.fee)} of each swap goes to the pool, split by share.${pool.incentiveApr > 0 ? " BEAT incentives accrue on top." : ""}` },
    { title: "Withdraw any time", body: "Burn LP tokens to take your share of both reserves and your fees." },
  ];
  const risks = [
    ["Impermanent loss", `When the ${pool.base} price moves, the pool rebalances. You can end with less value than holding both tokens.`],
    ["Smart contract", "A bug or exploit can cause total loss."],
    ["Market", `${pool.base} can fall faster than fees accrue.`],
    ["Stablecoin depeg", `${pool.quote} can trade below $1.`],
    ["Reward variability", "Swap volume and incentives change, so Est. APR moves both ways."],
  ];

  return (
    <PoolProvider poolId={pool.id}>
      <TopBar parent="Liquidity Pools" parentHref="/pools" current={label} />
      <div className="flex flex-1">
        <Subnav items={SECTIONS} />

        <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_408px]">
          <main className="flex min-w-0 flex-col gap-8 px-4 pb-40 pt-4 md:gap-12 md:px-8 md:pt-8 lg:col-start-1 lg:row-start-1 lg:pb-24 lg:pt-12">
            <div className="flex max-w-[718px] flex-col gap-12">
              <section id="overview" aria-label="Overview" className="flex scroll-mt-24 flex-col gap-6">
                <PoolHeader />
                <PoolChart />
              </section>

              <Section id="composition" index="01" title="Pool composition">
                <PoolComposition />
              </Section>

              <Section id="position" index="02" title="Your position">
                <PositionCard />
              </Section>

              <Section id="how-it-works" index="03" title="How it works">
                <ol className="grid gap-6 sm:grid-cols-3">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex flex-col gap-3 border-t-2 border-line-strong pt-4">
                      <span className="t-data-lg text-primary">0{index + 1}</span>
                      <h3 className="t-display-sm text-primary">{step.title}</h3>
                      <p className="t-body-sm text-secondary">{step.body}</p>
                    </li>
                  ))}
                </ol>
              </Section>

              <Section id="risks" index="04" title="Risks">
                <DefinitionRows rows={risks} />
              </Section>
            </div>
          </main>

          <aside className="border-line lg:col-start-2 lg:row-start-1 lg:border-l lg:px-6 lg:py-12">
            <div className="lg:sticky lg:top-12">
              <ActionDock action="Add liquidity" note="No lockup. Withdraw any time." label={`Add or remove liquidity, ${label}`}>
                <div className="flex flex-col gap-4">
                  <LiquidityPanel />
                  <DemoControls />
                </div>
              </ActionDock>
            </div>
          </aside>
        </div>
      </div>
    </PoolProvider>
  );
}
