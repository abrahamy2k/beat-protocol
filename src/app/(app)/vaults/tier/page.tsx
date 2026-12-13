import type { Metadata } from "next";
import { SharePriceChart } from "@/components/charts/SharePriceChart";
import { ActionDock } from "@/components/shell/ActionDock";
import { Subnav } from "@/components/shell/Subnav";
import { TopBar } from "@/components/shell/TopBar";
import { ExternalIcon, InfoIcon } from "@/components/ui/icons";
import { CheckerStrip, DefinitionRows, Section } from "@/components/ui/Section";
import { DepositPanel } from "@/components/vault/DepositPanel";
import { Faq } from "@/components/ui/Faq";

export const metadata: Metadata = {
  title: "TIER Vault",
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "essentials", label: "Essentials" },
  { id: "how-it-works", label: "How it works" },
  { id: "about", label: "About TIER" },
  { id: "objective", label: "Investment objective" },
  { id: "faq", label: "FAQ" },
  { id: "risks", label: "Risks" },
  { id: "fees", label: "Fees and contracts" },
];

const STATS = [
  { label: "Est. APY", value: "11", dim: ".30%", note: "9.55% base + 1.75% BEAT" },
  { label: "Maturity", value: "45 to 60", dim: " days", note: "From deposit date" },
  { label: "Share price", value: "$2", dim: ".47", delta: "+4.08%", note: "Past month" },
  { label: "TVL", value: "$148", dim: ".92M", note: "60,291,676 TIER" },
  { label: "All time high", value: "$2", dim: ".75", note: "Now 10.18% below" },
  { label: "All time low", value: "$1", dim: ".10", note: "Now 124.55% above" },
];

const ESSENTIALS = [
  { title: "Structured yield", body: "USDC goes into a defined strategy with a set term.", figure: "9.55%", unit: "est. base" },
  { title: "BEAT rewards", body: "1.75% in BEAT on top of the 9.55% est. base.", figure: "+1.75%", unit: "in BEAT" },
  { title: "TIER shares", body: "Your deposit becomes TIER. Share price moves both ways.", figure: "$2.47", unit: "share price" },
  { title: "Set maturity", body: "Funds unlock after 45 to 60 days.", figure: "45 to 60", unit: "days" },
];

const STEPS = [
  { title: "Deposit USDC", body: "Minimum 10 USDC, on ETH Mainnet. The first deposit needs a one time approval." },
  { title: "Receive TIER", body: "Minted at share price: 5,000 USDC gets 2,024.29 TIER." },
  { title: "Withdraw at maturity", body: "Redeem TIER for USDC at that day's share price." },
];

const FACTS = [
  "Yield: Est. APY 11.30%, 9.55% base plus 1.75% in BEAT",
  "Minimum deposit: 10 USDC",
  "Exit: at maturity, 45 to 60 days after deposit",
];

const FAQ = [
  { question: "What do I receive?", answer: "TIER, held in your wallet." },
  { question: "Can I withdraw early?", answer: "No. Withdrawals open at maturity, 45 to 60 days after you deposit." },
  { question: "Where does 11.30% come from?", answer: "9.55% is the estimated base yield of the strategy. 1.75% is paid in BEAT. Both can change." },
  { question: "Can TIER lose value?", answer: "Yes. Strategy losses lower the share price." },
];

const RISKS = [
  ["Smart contract", "A bug or exploit can cause total loss."],
  ["Market", "Strategy losses lower the share price."],
  ["Lockup", "No withdrawals before maturity."],
  ["Stablecoin depeg", "USDC can trade below $1."],
  ["Reward variability", "Base yield and BEAT rewards can drop."],
];

const FEES = [
  ["Management fee", "0.50% a year on deposits."],
  ["Performance fee", "10% of the base yield, taken at maturity. Est. APY is shown after both fees."],
  ["Deposit and withdraw", "No protocol fee. You pay the network fee."],
  ["Vault contract", "0x71c4…a9d2 on ETH Mainnet. Verified source."],
  ["Audit", "Independent audit completed Nov 2026. No open critical findings."],
];

function TierOrb() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <defs>
        <clipPath id="tier-orb">
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill="var(--lavender-300)" />
      <g clipPath="url(#tier-orb)" stroke="var(--ink-900)" strokeWidth="3">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={12 + i * 5} y1="0" x2={12 + i * 5} y2="64" transform="rotate(18 32 32)" />
        ))}
      </g>
      <circle cx="32" cy="32" r="30" fill="none" stroke="var(--color-text-primary)" strokeWidth="2" />
    </svg>
  );
}

