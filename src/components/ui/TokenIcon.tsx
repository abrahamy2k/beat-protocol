import TokenUSDC from "@web3icons/react/icons/tokens/TokenUSDC";
import TokenUSDT from "@web3icons/react/icons/tokens/TokenUSDT";
import { useId } from "react";
import type { TokenSymbol } from "@/lib/swap";

type Props = { symbol: TokenSymbol; size?: number };

export function TokenIcon({ symbol, size = 24 }: Props) {
  const clip = useId();
  const common = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true } as const;

  if (symbol === "BEAT") {
    const cells = [
      [1, 0], [3, 0],
      [0, 1], [2, 1], [4, 1],
      [1, 2], [3, 2],
      [2, 3],
    ];
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="12" fill="var(--color-accent-primary)" />
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={2.74 + x * 3.686} y={5.485 + y * 3.686} width={3.686} height={3.686} fill="var(--color-text-on-accent)" />
        ))}
      </svg>
    );
  }

  if (symbol === "TIER") {
    // Lavender disc with ink stripes on a bone rim.
    return (
      <svg {...common}>
        <defs>
          <clipPath id={clip}>
            <circle cx="12" cy="12" r="10.6" />
          </clipPath>
        </defs>
        <circle cx="12" cy="12" r="12" fill="var(--bone-100)" />
        <circle cx="12" cy="12" r="10.6" fill="var(--lavender-300)" />
        <g clipPath={`url(#${clip})`}>
          <g transform="rotate(20 12 12)">
            {Array.from({ length: 11 }, (_, i) => (
              <rect key={i} x={-4.5 + i * 3} y={-6} width={1.9} height={36} fill="var(--ink-950)" />
            ))}
          </g>
        </g>
      </svg>
    );
  }

  if (symbol === "USDT") {
    return <TokenUSDT variant="branded" size={size} aria-hidden="true" className="shrink-0" />;
  }

  return <TokenUSDC variant="branded" size={size} aria-hidden="true" className="shrink-0" />;
}
