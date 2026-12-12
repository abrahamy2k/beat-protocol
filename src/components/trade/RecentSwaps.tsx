"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";
import { formatNumber } from "@/lib/format";

type Trade = { id: number; time: string; side: "Buy" | "Sell"; price: number; amount: number };

const SEED: Trade[] = [
  { id: 6, time: "14:32:08", side: "Buy", price: 1.4702, amount: 12480 },
  { id: 5, time: "14:31:52", side: "Sell", price: 1.4698, amount: 3200 },
  { id: 4, time: "14:31:17", side: "Buy", price: 1.47, amount: 850 },
  { id: 3, time: "14:30:44", side: "Buy", price: 1.4695, amount: 25000 },
  { id: 2, time: "14:30:02", side: "Sell", price: 1.4689, amount: 6150 },
  { id: 1, time: "14:29:36", side: "Sell", price: 1.4691, amount: 1000 },
];

// Scripted tape, so the feed looks alive without random data.
const TAPE: Array<Pick<Trade, "side" | "price" | "amount">> = [
  { side: "Buy", price: 1.4704, amount: 1920 },
  { side: "Buy", price: 1.4707, amount: 640 },
  { side: "Sell", price: 1.4701, amount: 9400 },
  { side: "Buy", price: 1.4706, amount: 15250 },
  { side: "Sell", price: 1.4699, amount: 2100 },
  { side: "Buy", price: 1.4703, amount: 480 },
  { side: "Sell", price: 1.4696, amount: 7300 },
  { side: "Buy", price: 1.47, amount: 3050 },
];

const COLUMNS = "grid grid-cols-[1fr_0.6fr_1fr_1.2fr] items-center gap-3 px-2 sm:grid-cols-[1.1fr_0.6fr_1fr_1fr_1fr] sm:gap-4 sm:px-4";

function clock(base: string, seconds: number) {
  const [h, m, s] = base.split(":").map(Number);
  const total = h * 3600 + m * 60 + s + seconds;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

export function RecentSwaps() {
  const reduceMotion = useReducedMotion();
  const [trades, setTrades] = useState(SEED);

  useEffect(() => {
    if (reduceMotion) return;
    let tick = 0;
    const id = window.setInterval(() => {
      const next = TAPE[tick % TAPE.length];
      tick += 1;
      setTrades((current) => [{ id: current[0].id + 1, time: clock(current[0].time, 7 + (tick % 4) * 6), ...next }, ...current].slice(0, 6));
    }, 2600);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  return (
    <section aria-label="Recent swaps" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h2 className="t-label-md text-primary">Recent swaps</h2>
        <span className="t-label-sm text-secondary">BEAT/USDC · ETH Mainnet</span>
      </div>

      <div role="table" className="flex flex-col">
        <div role="row" className={`${COLUMNS} t-label-sm h-8 border-b border-line text-secondary`}>
          <span role="columnheader">Time (UTC)</span>
          <span role="columnheader">Side</span>
          <span role="columnheader" className="text-right">Price USDC</span>
          <span role="columnheader" className="text-right">Amount BEAT</span>
          <span role="columnheader" className="hidden text-right sm:block">Total USDC</span>
        </div>

        <div className="relative overflow-hidden" style={{ height: 6 * 40 }}>
          <AnimatePresence initial={false}>
            {trades.map((trade, index) => (
              <motion.div
                key={trade.id}
                role="row"
                layout
                initial={{ opacity: 0, backgroundColor: "rgba(181, 234, 91, 0.16)" }}
                animate={{ opacity: 1, y: index * 40, backgroundColor: "rgba(181, 234, 91, 0)" }}
                exit={{ opacity: 0 }}
                transition={{ y: { type: "spring", stiffness: 500, damping: 45 }, backgroundColor: { duration: 1.2 }, opacity: { duration: 0.2 } }}
                className={`${COLUMNS} t-data-md absolute inset-x-0 top-0 h-10 border-b border-line`}
              >
                <span role="cell" className="text-secondary">{trade.time}</span>
                <span role="cell" className={`t-label-sm ${trade.side === "Buy" ? "text-positive" : "text-negative"}`}>{trade.side}</span>
                <span role="cell" className={`text-right ${trade.side === "Buy" ? "text-positive" : "text-negative"}`}>{formatNumber(trade.price, 4)}</span>
                <span role="cell" className="text-right text-primary">{formatNumber(trade.amount)}</span>
                <span role="cell" className="hidden text-right text-primary sm:block">{formatNumber(trade.price * trade.amount)}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
