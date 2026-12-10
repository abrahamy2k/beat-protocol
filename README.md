# Beat Protocol

A DeFi app concept I designed and am now building for real. The idea behind it is simple: you should see the rate, the term and the risk before you sign anything.

It covers staking, a structured USDC vault, liquidity pools and a BEAT/USDC swap. This is a concept project. The token, the numbers and the wallet are all made up.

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

The display typeface in the design is PP Monument Extended. I can't ship those files in this repo, so the app falls back to Unbounded. If you have a license, drop the files in `public/fonts`, add the `@font-face` rules and point `--font-display` to it in `src/styles/tokens.css`.

## Status

Work in progress. Tokens and the base layout are in, and the first animated chart lives at `/lab/chart`. Next up: the landing, the swap with a live quote and staking.

## Author

Designed and built by Abraham Gómez. More of my work at [abrahamux.com](https://abrahamux.com).
