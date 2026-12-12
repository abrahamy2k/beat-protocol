import type { Metadata } from "next";
import Link from "next/link";
import { Coin } from "@/components/landing/Coin";
import { CountUp } from "@/components/landing/CountUp";
import { ProductRows } from "@/components/landing/ProductRows";
import { PulseLine } from "@/components/landing/PulseLine";
import { ButtonLink } from "@/components/ui/Button";
import { ExternalIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { CheckerStrip } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: { absolute: "Beat Protocol · Put your assets to work" },
};

const APP = "/trade/swap";

const NAV = [
  { label: "For builders", href: "#security" },
  { label: "For traders", href: "/trade/swap" },
  { label: "For institutions", href: "/vaults/tier" },
];

const TICKER = [
  { label: "Vault TVL", value: "$232.70M" },
  { label: "Total staked", value: "170.60M BEAT" },
  { label: "Est. APY", value: "Up to 13.50%" },
  { label: "BEAT", value: "$1.47" },
];

const STATS = [
  { label: "Vault TVL", value: 232.7, prefix: "$", suffix: "M" },
  { label: "Total staked", value: 170.6, suffix: "M", unit: "BEAT" },
  { label: "Networks", value: 4, decimals: 0 },
  { label: "Est. APY up to", value: 13.5, suffix: "%" },
];

const STEPS = [
  { title: "Connect a wallet", body: "No account, no sign up. Your keys stay with you." },
  { title: "Compare rate, term and risk", body: "Every rate, cooldown and fee is on screen before you sign." },
  { title: "Sign, then track it live", body: "Confirm in your wallet and follow it on your dashboard." },
];

