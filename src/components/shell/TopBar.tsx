import { MobileTopBar } from "./MobileTopBar";
import { WalletChip } from "@/components/wallet/WalletChip";

export function TopBar({ parent, current }: { parent: string; current: string }) {
  return (
    <header className="shrink-0">
      <MobileTopBar />
      <div className="flex h-12 items-center justify-between gap-6 px-4 md:h-16 md:border-b md:border-line md:px-6">
      <nav aria-label="Breadcrumb" className="t-label-md flex items-center gap-2">
        <span className="text-secondary">{parent}</span>
        <span className="text-tertiary">/</span>
        <span aria-current="page" className="text-primary">
          {current}
        </span>
      </nav>
      <WalletChip className="hidden md:flex" />
      </div>
    </header>
  );
}
