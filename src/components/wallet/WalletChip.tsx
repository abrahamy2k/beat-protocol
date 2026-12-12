"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CopyIcon, WalletIcon } from "@/components/ui/icons";
import { WalletAvatar } from "@/components/ui/WalletAvatar";
import { useReducedMotion } from "@/lib/use-media-query";
import { shortAddress } from "@/lib/wallet";
import { useWallet } from "./WalletContext";

/** Top bar wallet control: Connect wallet when disconnected, the wallet and its menu when connected. */
export function WalletChip({ className = "" }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const { connected, address, openConnect, disconnect } = useWallet();
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setMenu(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (!connected) {
    return (
      <button
        type="button"
        onClick={openConnect}
        className={`t-button-lg tap-target h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border border-primary px-4 text-primary transition-colors hover:bg-raised ${className}`}
      >
        <WalletIcon size={18} />
        Connect wallet
      </button>
    );
  }

  return (
    <div ref={ref} className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={menu}
        aria-label={`Wallet ${shortAddress(address)}`}
        onClick={() => setMenu((open) => !open)}
        className="tap-target flex h-10 items-center gap-2 rounded-sm bg-raised px-3 text-primary transition-colors hover:bg-field"
      >
        <motion.span initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
          <WalletAvatar address={address} size={20} />
        </motion.span>
        <span className="t-data-md">{shortAddress(address)}</span>
      </button>
      {menu && (
        <div role="menu" className="absolute right-0 top-12 z-40 flex w-48 flex-col rounded-md bg-raised p-1 shadow-[0_12px_32px_rgb(0_0_0/0.5)]">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void navigator.clipboard?.writeText(address);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
            className="t-body-sm flex h-11 items-center justify-between rounded-sm px-3 text-left text-primary hover:bg-field"
          >
            {copied ? "Copied" : "Copy address"}
            <CopyIcon size={16} />
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(false);
              disconnect();
            }}
            className="t-body-sm flex h-11 items-center rounded-sm px-3 text-left text-primary hover:bg-field"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
