import NetworkAvalanche from "@web3icons/react/icons/networks/NetworkAvalanche";
import NetworkBinanceSmartChain from "@web3icons/react/icons/networks/NetworkBinanceSmartChain";
import NetworkEthereum from "@web3icons/react/icons/networks/NetworkEthereum";
import NetworkPolygon from "@web3icons/react/icons/networks/NetworkPolygon";
import type { NetworkId } from "@/lib/staking";

// Network marks come from @web3icons and belong to their owners. They only name the network.
const MARK = {
  eth: NetworkEthereum,
  polygon: NetworkPolygon,
  bnb: NetworkBinanceSmartChain,
  avalanche: NetworkAvalanche,
} satisfies Record<NetworkId, unknown>;

export function NetworkBadge({ id, size = 24 }: { id: NetworkId; size?: number }) {
  const Mark = MARK[id];
  return <Mark variant="background" size={size} aria-hidden="true" className="shrink-0 rounded-full" />;
}
