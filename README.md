# Beat Protocol

The front end of a DeFi app: a BEAT/USDC swap, BEAT staking and a structured USDC vault.

DeFi apps tend to show the rate first and the lockup and fees after the click. Beat Protocol is built on one rule: **rate, term and risk on screen before you sign.**

- Live demo: https://beat-protocol.vercel.app
- Case study: https://www.abrahamux.com/cases/beat-protocol

> **A reconstruction with simulated data.** It is based on a DeFi product I designed. That product is under NDA, so the name, brand, copy and figures here are new. No wallet connects, nothing goes on chain and no money moves. Prices, balances, yields and protocol figures are made up and live in the browser.

## The rule, applied

- **Rate.** Every yield is labelled Est. and shows how it breaks down (base rate plus BEAT rewards).
- **Term.** Lockups, cooldowns and maturity dates sit above the action button, not on the receipt.
- **Risk and cost.** Swap fee, network fee, price impact and minimum received are numbers, never "free".
- **The button names the step.** One button per panel that says what it will do next: Approve USDC, Deposit, Insufficient BEAT, Swap anyway.

## What works in the demo

| Flow | Route | What you can do |
| --- | --- | --- |
| Swap | `/trade/swap` | Swap BEAT or TIER against USDC or USDT. Quotes come from a constant product formula with a 0.30% fee: rate, price impact, minimum received at 0.5% slippage and network fee. Price impact above 5% turns the button into "Swap anyway". Candle chart with six intervals and 7 and 25 period moving averages. |
| Staking | `/staking/beat` | Stake BEAT on one of four networks. Start a 14 day cooldown on any part of it. The panel shows the date it becomes withdrawable and that no rewards accrue meanwhile, and lets you cancel. Withdraw stays disabled until that date, which the demo never reaches. |
| Vault | `/vaults/tier` | Deposit USDC or USDT in two signatures, Approve then Deposit, with a 10 USDC minimum and a balance check. The 45 to 60 day lock is stated before the deposit. Share price chart with six timeframes, readable with the arrow keys. |
| Dashboard | `/dashboard` | Portfolio home for the connected wallet: net worth with a timeframe chart (deposits are labelled so they never read as performance), allocation across wallet, staking, vault and liquidity, every position with its rate and rewards, and Claim all in two signatures with pending, rejected and success states. Disconnected, empty, loading and error states are reachable. |
| Liquidity Pools | `/pools` | Protocol totals, your positions, and every pool with TVL, 24 hour volume and APR split into fees and BEAT incentives. Sort, search by token and filter to incentivised pools. |
| Pool detail | `/pools/[id]` | Price, TVL, volume and APR, a TVL, volume and fees chart, pool composition and your position. Add liquidity with both amounts locked to the pool ratio, exact amount approvals that are skipped when already granted, and the full wallet sequence; remove any share with the fees paid out. A labelled demo wallet control reaches the rejected, failed and wrong network states. |
| Wallet | all pages | A simulated connect dialog and an avatar drawn from the wallet address, the same on every screen. |

`/` is the landing page. `/embed/*` serves single panels framed for the case study's videos. `/lab/*` holds two sandboxes, for the chart and the avatars.

## How it's built

- Next.js 16 (App Router, every route static), React 19, TypeScript in strict mode
- Tailwind CSS 4 on top of the design tokens
- d3 (scale, shape, array) for chart maths, rendered as React SVG
- Motion for state transitions

```
src/
  app/          routes: (app) for the three flows, embed, lab, landing
  components/   by domain: swap, staking, vault, wallet, charts, trade, shell, landing, ui
  lib/          pure logic: swap quotes, staking data, price series, candles, formatting
  styles/       tokens.css and typography.css
public/case/    CSS, JS and display type used by the case study page
```

Domain logic lives in `src/lib` as plain functions with no React, so the panels only hold UI state. Each panel keeps its own state in React; two contexts carry what crosses panels, the connected wallet and the stake position. There is no backend and no network call.

## Design system

- `src/styles/tokens.css` holds the primitives (ink, lavender, bone, lime, blue) and the semantic tokens built on them: background, text, border, accent and feedback colours, plus spacing, radius and font families.
- `src/styles/typography.css` holds the 19 text styles as classes, such as `t-display-lg` and `t-data-md`.
- `src/app/globals.css` maps the tokens to Tailwind utilities, such as `bg-surface` and `text-secondary`.
- `src/components/ui` holds the shared pieces: Button, Alert, SummaryRow, Segmented, TokenIcon, WalletAvatar, RollingNumber and more.

Token names and values mirror the variables in the Figma file and are kept in sync by hand; there is no export pipeline. The rules the UI keeps:

- Lime is the only saturated fill.
- Display type for titles, main buttons and panel labels only.
- Numbers in mono with tabular figures; decimals and units dimmed.
- Filled, rounded surfaces; hairlines only for dividers.

Fonts: Unbounded for display, Inter for text, JetBrains Mono for numbers. All three are under the SIL Open Font License and install from npm.

## Interaction details

- **Transaction states.** Each panel moves through idle, pending and success, and the vault adds approving and approved. Errors such as an empty amount, insufficient balance or a deposit below the minimum disable the button and name the problem.
- **Motion.** State changes animate with Motion. The heartbeat pulse marks live data. Components check `prefers-reduced-motion` and drop the movement when it is set.
- **Accessibility.** The connect dialog traps focus and closes with Escape; errors are announced through `role="alert"`; the share price chart is a keyboard slider. In December 2026 an axe scan of the four main routes, at 1440 and 390 px, found no violations. No screen reader testing has been done.
- **Calculations.** Amounts are JavaScript numbers and are rounded for display. That is enough for a demo; a real product would use integer amounts in each token's smallest unit.

## How it was made

I set the principle, the flows, the token system and what done meant for every state. AI agents wrote the code to that spec. I reviewed every state in the browser and sent work back until it met it. The decisions behind the flows, each next to the version it replaced, are in the [case study](https://www.abrahamux.com/cases/beat-protocol).

## Run it locally

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Checks: `npm run typecheck`, `npx eslint src`, `npm test` and `npm run build`. CI runs all four on every push and pull request.

Open http://localhost:3000. There are no environment variables or API keys.

```bash
npm run build      # production build
npx tsc --noEmit   # type check
npm run lint       # ESLint
```

## Known gaps

- Unit tests cover the pool, swap and amount maths only; there are no component or end to end tests yet.
- Staking, vault and swap still succeed on every action; only the dashboard and pool flows show rejected and failed states.
- Balances are kept per screen, so a swap does not change the staking, vault or pool balances.
- Pool reserves do not move after a swap.
- The swap slippage setting is fixed at 0.5% and the explorer links on staking, vault and swap do not lead anywhere yet.

## Licence

Code and design: all rights reserved, published to be read. Fonts are under the SIL Open Font License. Token and network logos belong to their owners.

Abraham Gómez · [abrahamux.com](https://www.abrahamux.com)