function TickerItems() {
  return (
    <>
      {TICKER.map((item) => (
        <span key={item.label} className="flex shrink-0 items-center gap-10 md:contents">
          <span className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="t-label-sm text-secondary">{item.label}</span>
            <span className="t-data-md uppercase text-primary">{item.value}</span>
          </span>
          <span aria-hidden="true" className="t-label-sm text-accent md:last:hidden">
            /
          </span>
        </span>
      ))}
    </>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      {/* Hero */}
      <header className="relative flex min-h-[720px] flex-col md:min-h-[860px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50 [--cols:4] md:[--cols:12]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent 0, transparent calc(100% / var(--cols) - 1px), var(--color-border-default) calc(100% / var(--cols) - 1px), var(--color-border-default) calc(100% / var(--cols)))",
          }}
        />

        <nav aria-label="Main" className="relative flex h-[76px] items-center justify-between px-4 md:h-[104px] md:px-20">
          <Link href="/" aria-label="Beat Protocol home" className="flex h-11 items-center">
            <Logo />
          </Link>
          <ul className="t-body-sm absolute left-1/2 hidden -translate-x-1/2 gap-8 text-secondary xl:flex">
            {NAV.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="transition-colors hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <ButtonLink href="/trade/swap?connect=1" variant="ghost" className="hidden sm:flex">
              Connect
            </ButtonLink>
            <ButtonLink href={APP} className="h-10 px-4 md:h-12 md:px-6">
              Launch app
            </ButtonLink>
          </div>
        </nav>

        <div className="relative flex flex-1 flex-col justify-end gap-8 px-4 pb-7 md:px-20">
          <div className="w-[180px] self-end lg:absolute lg:right-[6.95vw] lg:top-[146px] lg:w-[25vw] lg:max-w-[360px]">
            <Coin />
          </div>

          <div className="flex flex-col gap-6 md:gap-10">
            <PulseLine />
            <h1 className="font-display text-[clamp(34px,11.2vw,84px)] font-black uppercase leading-[0.867] tracking-[-0.02em] text-primary md:text-[9.8vw] lg:text-[clamp(64px,7vw,104px)]">
              {["Put your", "assets to", "work"].map((line, index) => (
                <span key={line} className="block overflow-hidden pb-[0.04em]">
                  <span className="rise" style={{ animationDelay: `${index * 90}ms` }}>
                    {line}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <p className="t-body-lg fade-up max-w-[620px] text-secondary [animation-delay:350ms]">
            Stake BEAT on four networks, deposit USDC into the TIER Vault, swap BEAT/USDC. Non-custodial. Rates are variable.
          </p>

          <div className="fade-up flex flex-col gap-4 [animation-delay:450ms] sm:flex-row">
            <ButtonLink href={APP}>Launch app</ButtonLink>
            <ButtonLink href="#how-it-works" variant="secondary">
              Read the docs
            </ButtonLink>
          </div>
        </div>
      </header>

      <main>
        {/* Ticker: a row on desktop, a marquee on small screens. */}
        <section aria-label="Protocol figures" className="flex h-10 items-center overflow-hidden border-y border-line">
          <div className="marquee flex w-max shrink-0 items-center gap-10 px-5 md:w-full md:animate-none md:justify-between md:gap-0 md:px-20">
            <TickerItems />
            <span aria-hidden="true" className="flex items-center gap-10 md:hidden">
              <TickerItems />
            </span>
          </div>
        </section>

        <ProductRows />

        <section aria-label="Protocol in numbers">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex h-[200px] flex-col justify-center gap-4 border-b border-r border-line px-4 md:h-[360px] md:px-12">
                <dt className="t-label-sm text-secondary">{stat.label}</dt>
                <dd className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-[32px] font-extrabold leading-none tracking-[-0.02em] tabular-nums text-primary md:text-[48px]">
                  <span>
                    <CountUp value={stat.value} decimals={stat.decimals ?? 2} prefix={stat.prefix} />
                    {stat.suffix && <span className="text-secondary">{stat.suffix}</span>}
                  </span>
                  {stat.unit && <span className="t-data-lg text-secondary">{stat.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <CheckerStrip />

        <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-8 px-4 py-16 md:px-20 md:py-24">
          <h2 id="how-title" className="t-label-sm text-secondary">
            / How it works
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-4 border-t border-line pt-6">
                <span className="font-mono text-[64px] font-extrabold leading-none tracking-[-0.04em] text-accent">0{index + 1}</span>
                <h3 className="t-display-md text-primary">{step.title}</h3>
                <p className="t-body-md text-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="security" aria-labelledby="security-title" className="bg-accent-2 px-4 py-16 text-on-accent-2 md:px-20 md:py-24">
          <p className="t-label-sm">/ Security and risk</p>
          <h2 id="security-title" className="mt-6 font-display text-[clamp(30px,8.6vw,64px)] font-black uppercase leading-none tracking-[-0.01em]">
            Non-custodial by design.
          </h2>
          <p className="t-body-lg mt-6 max-w-[900px]">
            Beat Protocol is non-custodial. Contracts hold positions, your wallet holds the keys. Contract addresses and audit reports are
            linked below. Audits lower risk, they do not remove it. Rates are variable and you can lose funds.
          </p>
          <div className="t-label-sm mt-3 flex flex-wrap gap-x-6">
            {["Audit report", "Contract addresses"].map((label) => (
              <Link key={label} href="/vaults/tier#fees" className="flex min-h-11 items-center gap-2 underline underline-offset-4" style={{ outlineColor: "var(--color-text-on-accent-secondary)" }}>
                {label} <ExternalIcon size={14} />
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="cta-title" className="flex flex-col items-center gap-10 bg-accent px-4 py-24 text-center text-on-accent md:py-[120px]">
          <h2 id="cta-title" className="font-display text-[clamp(30px,8.6vw,64px)] font-black uppercase leading-none tracking-[-0.01em]">
            The protocol is live.
          </h2>
          <ButtonLink href={APP} variant="ink" className="px-8" style={{ outlineColor: "var(--color-bg-canvas)" }}>
            Launch app
          </ButtonLink>
        </section>
      </main>

      <footer className="flex flex-col gap-12 px-4 pt-16 md:px-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <ul className="t-body-sm flex gap-12 text-secondary">
            <li>Docs</li>
            <li>Status</li>
            <li>Legal and Privacy</li>
          </ul>
        </div>
        <p className="t-body-sm max-w-[900px] text-secondary">
          Not financial advice. Digital assets are volatile and you can lose funds. Not available in restricted jurisdictions.
          <br />
          Concept project by Abraham Gómez. No real funds, all figures are simulated.
        </p>
        <div aria-hidden="true" className="h-[15vw] max-h-[115px] overflow-hidden">
          {/* Decorative wordmark, drawn as generated content so it is not read or audited as text. */}
          <span className="block font-display text-[clamp(96px,29vw,220px)] font-black leading-[0.76] tracking-[-0.02em] text-surface before:content-['BEAT']" />
        </div>
      </footer>
    </div>
  );
}
