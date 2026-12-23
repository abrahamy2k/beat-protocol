import { TokenIcon } from "@/components/ui/TokenIcon";
import type { Asset, Stable } from "@/lib/swap";

/** Base over quote, the quote tucked behind with a ring in the surface colour. */
export function PairIcons({ base, quote, size = 28 }: { base: Asset; quote: Stable; size?: number }) {
  return (
    <span className="flex shrink-0 items-center" aria-hidden="true">
      <span className="relative z-10 flex rounded-full ring-2 ring-[var(--ring,var(--color-bg-canvas))]">
        <TokenIcon symbol={base} size={size} />
      </span>
      <span className="-ml-2 flex rounded-full">
        <TokenIcon symbol={quote} size={size} />
      </span>
    </span>
  );
}
