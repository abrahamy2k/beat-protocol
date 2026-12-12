import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";
import { WalletChip } from "@/components/wallet/WalletChip";

/** Phone header: mark on the left, connected wallet on the right. The rail covers this on desktop. */
export function MobileTopBar() {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4 md:hidden">
      <Link href="/" aria-label="Beat Protocol home" className="tap-target flex items-center">
        <LogoMark size={28} />
      </Link>
      <WalletChip className="flex" />
    </div>
  );
}
