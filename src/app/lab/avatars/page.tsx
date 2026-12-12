import type { Metadata } from "next";
import { WalletAvatar, type AvatarVariant } from "@/components/ui/WalletAvatar";
import { shortAddress, WALLET_ADDRESS } from "@/lib/wallet";

export const metadata: Metadata = { title: "Wallet avatars" };

const ADDRESSES = [
  WALLET_ADDRESS,
  "0x71c4b2e09d3f6a1c85e7d04b9a26f3c8e51da9d2",
  "0xa3f81d6c0b79e245c1d8f30a6e4b972d5c08e1b7",
  "0x5e0c94ab37d1f682e09b4c7a13d5f860b2c9a4e3",
  "0xd91b6f20c8e4a573b06d1f9e82c47a35e0b6f18c",
  "0x2b47e9a016cd83f5097e4b1d6a3c58f02e9d7b64",
  "0x8c63f0d5a29b17e4c80f36d1b5e9a742c0d83f1e",
  "0xf04a7c2e9b6d1385a0c7e4f92d6b3a180e5c97d2",
];

const FAMILIES: { variant: AvatarVariant; name: string; note: string }[] = [
  { variant: "pixel", name: "Pixel", note: "5 by 5 identicon, mirrored. The closest relative of the pixel heart, and the easiest to tell apart." },
  { variant: "pulse", name: "Pulse", note: "A heartbeat trace per wallet. The most on brand, less distinct at small sizes." },
  { variant: "checker", name: "Checker", note: "The checker of the strip and the coin, at a scale and angle per wallet." },
];

export default function AvatarsLab() {
  return (
    <main className="flex flex-col gap-12 px-6 py-12 md:px-20">
      <header className="flex flex-col gap-3">
        <p className="t-label-sm text-secondary">Lab / Wallet avatars</p>
        <h1 className="t-display-lg text-primary">One address, one face</h1>
        <p className="t-body-md max-w-xl text-secondary">
          Drawn from the address, so the same wallet looks the same everywhere. Ink, lavender and bone only: lime stays with the primary action.
        </p>
      </header>

      {FAMILIES.map((family) => (
        <section key={family.variant} className="flex flex-col gap-6 border-t border-line pt-6">
          <div className="flex flex-col gap-1">
            <h2 className="t-display-md text-primary">{family.name}</h2>
            <p className="t-body-sm max-w-xl text-secondary">{family.note}</p>
          </div>
          <ul className="flex flex-wrap gap-6">
            {ADDRESSES.map((address) => (
              <li key={address} className="flex flex-col items-center gap-3">
                <WalletAvatar address={address} variant={family.variant} size={88} />
                <span className="t-data-sm text-secondary">{shortAddress(address)}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            {ADDRESSES.slice(0, 4).map((address) => (
              <span key={address} className="flex h-10 items-center gap-2 rounded-sm bg-raised px-3 text-primary">
                <WalletAvatar address={address} variant={family.variant} size={20} />
                <span className="t-data-md">{shortAddress(address)}</span>
              </span>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
