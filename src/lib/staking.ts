// Mock staking data. Rates and totals are fixed so every screen tells the same story.

export type NetworkId = "eth" | "polygon" | "bnb" | "avalanche";

export type Network = { id: NetworkId; name: string; apy: number; staked: number };

export const NETWORKS: Network[] = [
  { id: "eth", name: "ETH Mainnet", apy: 0.125, staked: 82_410_300 },
  { id: "polygon", name: "Polygon", apy: 0.1275, staked: 41_256_120 },
  { id: "bnb", name: "BNB Chain", apy: 0.13, staked: 28_934_660 },
  { id: "avalanche", name: "Avalanche", apy: 0.135, staked: 17_996_500 },
];

export const COOLDOWN_DAYS = 14;
export const MIN_STAKE = 1;
