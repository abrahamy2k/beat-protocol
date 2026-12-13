# Beat Protocol

A DeFi app based on a product I designed. The original is under NDA, so the name, brand and figures are new, and the design goes further than the shipped version. The idea behind it is simple: you should see the rate, the term and the risk before you sign anything.

It covers staking, a structured USDC vault, liquidity pools and a BEAT/USDC swap. All figures are simulated and no real funds move.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## How it's put together

- Next.js (App Router), React and TypeScript
- Tailwind CSS on top of my own design tokens
- D3 for the chart math, Motion for the animation

The tokens come straight from the Figma file and live in `src/styles`:

| File | What's in it |
| --- | --- |
| `tokens.css` | Colors, spacing, radius and font families |
| `typography.css` | One class per text style (`t-display-lg`, `t-data-md` and so on) |
| `src/app/globals.css` | Maps the tokens to Tailwind utilities like `bg-surface` or `rounded-lg` |

A few rules I keep across the whole UI:

- Lime is the only saturated fill. Buy and sell borrow the chart colors.
- Display type is for titles, main buttons and panel labels. Nothing else.
- Numbers are set in mono with tabular figures. Decimals and units are dimmed.
- Surfaces are filled and rounded, no outlines. Hairlines are only for dividers.

## Fonts

Titles are set in PP Monument Extended by Pangram Pangram, used here under their free licence for personal projects. Body text is Inter and numbers are JetBrains Mono.

## Status

Work in progress. Tokens and the base layout are in, and the first animated chart lives at `/lab/chart`. Next up: the landing, the swap with a live quote and staking.

## Author

Design and direction by Abraham Gómez. Built with AI agents working from my spec and my reviews. More of my work at [abrahamux.com](https://abrahamux.com).
