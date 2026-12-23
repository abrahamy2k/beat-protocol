"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { extent } from "d3-array";
import { scaleLinear } from "d3-scale";
import { area, line } from "d3-shape";
import { AnimatePresence, animate, motion, useAnimationControls, useMotionValue, useMotionValueEvent, type Transition } from "motion/react";
import { PulseDots } from "@/components/ui/PulseDots";
import { RefreshIcon } from "@/components/ui/icons";
import { formatNumber, splitDecimals } from "@/lib/format";
import {
  HISTORY_POINTS,
  NET_WORTH_TIMEFRAMES,
  formatHistoryMoment,
  formatHistoryTick,
  includesDeposits,
  netWorthLabel,
  netWorthSeries,
  type NetWorthTimeframe,
} from "@/lib/portfolio";
import { useReducedMotion } from "@/lib/use-media-query";

const HEIGHT = 200;
const MARGIN = { top: 12, right: 64, bottom: 28, left: 0 };
const LAST = HISTORY_POINTS - 1;
const TICKS_WIDE = [0, 18, 36, 54, LAST];
const TICKS_NARROW = [0, 36, LAST];
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const MORPH = { duration: 0.7, ease: EASE_OUT };
const FOLLOW = { type: "spring", stiffness: 700, damping: 46, mass: 0.35 } as const;

/** One heartbeat: a strong ring, a softer echo, then stillness. */
const BEAT = { scale: [1, 3.2, 1, 2.4, 1], opacity: [0.5, 0, 0.35, 0, 0] };
const BEAT_TIMING: Transition = { duration: 1.1, times: [0, 0.32, 0.36, 0.7, 1], ease: "easeOut" };

function usd(value: number) {
  const [int, dec] = splitDecimals(value);
  return [`$${int}`, dec] as const;
}

function compactUsd(value: number) {
  return value >= 1000 ? `$${formatNumber(value / 1000, 1)}K` : `$${formatNumber(value, 0)}`;
}

type Props = {
  total: number;
  /** Goes up every time balances are read again. Each change makes the live point beat once. */
  pulse: number;
  refreshing: boolean;
  onRefresh: () => void;
};

/**
 * Net worth over time. The line is the wallet's pulse: its live point rests, and beats once
 * each time the balances refresh.
 */
