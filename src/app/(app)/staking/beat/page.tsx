import type { Metadata } from "next";
import { ActionDock } from "@/components/shell/ActionDock";
import { Subnav } from "@/components/shell/Subnav";
import { TopBar } from "@/components/shell/TopBar";
import { NetworksList } from "@/components/staking/NetworksList";
import { StakeProvider } from "@/components/staking/StakeContext";
import { StakePanel } from "@/components/staking/StakePanel";
import { InfoIcon } from "@/components/ui/icons";
import { CheckerStrip, DefinitionRows, Section } from "@/components/ui/Section";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { Faq } from "@/components/ui/Faq";

export const metadata: Metadata = {
  title: "BEAT Staking",
};

const SECTIONS = [
  { id: "networks", label: "Networks" },
  { id: "asset-info", label: "Asset info" },
  { id: "about", label: "About BEAT" },
  { id: "objective", label: "Investment objective" },
  { id: "how-it-works", label: "How staking works" },
  { id: "faq", label: "FAQ" },
  { id: "risks", label: "Risks" },
];

const SUMMARY = [
  { label: "Est. APY, ETH", value: "12.50", dim: "%" },
  { label: "Cooldown", value: "14", dim: " days" },
  { label: "Total staked", value: "170.60M", dim: " BEAT" },
  { label: "Networks", value: "4", dim: " live" },
];

const STATS = [
  { label: "Market cap", value: "$869", dim: ".91M", note: "$869,905,648.50" },
  { label: "24h volume", value: "$58", dim: ".32M", delta: "−1.75%", tone: "negative", note: "$58,320,000" },
  { label: "All time high", value: "$2", dim: ".31", delta: "−36.36%", tone: "negative", note: "14 Mar 2026" },
  { label: "All time low", value: "$0", dim: ".15", delta: "+880.00%", tone: "positive", note: "9 Nov 2024" },
  { label: "Circulating supply", value: "591.77M", dim: " BEAT", note: "59.18% of max supply" },
  { label: "Total staked", value: "170.60M", dim: " BEAT", note: "28.8% of circulating" },
];

const STEPS = [
  { title: "Stake", body: "Pick a network, enter an amount, confirm." },
  { title: "Earn", body: "Rewards accrue every block. Claim any time." },
  { title: "Unstake", body: "Start a 14 day cooldown. Tokens earn nothing, then become withdrawable." },
];

const FACTS = ["Rewards: BEAT, Est. APY 12.50% to 13.50% by network", "Minimum stake: 1 BEAT", "Exit: 14 day cooldown, no rewards"];

const FAQ = [
  { question: "Is the APY fixed?", answer: "No. It moves with total staked and the reward rate." },
  { question: "When do I get my BEAT back?", answer: "14 days after you start a cooldown. You withdraw it yourself once the cooldown ends." },
  { question: "Which network should I use?", answer: "The one where you already hold BEAT. Rates differ by network and moving tokens between networks has its own cost." },
  { question: "Who holds my tokens?", answer: "The staking contract. Only your wallet can unstake or withdraw them." },
];

const RISKS = [
  ["Smart contract", "A bug or exploit can cause total loss."],
  ["Market", "BEAT can fall faster than rewards accrue."],
  ["Liquidity and cooldown", "No selling for 14 days after unstaking."],
  ["Reward variability", "Est. APY can drop."],
  ["Network", "Congestion or outages can delay transactions."],
];

