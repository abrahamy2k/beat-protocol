import type { NetworkId } from "@/lib/staking";

const BADGE: Record<NetworkId, { letter: string; bg: string; fg: string }> = {
  eth: { letter: "E", bg: "var(--bone-100)", fg: "var(--ink-950)" },
  polygon: { letter: "P", bg: "#7b3fe4", fg: "#ffffff" },
  bnb: { letter: "B", bg: "#f0b90b", fg: "var(--ink-950)" },
  avalanche: { letter: "A", bg: "#e84142", fg: "#ffffff" },
};

/** Monogram for a network. A stand in until the official marks are added from each brand kit. */
export function NetworkBadge({ id, size = 24 }: { id: NetworkId; size?: number }) {
  const badge = BADGE[id];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="12" fill={badge.bg} />
      <text x="12" y="16.4" textAnchor="middle" fontSize="12" fontWeight="800" fontFamily="var(--font-data)" fill={badge.fg}>
        {badge.letter}
      </text>
    </svg>
  );
}