export default function TierVaultPage() {
  return (
    <>
      <TopBar parent="Vaults" current="TIER" />
      <div className="flex flex-1">
        <Subnav items={SECTIONS} />

        <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_408px]">
          <main className="flex min-w-0 flex-col gap-8 px-4 pb-40 pt-4 md:gap-12 md:px-8 md:pt-8 lg:col-start-1 lg:row-start-1 lg:pb-24 lg:pt-12">
            <div className="flex flex-col gap-6">
              <div className="flex max-w-[718px] flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <TierOrb />
                <div className="flex flex-col gap-2">
                  <h1 className="t-display-lg text-primary">TIER Vault</h1>
                  <p className="t-body-md text-secondary">
                    Deposit USDC, receive TIER shares. Est. APY 11.30%, variable. Matures in 45 to 60 days.
                  </p>
                </div>
              </div>
              <div className="max-w-[718px]">
                <CheckerStrip />
              </div>
            </div>

            <div className="flex max-w-[718px] flex-col gap-12">
              <section id="overview" aria-label="Overview" className="flex scroll-mt-24 flex-col gap-6">
                <SharePriceChart />

                <dl className="grid grid-cols-2 overflow-hidden rounded-lg bg-surface sm:grid-cols-3">
                  {STATS.map((stat) => (
                    <div key={stat.label} className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
                      <dt className="t-label-sm flex items-center gap-1.5 text-secondary">
                        {stat.label}
                        <InfoIcon size={14} />
                      </dt>
                      <dd className="flex flex-col gap-2">
                        <span className="t-data-lg flex items-baseline gap-2 text-primary">
                          <span>
                            {stat.value}
                            <span className="text-secondary">{stat.dim}</span>
                          </span>
                          {stat.delta && <span className="t-data-sm text-positive">{stat.delta}</span>}
                        </span>
                        <span className="t-data-sm text-secondary">{stat.note}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <Section id="essentials" index="01" title="Essentials">
                <ul className="grid gap-6 sm:grid-cols-2">
                  {ESSENTIALS.map((card, index) => (
                    <li
                      key={card.title}
                      className={`flex min-h-[240px] flex-col gap-3 rounded-lg p-6 ${index === 0 ? "bg-accent text-on-accent" : "bg-surface text-primary"}`}
                    >
                      <span className="t-label-sm opacity-70">0{index + 1}</span>
                      <h3 className="t-display-sm">{card.title}</h3>
                      <p className={`t-body-sm ${index === 0 ? "" : "text-secondary"}`}>{card.body}</p>
                      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                        <p className="flex items-baseline gap-2">
                          <span className="t-data-xl">{card.figure}</span>
                          <span className={`t-label-sm ${index === 0 ? "opacity-70" : "text-secondary"}`}>{card.unit}</span>
                        </p>
                        {/* The brand's pixel motif. Its centre beats like the live point on the chart. */}
                        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${index === 0 ? "text-on-accent" : "text-accent"}`}>
                          <path d="M0 0h8v8H0zM16 0h8v8h-8zM0 16h8v8H0zM16 16h8v8h-8z" fill="currentColor" />
                          <rect x="8" y="8" width="8" height="8" fill="currentColor" className="motif-beat" style={{ animationDelay: `${index * 0.6}s` }} />
                        </svg>
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section id="how-it-works" index="02" title="How it works">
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

              <Section id="about" index="03" title="About TIER">
                <div className="t-body-md flex max-w-xl flex-col gap-4 text-primary">
                  <p>TIER is the share token of the TIER Vault. Each TIER is a claim on vault assets, priced at $2.47.</p>
                  <p>
                    The vault holds $148.92M and allocates USDC to onchain lending and tokenized treasury strategies. Gains lift the share
                    price. Losses lower it.
                  </p>
                </div>
              </Section>

              <Section id="objective" index="04" title="Investment objective">
                <p className="t-body-md max-w-xl text-primary">
                  For USDC holders who want yield from a managed strategy and can lock funds for 45 to 60 days. Not for money you may need
                  sooner.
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

              <Section id="faq" index="05" title="FAQ">
                <Faq items={FAQ} />
              </Section>

              <Section id="risks" index="06" title="Risks">
                <DefinitionRows rows={RISKS} />
              </Section>

              <Section id="fees" index="07" title="Fees and contracts">
                <DefinitionRows rows={FEES} />
                <div className="t-label-sm flex flex-wrap gap-6 text-primary">
                  {["View contract", "Read audit report"].map((label) => (
                    <a key={label} href="#fees" className="flex min-h-11 items-center gap-2 underline underline-offset-4">
                      {label} <ExternalIcon size={14} />
                    </a>
                  ))}
                </div>
              </Section>
            </div>
          </main>
          <aside className="border-line lg:col-start-2 lg:row-start-1 lg:border-l lg:px-6 lg:py-12">
            <div className="lg:sticky lg:top-12">
              <ActionDock action="Deposit USDC" note="Locked until maturity, 45 to 60 days after you deposit." label="Deposit into the TIER Vault">
                <DepositPanel />
              </ActionDock>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
