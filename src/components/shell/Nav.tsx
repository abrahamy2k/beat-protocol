"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { DashboardIcon, PoolsIcon, StakingIcon, SupportIcon, TradeIcon, VaultsIcon } from "@/components/ui/icons";
import { LogoMark } from "@/components/ui/Logo";

type Item = { label: string; short: string; href?: string; icon: ComponentType<{ size?: number }> };

const ITEMS: Item[] = [
  { label: "Dashboard", short: "Home", href: "/dashboard", icon: DashboardIcon },
  { label: "Trade", short: "Trade", href: "/trade/swap", icon: TradeIcon },
  { label: "Liquidity Pools", short: "Pools", href: "/pools", icon: PoolsIcon },
  { label: "Vaults", short: "Vaults", href: "/vaults/tier", icon: VaultsIcon },
  { label: "Staking", short: "Staking", href: "/staking/beat", icon: StakingIcon },
];

function NavLink({ item, compact }: { item: Item; compact?: boolean }) {
  const pathname = usePathname();
  const active = item.href ? pathname.startsWith(item.href.split("/").slice(0, 2).join("/")) : false;
  const Icon = item.icon;
  const base = `t-body-sm flex flex-col items-center gap-2 px-2 py-3 text-center transition-colors ${compact ? "flex-1" : "w-full"}`;

  if (!item.href) {
    return (
      <span className={`${base} cursor-default text-tertiary`} title="Coming next">
        <Icon />
        {compact ? item.short : item.label}
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${base} ${active ? "bg-accent text-on-accent" : "text-secondary hover:bg-surface hover:text-primary"}`}
    >
      <Icon />
      {compact ? item.short : item.label}
    </Link>
  );
}

/** Left rail on desktop. */
export function NavRail() {
  return (
    <nav aria-label="Main" className="sticky top-0 hidden h-dvh w-[100px] shrink-0 flex-col border-r border-line md:flex">
      <Link href="/" aria-label="Beat Protocol home" className="flex h-16 items-center justify-center border-b border-line">
        <LogoMark />
      </Link>
      <div className="flex flex-1 flex-col">
        {ITEMS.map((item) => (
          <NavLink key={item.label} item={item} />
        ))}
      </div>
      <span className="t-body-sm flex flex-col items-center gap-2 px-2 py-3 text-secondary">
        <SupportIcon />
        Support
      </span>
    </nav>
  );
}

/** Bottom tab bar on mobile. Same five destinations as the rail. */
export function TabBar() {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-canvas md:hidden">
      {ITEMS.map((item) => (
        <NavLink key={item.label} item={item} compact />
      ))}
    </nav>
  );
}
