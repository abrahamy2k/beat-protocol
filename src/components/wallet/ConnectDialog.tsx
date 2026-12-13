"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import WalletCoinbase from "@web3icons/react/icons/wallets/WalletCoinbase";
import WalletLedger from "@web3icons/react/icons/wallets/WalletLedger";
import WalletMetamask from "@web3icons/react/icons/wallets/WalletMetamask";
import WalletWalletConnect from "@web3icons/react/icons/wallets/WalletWalletConnect";
import { useReducedMotion } from "@/lib/use-media-query";
import { useWallet } from "./WalletContext";

// Wallet marks come from @web3icons and belong to their owners. They only name the option.
const WALLETS = [
  { name: "MetaMask", tag: "Detected", Mark: WalletMetamask },
  { name: "WalletConnect", tag: "QR code", Mark: WalletWalletConnect },
  { name: "Coinbase Wallet", tag: "Install", Mark: WalletCoinbase },
  { name: "Ledger", tag: "Hardware", Mark: WalletLedger },
];

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

/** Connect wallet dialog. Picking a wallet waits for the wallet to confirm, then closes. */
export function ConnectDialog() {
  const reduceMotion = useReducedMotion();
  const { connectOpen, closeConnect, connect } = useWallet();
  const [pending, setPending] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!connectOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLElement>("button[data-wallet]")?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeConnect();
      if (event.key !== "Tab" || !panelRef.current) return;
      // Keep focus inside the dialog.
      const items = panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled])");
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [connectOpen, closeConnect]);

  function pick(name: string) {
    setPending(name);
    window.setTimeout(() => {
      setPending(null);
      connect();
    }, 1500);
  }

  return (
    <AnimatePresence>
      {connectOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[var(--color-overlay)] sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget && !pending) closeConnect();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="connect-title"
            className="w-full overflow-hidden rounded-t-lg bg-surface sm:max-w-[480px] sm:rounded-lg"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16, scale: reduceMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-6">
              <h2 id="connect-title" className="t-display-sm text-primary">
                Connect wallet
              </h2>
              <button type="button" aria-label="Close" onClick={closeConnect} disabled={!!pending} className="tap-target text-secondary transition-colors hover:text-primary disabled:opacity-40">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <ul className="flex flex-col gap-3 p-6 pb-4">
              {WALLETS.map((wallet) => {
                const waiting = pending === wallet.name;
                return (
                  <li key={wallet.name}>
                    <button
                      type="button"
                      data-wallet
                      disabled={!!pending && !waiting}
                      aria-busy={waiting}
                      onClick={() => !pending && pick(wallet.name)}
                      className={`flex h-14 w-full items-center gap-3 rounded-md px-3 text-left transition-colors disabled:opacity-40 ${
                        waiting ? "bg-field" : "bg-raised hover:bg-field"
                      }`}
                    >
                      <wallet.Mark variant="background" size={32} aria-hidden="true" className="shrink-0 rounded-sm" />
                      <span className="t-body-md flex-1 text-primary">{wallet.name}</span>
                      {waiting ? (
                        <span className="t-label-sm flex items-center gap-2 text-primary">
                          Confirm in wallet
                          <span aria-hidden="true" className="flex gap-1">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                className="size-1 rounded-full bg-accent"
                                animate={reduceMotion ? undefined : { opacity: [0.25, 1, 0.25] }}
                                transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
                              />
                            ))}
                          </span>
                        </span>
                      ) : (
                        <span className="t-label-sm flex items-center gap-2 text-secondary">
                          {wallet.tag}
                          <Chevron />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="t-body-sm px-6 pb-6 text-secondary">By connecting you accept the Terms and confirm you are outside restricted jurisdictions.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