export function NetWorthChart({ total, pulse, refreshing, onRefresh }: Props) {
  const reduceMotion = useReducedMotion();
  const clipId = useId();
  const fillId = useId();
  const [tf, setTf] = useState<NetWorthTimeframe>("1M");
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(718);
  const [entered, setEntered] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const intRef = useRef<HTMLSpanElement>(null);
  const decRef = useRef<HTMLSpanElement>(null);
  const ring = useAnimationControls();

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

  // The beat. First paint waits for the line to finish drawing, a refresh beats at once.
  const beatCount = useRef(0);
  useEffect(() => {
    if (reduceMotion || !entered) return;
    const first = beatCount.current === 0;
    beatCount.current += 1;
    const id = window.setTimeout(() => void ring.start({ ...BEAT, transition: BEAT_TIMING }), first ? 1150 : 0);
    return () => window.clearTimeout(id);
  }, [pulse, entered, reduceMotion, ring]);

  const data = useMemo(() => netWorthSeries(tf, total), [tf, total]);
  const innerW = Math.max(width - MARGIN.left - MARGIN.right, 120);
  const innerH = HEIGHT - MARGIN.top - MARGIN.bottom;

  const { x, y, linePath, areaPath, ticks } = useMemo(() => {
    const [min = 0, max = 1] = extent(data, (d) => d.v);
    const pad = (max - min) * 0.18 || Math.max(max * 0.01, 1);
    const x = scaleLinear().domain([0, LAST]).range([0, innerW]);
    const y = scaleLinear().domain([Math.max(min - pad, 0), max + pad]).range([innerH, 0]);
    const linePath = line<(typeof data)[number]>()
      .x((_, i) => x(i))
      .y((d) => y(d.v))(data) as string;
    const areaPath = area<(typeof data)[number]>()
      .x((_, i) => x(i))
      .y0(innerH)
      .y1((d) => y(d.v))(data) as string;
    return { x, y, linePath, areaPath, ticks: y.ticks(4) };
  }, [data, innerW, innerH]);

  const first = data[0];
  const last = data[LAST];
  const scrubbing = hover !== null;
  const active = scrubbing ? data[hover] : last;
  const delta = active.v - first.v;
  const change = first.v > 0 ? (delta / first.v) * 100 : 0;
  const up = delta >= 0;

  // The big number counts to its new value. While scrubbing it follows the pointer with no lag.
  const value = useMotionValue(last.v);
  useEffect(() => {
    const controls = animate(value, active.v, { duration: reduceMotion || scrubbing ? 0 : 0.7, ease: EASE_OUT });
    return () => controls.stop();
  }, [active.v, value, reduceMotion, scrubbing]);
  useMotionValueEvent(value, "change", (v) => {
    const [int, dec] = usd(v);
    if (intRef.current) intRef.current.textContent = int;
    if (decRef.current) decRef.current.textContent = dec;
  });

  const indexFromPointer = useCallback(
    (clientX: number) => {
      const node = frameRef.current;
      if (!node) return null;
      const px = clientX - node.getBoundingClientRect().left - MARGIN.left;
      return Math.min(LAST, Math.max(0, Math.round(x.invert(px))));
    },
    [x],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 8 : 1;
    if (event.key === "ArrowLeft") setHover((i) => Math.max(0, (i ?? LAST) - step));
    else if (event.key === "ArrowRight") setHover((i) => Math.min(LAST, (i ?? LAST) + step));
    else if (event.key === "Home") setHover(0);
    else if (event.key === "End") setHover(LAST);
    else if (event.key === "Escape") setHover(null);
    else return;
    event.preventDefault();
  };

  const [startInt, startDec] = usd(last.v);
  const tickIndexes = innerW < 440 ? TICKS_NARROW : TICKS_WIDE;
  const cx = x(hover ?? LAST);
  const cy = y(active.v);
  const tooltipWidth = 156;
  const tooltipX = Math.min(Math.max(cx - tooltipWidth / 2, 0), innerW - tooltipWidth);
  const tooltipY = Math.max(cy + MARGIN.top - 40, 0);
  const morph = reduceMotion ? { duration: 0 } : MORPH;
  const follow = reduceMotion ? { duration: 0 } : FOLLOW;
  const deposits = includesDeposits(tf);

  return (
    <figure className="flex flex-col gap-6 rounded-lg bg-surface p-4 sm:p-6">
      <figcaption className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <span className="t-label-sm text-secondary">Net worth</span>
          <p className="t-data-xl text-primary">
            <span ref={intRef}>{startInt}</span>
            <span ref={decRef} className="text-secondary">
              {startDec}
            </span>
          </p>
          <p className="t-data-sm flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className={up ? "text-positive" : "text-negative"}>
              {up ? "+" : "−"}${formatNumber(Math.abs(delta))} ({up ? "+" : "−"}
              {formatNumber(Math.abs(change))}%)
            </span>
            <span className="text-secondary">{scrubbing ? formatHistoryMoment(active.t, tf) : netWorthLabel(tf)}</span>
            {deposits && !scrubbing && <span className="text-secondary">(includes deposits)</span>}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div role="tablist" aria-label="Timeframe" className="flex border-b border-line">
            {NET_WORTH_TIMEFRAMES.map((option) => {
              const selected = option === tf;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setHover(null);
                    setTf(option);
                  }}
                  className={`tap-target t-label-sm px-2 pb-2 pt-1 transition-colors ${selected ? "text-primary" : "text-secondary hover:text-primary"}`}
                >
                  {option}
                  {selected && (
                    <motion.span
                      layoutId="net-worth-timeframe"
                      className="absolute inset-x-0 -bottom-px h-0.5 bg-accent"
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-busy={refreshing}
            className="tap-target t-label-sm flex h-8 items-center gap-2 rounded-sm bg-raised px-3 text-primary transition-colors hover:bg-field disabled:text-secondary"
          >
            {refreshing ? <PulseDots /> : <RefreshIcon size={14} />}
            {refreshing ? "Reading" : "Refresh"}
          </button>
        </div>
      </figcaption>

      <div
        ref={frameRef}
        className="relative cursor-crosshair touch-pan-y select-none rounded-sm outline-offset-4"
        style={{ height: HEIGHT }}
        tabIndex={0}
        role="slider"
        aria-label={`Net worth, ${netWorthLabel(tf).toLowerCase()}. Use the arrow keys to read values.`}
        aria-valuemin={0}
        aria-valuemax={LAST}
        aria-valuenow={hover ?? LAST}
        aria-valuetext={`${usd(active.v).join("")} on ${formatHistoryMoment(active.t, tf)}`}
        onKeyDown={onKeyDown}
        onBlur={() => setHover(null)}
        onPointerMove={(event) => setHover(indexFromPointer(event.clientX))}
        onPointerDown={(event) => setHover(indexFromPointer(event.clientX))}
        onPointerLeave={() => setHover(null)}
      >
        <svg width={width} height={HEIGHT} className="block overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent-primary)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--color-accent-primary)" stopOpacity="0" />
            </linearGradient>
            <clipPath id={clipId}>
              <motion.rect
                x={-8}
                y={-MARGIN.top}
                height={HEIGHT}
                initial={{ width: reduceMotion ? innerW + 16 : 0 }}
                animate={{ width: entered || reduceMotion ? innerW + 16 : 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.1, ease: EASE_OUT }}
              />
            </clipPath>
          </defs>

          <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
            <AnimatePresence initial={false}>
              {ticks.map((tick) => (
                <motion.g
                  key={`${tf}-${tick}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.3 }}
                >
                  <line x1={0} x2={innerW} y1={y(tick)} y2={y(tick)} stroke="var(--color-border-default)" strokeDasharray="2 4" />
                  <text x={innerW + 12} y={y(tick)} dominantBaseline="middle" className="t-label-sm" fill="var(--color-text-secondary)">
                    {compactUsd(tick)}
                  </text>
                </motion.g>
              ))}
            </AnimatePresence>

            <g clipPath={`url(#${clipId})`}>
              <motion.path d={areaPath} initial={false} animate={{ d: areaPath }} transition={morph} fill={`url(#${fillId})`} />
              <motion.path
                d={linePath}
                initial={false}
                animate={{ d: linePath }}
                transition={morph}
                fill="none"
                stroke="var(--color-accent-primary)"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>

            {/* Live point. Still by default, one beat per refresh. */}
            <motion.g
              initial={false}
              animate={{ x: x(LAST), y: y(last.v), opacity: entered && !scrubbing ? 1 : 0 }}
              transition={{ ...morph, opacity: { duration: 0.2, delay: entered && !scrubbing && !reduceMotion ? 0.9 : 0 } }}
            >
              <motion.circle r={5} fill="var(--color-accent-primary)" initial={{ scale: 1, opacity: 0 }} animate={ring} />
              <circle r={4} fill="var(--color-accent-primary)" stroke="var(--color-bg-surface)" strokeWidth={2} />
            </motion.g>

            <motion.g initial={false} animate={{ x: cx, opacity: scrubbing ? 1 : 0 }} transition={{ x: follow, opacity: { duration: 0.12 } }}>
              <line y1={0} y2={innerH} stroke="var(--color-border-strong)" strokeWidth={1} />
              <motion.circle
                r={5}
                initial={false}
                animate={{ cy }}
                transition={follow}
                fill="var(--color-bg-surface)"
                stroke="var(--color-accent-primary)"
                strokeWidth={2}
              />
            </motion.g>

            {tickIndexes.map((index, position) => (
              <text
                key={position}
                x={x(index)}
                y={innerH + 20}
                textAnchor={position === 0 ? "start" : position === tickIndexes.length - 1 ? "end" : "middle"}
                className="t-label-sm"
                fill="var(--color-text-secondary)"
              >
                {formatHistoryTick(data[index].t, tf)}
              </text>
            ))}
          </g>
        </svg>

        <AnimatePresence>
          {scrubbing && (
            <motion.div
              key="tooltip"
              className="t-data-sm pointer-events-none absolute left-0 top-0 flex items-center justify-center gap-2 rounded-xs bg-field px-2 py-1 text-primary"
              style={{ width: tooltipWidth }}
              initial={{ opacity: 0, x: tooltipX, y: tooltipY }}
              animate={{ opacity: 1, x: tooltipX, y: tooltipY }}
              exit={{ opacity: 0 }}
              transition={{ x: follow, y: follow, opacity: { duration: 0.12 } }}
            >
              <span>{usd(active.v).join("")}</span>
              <span className="text-secondary">{formatHistoryTick(active.t, tf)}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </figure>
  );
}
