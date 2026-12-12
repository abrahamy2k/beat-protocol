import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";
import { WalletAvatar } from "@/components/ui/WalletAvatar";
import { shortAddress, WALLET_ADDRESS } from "@/lib/wallet";

/** Phone header: mark on the left, connected wallet on the right. The rail covers this on desktop. */
export function MobileTopBar() {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4 md:hidden">
      <Link href="/" aria-label="Beat Protocol home" className="tap-target flex items-center">
        <LogoMark size={28} />
      </Link>
      <button type="button" className="tap-target flex h-10 items-center gap-2 rounded-sm bg-raised px-3 text-primary" aria-label="Wallet 0x009e…f22d">
        <WalletAvatar address={WALLET_ADDRESS} size={20} />
        <span className="t-data-md">{shortAddress(WALLET_ADDRESS)}</span>
      </button>
    </div>
  );
}
