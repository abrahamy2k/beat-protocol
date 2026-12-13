import TokenUSDC from "@web3icons/react/icons/tokens/TokenUSDC";
import TokenUSDT from "@web3icons/react/icons/tokens/TokenUSDT";
import type { TokenSymbol } from "@/lib/swap";

type Props = { symbol: TokenSymbol; size?: number };

export function TokenIcon({ symbol, size = 24 }: Props) {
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
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="12" fill="var(--color-text-primary)" />
        <rect x="6" y="13" width="3" height="4" fill="var(--color-text-on-accent)" />
        <rect x="10.5" y="10" width="3" height="7" fill="var(--color-text-on-accent)" />
        <rect x="15" y="7" width="3" height="10" fill="var(--color-text-on-accent)" />
      </svg>
    );
  }

  if (symbol === "USDT") {
    return <TokenUSDT variant="branded" size={size} aria-hidden="true" className="shrink-0" />;
  }

  return <TokenUSDC variant="branded" size={size} aria-hidden="true" className="shrink-0" />;
}