export default function StakingPage() {
  return (
    <StakeProvider>
      <TopBar parent="Staking" current="BEAT" />
      <div className="flex flex-1">
        <Subnav items={SECTIONS} />

        <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_408px]">
          <main className="flex min-w-0 flex-col gap-8 px-4 pb-40 pt-4 md:gap-12 md:px-8 md:pt-8 lg:col-start-1 lg:row-start-1 lg:pb-24 lg:pt-12">
            <div className="flex max-w-[718px] flex-col gap-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <TokenIcon symbol="BEAT" size={64} />
                <div className="flex flex-col gap-2">
                  <h1 className="t-display-lg text-primary">BEAT Staking</h1>
                  <p className="t-body-md text-secondary">Stake BEAT on four networks and earn variable rewards in BEAT.</p>
                </div>
              </div>
              <CheckerStrip />
            </div>

            <div className="flex max-w-[718px] flex-col gap-12">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-lg bg-surface p-4 md:hidden">
                {SUMMARY.map((item) => (
                  <div key={item.label} className="flex flex-col gap-2">
                    <dt className="t-label-sm text-secondary">{item.label}</dt>
                    <dd className="t-data-lg text-primary">
                      {item.value}
                      <span className="text-secondary">{item.dim}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <section id="networks" aria-label="Networks" className="scroll-mt-24">
                <NetworksList />
              </section>

              <Section id="asset-info" index="01" title="Asset info">
                <dl className="grid grid-cols-2 overflow-hidden rounded-lg bg-surface sm:grid-cols-3">
                  {STATS.map((stat) => (
                    <div key={stat.label} className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
                      <dt className="t-label-sm flex items-center gap-1.5 text-secondary">
                        {stat.label}
                        <InfoIcon size={14} />
                      </dt>
                      <dd className="flex flex-col gap-2">
                        <span className="t-data-lg flex flex-wrap items-baseline gap-x-2 text-primary">
                          <span>
                            {stat.value}
                            <span className="text-secondary">{stat.dim}</span>
                          </span>
                          {stat.delta && <span className={`t-data-sm ${stat.tone === "positive" ? "text-positive" : "text-negative"}`}>{stat.delta}</span>}
                        </span>
                        <span className="t-data-sm text-secondary">{stat.note}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </Section>

              <Section id="about" index="02" title="About BEAT">
                <div className="t-body-md flex max-w-xl flex-col gap-4 text-primary">
                  <p>BEAT is the governance and staking token of Beat Protocol. Holders vote on protocol parameters and stake to earn rewards.</p>
                  <p>Max supply is 1,000,000,000 BEAT. 591,772,550 circulate and 28.8% of them are staked across four networks.</p>
                </div>
              </Section>

              <Section id="objective" index="03" title="Investment objective">
                <p className="t-body-md max-w-xl text-primary">
                  For holders who plan to keep BEAT and want more of it. Rewards are paid in BEAT, so the dollar result follows its price.
                </p>
                <ul className="flex flex-col gap-2">
                  {FACTS.map((fact) => (
                    <li key={fact} className="t-body-md flex items-center gap-3 text-primary">
                      <span aria-hidden="true" className="size-2 shrink-0 bg-accent" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </Section>

              <Section id="how-it-works" index="04" title="How staking works">
                <ol className="grid gap-6 sm:grid-cols-3">
                  {STEPS.map((step, index) => (
                    <li key={step.title} className="flex flex-col gap-3 border-t-2 border-line-strong pt-4">
                      <span className="t-data-lg text-primary">0{index + 1}</span>
                      <h3 className="t-display-sm text-primary">{step.title}</h3>
                      <p className="t-body-sm text-secondary">{step.body}</p>
                    </li>
                  ))}
                </ol>
              </Section>

              <Section id="faq" index="05" title="FAQ">
                <Faq items={FAQ} />
              </Section>

              <Section id="risks" index="06" title="Risks">
                <DefinitionRows rows={RISKS} />
              </Section>
            </div>
          </main>

          <aside className="border-line lg:col-start-2 lg:row-start-1 lg:border-l lg:px-6 lg:py-12">
            <div className="lg:sticky lg:top-12">
              <ActionDock action="Stake BEAT" note="Unstaking takes 14 days. No rewards in cooldown." label="Stake BEAT">
                <StakePanel />
              </ActionDock>
            </div>
          </aside>
        </div>
      </div>
    </StakeProvider>
  );
}
