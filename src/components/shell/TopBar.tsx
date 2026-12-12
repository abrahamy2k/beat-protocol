import { CopyIcon, WalletIcon } from "@/components/ui/icons";
import { MobileTopBar } from "./MobileTopBar";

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
      <button type="button" className="hidden h-10 shrink-0 items-center gap-2 rounded-sm bg-raised px-3 text-primary md:flex" aria-label="Wallet 0x009e…f22d, copy address">
        <WalletIcon />
        <span className="t-data-md">0x009e…f22d</span>
        <CopyIcon size={16} />
      </button>
      </div>
    </header>
  );
}
