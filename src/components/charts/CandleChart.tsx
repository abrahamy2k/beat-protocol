"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";
import { CANDLES, INTERVALS, formatCandleTick, getCandles, type Interval } from "@/lib/candles";
import { formatNumber } from "@/lib/format";

const GAP = 40;
const VOLUME_H = 88;
const AXIS_W = 52;
const BOTTOM = 28;

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const UP = "var(--color-chart-up)";
const DOWN = "var(--color-chart-down)";

export function CandleChart() {
  const reduceMotion = useReducedMotion();
  const clipId = useId();
  const frameRef = useRef<HTMLDivElement>(null);

  const [interval, setIntervalValue] = useState<Interval>("1D");
  const [hover, setHover] = useState<number | null>(null);
  const [pointerY, setPointerY] = useState(0);
  const [width, setWidth] = useState(868);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const candles = useMemo(() => getCandles(interval), [interval]);
  const innerW = Math.max(width - AXIS_W, 160);
  // Shorter price pane on phones so the chart and the tape share one screen.
  const PRICE_H = width < 520 ? 280 : 400;
  const HEIGHT = PRICE_H + GAP + VOLUME_H + BOTTOM;
  const step = innerW / CANDLES;
  const bodyW = Math.max(Math.min(step * 0.68, 16), 2);

  const { y, yVolume, ticks, volumeTicks } = useMemo(() => {
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const pad = (max - min) * 0.08;
    const y = scaleLinear().domain([min - pad, max + pad]).range([PRICE_H, 0]);
    const maxVolume = Math.max(...candles.map((c) => c.volume));
    const yVolume = scaleLinear().domain([0, maxVolume]).range([VOLUME_H, 0]).nice(3);
    return { y, yVolume, ticks: y.ticks(5), volumeTicks: yVolume.ticks(3).filter((t) => t > 0) };
  }, [candles, PRICE_H]);

  const last = candles[CANDLES - 1];
  const active = hover === null ? last : candles[hover];
  const change = active.close - active.open;
  const changePct = (change / active.open) * 100;
  const decimals = last.close < 10 ? (interval === "1D" || interval === "4H" ? 2 : 4) : 2;

  const onMove = useCallback(
    (event: React.PointerEvent) => {
      const node = frameRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const index = Math.floor((event.clientX - rect.left) / step);
      setHover(Math.min(CANDLES - 1, Math.max(0, index)));
      setPointerY(Math.min(PRICE_H, Math.max(0, event.clientY - rect.top)));
    },
    [step, PRICE_H],
  );

  const morph = reduceMotion ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT };
  const follow = reduceMotion ? { duration: 0 } : ({ type: "spring", stiffness: 800, damping: 50, mass: 0.3 } as const);
  const lastY = y(last.close);
  const volumeTop = PRICE_H + GAP;
  const tickIndexes = innerW < 520 ? [0, 24, CANDLES - 1] : [0, 12, 24, 36, CANDLES - 1];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="tablist" aria-label="Candle interval" className="flex">
          {INTERVALS.map((option) => {
            const selected = option === interval;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setHover(null);
                  setIntervalValue(option);
                }}
                className={`tap-target t-data-sm px-2 py-1 transition-colors ${selected ? "text-primary" : "text-secondary hover:text-primary"}`}
              >
                {option}
                {selected && (
                  <motion.span
                    layoutId="interval-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-accent"
                    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <dl className="t-data-sm flex flex-wrap gap-x-4 gap-y-1">
          {(
            [
              ["O", active.open],
              ["H", active.high],
              ["L", active.low],
              ["C", active.close],
            ] as const
          ).map(([key, value]) => (
            <div key={key} className="flex gap-1.5">
              <dt className="text-secondary">{key}</dt>
              <dd className="text-primary">{formatNumber(value, decimals)}</dd>
            </div>
          ))}
          <div className="flex gap-1.5">
            <dt className="sr-only">Change</dt>
            <dd className={change >= 0 ? "text-positive" : "text-negative"}>
              {change >= 0 ? "+" : ""}
              {formatNumber(change, decimals)} ({change >= 0 ? "+" : ""}
              {formatNumber(changePct, 2)}%)
            </dd>
          </div>
        </dl>
      </div>

      <div
        ref={frameRef}
        className="relative cursor-crosshair touch-pan-y select-none"
        style={{ height: HEIGHT }}
        role="img"
        aria-label={`BEAT/USDC ${interval} candles. Last close ${formatNumber(last.close, 4)}.`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <svg width={width} height={HEIGHT} className="block overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <motion.rect
                x={0}
                y={-8}
                height={HEIGHT}
                initial={{ width: reduceMotion ? innerW : 0 }}
                animate={{ width: entered || reduceMotion ? innerW : 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.1, ease: EASE_OUT }}
              />
            </clipPath>
          </defs>

          {ticks.map((tick) => (
            <g key={`${interval}-${tick}`}>
              <line x1={0} x2={innerW} y1={y(tick)} y2={y(tick)} stroke="var(--color-border-default)" />
              <text x={innerW + 8} y={y(tick)} dominantBaseline="middle" className="t-label-sm" fill="var(--color-text-secondary)">
                {formatNumber(tick, 2)}
              </text>
            </g>
          ))}
          <line x1={innerW} x2={innerW} y1={0} y2={volumeTop + VOLUME_H} stroke="var(--color-border-default)" />

          <text x={0} y={volumeTop - 16} className="t-label-sm" fill="var(--color-text-secondary)">
            VOLUME USDC
          </text>
          {volumeTicks.map((tick) => (
            <text key={`v-${interval}-${tick}`} x={innerW + 8} y={volumeTop + yVolume(tick)} dominantBaseline="middle" className="t-label-sm" fill="var(--color-text-secondary)">
              {tick}M
            </text>
          ))}
          <line x1={0} x2={innerW} y1={volumeTop + VOLUME_H} y2={volumeTop + VOLUME_H} stroke="var(--color-border-default)" />

          <g clipPath={`url(#${clipId})`}>
            {candles.map((candle, i) => {
              const up = candle.close >= candle.open;
              const color = up ? UP : DOWN;
              const cx = i * step + step / 2;
              const top = y(Math.max(candle.open, candle.close));
              const height = Math.max(Math.abs(y(candle.open) - y(candle.close)), 1);
              const dim = hover !== null && hover !== i;
              return (
                <motion.g key={i} initial={false} animate={{ opacity: dim ? 0.45 : 1 }} transition={{ duration: 0.15 }}>
                  <motion.line
                    x1={cx}
                    x2={cx}
                    initial={false}
                    animate={{ y1: y(candle.high), y2: y(candle.low), stroke: color }}
                    transition={morph}
                    strokeWidth={1}
                  />
                  <motion.rect x={cx - bodyW / 2} width={bodyW} initial={false} animate={{ y: top, height, fill: color }} transition={morph} />
                  <motion.rect
                    x={cx - bodyW / 2}
                    width={bodyW}
                    initial={false}
                    animate={{ y: volumeTop + yVolume(candle.volume), height: VOLUME_H - yVolume(candle.volume), fill: color }}
                    transition={morph}
                    opacity={0.45}
                  />
                </motion.g>
              );
            })}
          </g>

          {/* Last price marker */}
          <motion.g initial={false} animate={{ y: lastY, opacity: entered ? 1 : 0 }} transition={morph}>
            <line x1={0} x2={innerW} stroke={last.close >= last.open ? UP : DOWN} strokeDasharray="2 4" />
            <rect x={innerW + 2} y={-9} width={AXIS_W - 6} height={18} fill={last.close >= last.open ? UP : DOWN} />
            <text x={innerW + 8} dominantBaseline="middle" className="t-label-sm" fill="var(--color-text-on-accent)">
              {formatNumber(last.close, 2)}
            </text>
          </motion.g>

          {/* Crosshair */}
          <motion.g initial={false} animate={{ opacity: hover === null ? 0 : 1 }} transition={{ duration: 0.12 }}>
            <motion.line
              y1={0}
              y2={volumeTop + VOLUME_H}
              initial={false}
              animate={{ x1: (hover ?? CANDLES - 1) * step + step / 2, x2: (hover ?? CANDLES - 1) * step + step / 2 }}
              transition={follow}
              stroke="var(--color-border-strong)"
            />
            <motion.g initial={false} animate={{ y: pointerY }} transition={follow}>
              <line x1={0} x2={innerW} stroke="var(--color-border-strong)" strokeDasharray="2 4" />
              <rect x={innerW + 2} y={-9} width={AXIS_W - 6} height={18} fill="var(--color-bg-field)" />
              <text x={innerW + 8} dominantBaseline="middle" className="t-label-sm" fill="var(--color-text-primary)">
                {formatNumber(y.invert(pointerY), 2)}
              </text>
            </motion.g>
          </motion.g>

          {tickIndexes.map((index, position) => (
            <text
              key={position}
              x={index * step + step / 2}
              y={volumeTop + VOLUME_H + 20}
              textAnchor={position === 0 ? "start" : position === tickIndexes.length - 1 ? "end" : "middle"}
              className="t-label-sm"
              fill="var(--color-text-secondary)"
            >
              {formatCandleTick(candles[index].t, interval)}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
