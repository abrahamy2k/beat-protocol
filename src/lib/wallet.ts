// The demo wallet. One address everywhere, so the avatar and the short form always match.
export const WALLET_ADDRESS = "0x009e41c7a3b85d2e6f10c94b7a5d83e2c61ff22d";

export function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
