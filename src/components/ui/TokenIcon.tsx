import type { TokenSymbol } from "@/lib/swap";

type Props = { symbol: TokenSymbol | "TIER"; size?: number };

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

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="12" fill="#2775ca" />
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path d="M9.4 3.9a8.6 8.6 0 0 0 0 16.2M14.6 3.9a8.6 8.6 0 0 1 0 16.2" strokeWidth="1.5" />
        <path d="M14.4 9.8c-.2-1-1-1.6-2.4-1.6-1.5 0-2.4.7-2.4 1.8 0 2.7 5 1.2 5 4 0 1.100-1 1.900-2.600 1.900-1.500 0-2.400-.700-2.600-1.800M12 6.700v1.500M12 15.900v1.500" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
