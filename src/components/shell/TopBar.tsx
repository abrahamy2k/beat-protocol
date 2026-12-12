import { CopyIcon, WalletIcon } from "@/components/ui/icons";

export function TopBar({ parent, current }: { parent: string; current: string }) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-6 border-b border-line px-4 md:px-6">
      <nav aria-label="Breadcrumb" className="t-label-md flex items-center gap-2">
        <span className="text-secondary">{parent}</span>
        <span className="text-tertiary">/</span>
        <span aria-current="page" className="text-primary">
          {current}
        </span>
      </nav>
      <button type="button" className="flex h-10 shrink-0 items-center gap-2 rounded-sm bg-raised px-3 text-primary" aria-label="Wallet 0x009e…f22d, copy address">
        <WalletIcon />
        <span className="t-data-md">0x009e…f22d</span>
        <CopyIcon size={16} />
      </button>
    </header>
  );
}
