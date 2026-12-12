import Link from "next/link";

type Product = {
  name: string;
  body: string;
  figure: string;
  figureLabel?: string;
  href?: string;
};

const PRODUCTS: Product[] = [
  { name: "Stake", body: "Lock BEAT. Est. APY 12.50% to 13.50%. 14 day cooldown to exit.", figure: "13.50%", href: "/staking/beat" },
  { name: "Vaults", body: "USDC in, TIER out. Est. APY 11.30%. Matures in 45 to 60 days.", figure: "11.30%", href: "/vaults/tier" },
  {
    name: "Trade",
    body: "Swap BEAT/USDC from a live chart. 0.30% fee, impact shown before you sign.",
    figure: "0.30%",
    figureLabel: "Fee",
    href: "/trade/swap",
  },
];

function Row({ product, index }: { product: Product; index: number }) {
  const content = (
    <>
      {/* Lime fill that wipes up from the bottom edge on hover and focus. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-reduce:transition-none"
      />
      <span className="relative flex flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:gap-0 md:px-20 md:py-0">
        <span className="t-label-md w-20 shrink-0 text-secondary transition-colors group-hover:text-on-accent group-focus-visible:text-on-accent">
          0{index + 1}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-4">
          <span className="font-display text-[40px] font-black uppercase leading-none tracking-[-0.01em] text-primary transition-colors group-hover:text-on-accent group-focus-visible:text-on-accent md:text-[64px]">
            {product.name}
          </span>
          <span className="t-body-md max-w-[560px] text-secondary transition-colors group-hover:text-on-accent group-focus-visible:text-on-accent">
            {product.body}
          </span>
        </span>
        <span className="flex items-baseline gap-4 text-accent transition-colors group-hover:text-on-accent group-focus-visible:text-on-accent">
          {product.figureLabel && <span className="t-label-md">{product.figureLabel}</span>}
          <span className="font-mono text-[56px] font-extrabold leading-none tracking-[-0.04em] tabular-nums md:text-[80px]">{product.figure}</span>
        </span>
      </span>
    </>
  );

  const frame = "group relative block border-b border-line md:flex md:h-60 md:flex-col md:justify-center";

  if (!product.href) {
    return (
      <li>
        <div className={frame}>{content}</div>
      </li>
    );
  }
  return (
    <li>
      <Link href={product.href} className={frame} style={{ outlineOffset: -4 }}>
        {content}
      </Link>
    </li>
  );
}

export function ProductRows() {
  return (
    <ul id="products" aria-label="Products">
      {PRODUCTS.map((product, index) => (
        <Row key={product.name} product={product} index={index} />
      ))}
    </ul>
  );
}
