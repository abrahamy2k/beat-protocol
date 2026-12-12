"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { extent } from "d3-array";
import { scaleLinear } from "d3-scale";
import { area, line } from "d3-shape";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";
import {
  POINTS,
  TIMEFRAMES,
  formatMoment,
  formatTick,
  getSeries,
  splitUsd,
  timeframeLabel,
  type Timeframe,
} from "@/lib/share-price";

const HEIGHT = 240;
const MARGIN = { top: 12, right: 56, bottom: 28, left: 0 };
const TICKS_WIDE = [0, 24, 48, 71, POINTS - 1];
const TICKS_NARROW = [0, 48, POINTS - 1];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const MORPH = { duration: 0.7, ease: EASE_OUT };
const FOLLOW = { type: "spring", stiffness: 700, damping: 46, mass: 0.35 } as const;

type Props = {
  title?: string;
  initialTimeframe?: Timeframe;
};

export function SharePriceChart({ title = "TIER share price", initialTimeframe = "1M" }: Props) {
  const reduceMotion = useReducedMotion();
  const clipId = useId();
  const fillId = useId();

  const [tf, setTf] = useState<Timeframe>(initialTimeframe);
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(718);
  const [entered, setEntered] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const intRef = useRef<HTMLSpanElement>(null);
  const decRef = useRef<HTMLSpanElement>(null);

  // Track the container width so the chart is fluid.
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

  const data = useMemo(() => getSeries(tf), [tf]);
  const innerW = Math.max(width - MARGIN.left - MARGIN.right, 120);
  const innerH = HEIGHT - MARGIN.top - MARGIN.bottom;

  const { x, y, linePath, areaPath, ticks } = useMemo(() => {
    const [min = 0, max = 1] = extent(data, (d) => d.v);
    const pad = (max - min) * 0.18 || 0.01;
    const x = scaleLinear().domain([0, POINTS - 1]).range([0, innerW]);
    const y = scaleLinear().domain([min - pad, max + pad]).range([innerH, 0]);
    const linePath = line<(typeof data)[number]>()
      .x((_, i) => x(i))
      .y((d) => y(d.v))(data) as string;
    const areaPath = area<(typeof data)[number]>()
      .x((_, i) => x(i))
      .y0(innerH)
      .y1((d) => y(d.v))(data) as string;
    return { x, y, linePath, areaPath, ticks: y.ticks(4) };
  }, [data, innerW, innerH]);

  const tickIndexes = innerW < 440 ? TICKS_NARROW : TICKS_WIDE;
  const first = data[0];
  const last = data[POINTS - 1];
  const active = hover === null ? last : data[hover];
  const change = ((active.v - first.v) / first.v) * 100;
  const up = change >= 0;

  // The big number counts instead of jumping. While scrubbing it follows the pointer with no lag.
  const price = useMotionValue(last.v);
  const scrubbing = hover !== null;
  useEffect(() => {
    const controls = animate(price, active.v, {
      duration: reduceMotion || scrubbing ? 0 : 0.7,
      ease: EASE_OUT,
    });
    return () => controls.stop();
  }, [active.v, price, reduceMotion, scrubbing]);
  useMotionValueEvent(price, "change", (value) => {
    const [int, dec] = splitUsd(value);
    if (intRef.current) intRef.current.textContent = int;
    if (decRef.current) decRef.current.textContent = dec;
  });

  // First paint: start the count from the left edge of the curve, in step with the line draw.
  useEffect(() => {
    if (reduceMotion) return;
    price.set(first.v);
    const controls = animate(price, last.v, { duration: 1.2, ease: EASE_OUT });
    return () => controls.stop();
    // Runs once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const indexFromPointer = useCallback(
    (clientX: number) => {
      const node = frameRef.current;
      if (!node) return null;
      const px = clientX - node.getBoundingClientRect().left - MARGIN.left;
      return Math.min(POINTS - 1, Math.max(0, Math.round(x.invert(px))));
    },
    [x],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 8 : 1;
    if (event.key === "ArrowLeft") setHover((i) => Math.max(0, (i ?? POINTS - 1) - step));
    else if (event.key === "ArrowRight") setHover((i) => Math.min(POINTS - 1, (i ?? POINTS - 1) + step));
    else if (event.key === "Home") setHover(0);
    else if (event.key === "End") setHover(POINTS - 1);
    else if (event.key === "Escape") setHover(null);
    else return;
    event.preventDefault();
  };

  const [startInt, startDec] = splitUsd(last.v);
  const cx = x(hover ?? POINTS - 1);
  const cy = y(active.v);
  const tooltipWidth = 132;
  const tooltipX = Math.min(Math.max(cx - tooltipWidth / 2, 0), innerW - tooltipWidth);
  const tooltipY = Math.max(cy + MARGIN.top - 40, 0);
  const morph = reduceMotion ? { duration: 0 } : MORPH;
  const follow = reduceMotion ? { duration: 0 } : FOLLOW;

  return (
    <figure className="flex flex-col gap-6 rounded-lg bg-surface p-6">
      <figcaption className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="t-label-sm text-secondary">{title}</span>
          <div className="flex items-baseline gap-3">
            <p className="t-data-xl text-primary" aria-live="off">
              <span ref={intRef}>{startInt}</span>
              <span ref={decRef} className="text-secondary">
                {startDec}
              </span>
            </p>
            <p className="t-data-sm flex items-baseline gap-2">
              <span className={up ? "text-positive" : "text-negative"}>
                {up ? "+" : ""}
                {change.toFixed(2)}%
              </span>
              <span className="text-tertiary">
                {scrubbing ? formatMoment(active.t, tf) : timeframeLabel(tf)}
              </span>
            </p>
          </div>
        </div>

        <div role="tablist" aria-label="Timeframe" className="flex border-b border-line">
          {TIMEFRAMES.map((option) => {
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
                className={`tap-target t-label-sm px-2 pb-2 pt-1 transition-colors ${
                  selected ? "text-primary" : "text-secondary hover:text-primary"
                }`}
              >
                {option}
                {selected && (
                  <motion.span
                    layoutId="timeframe-underline"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-accent"
                    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </figcaption>

      <div
        ref={frameRef}
        className="relative cursor-crosshair touch-pan-y select-none rounded-sm outline-offset-4"
        style={{ height: HEIGHT }}
        tabIndex={0}
        role="slider"
        aria-label={`${title}, ${timeframeLabel(tf).toLowerCase()}. Use the arrow keys to read values.`}
        aria-valuemin={0}
        aria-valuemax={POINTS - 1}
        aria-valuenow={hover ?? POINTS - 1}
        aria-valuetext={`${splitUsd(active.v).join("")} on ${formatMoment(active.t, tf)}`}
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
            {/* The line is revealed left to right on first paint. */}
            <clipPath id={clipId}>
              <motion.rect
                x={-8}
                y={-MARGIN.top}
                height={HEIGHT}
                initial={{ width: reduceMotion ? innerW + 16 : 0 }}
                animate={{ width: entered || reduceMotion ? innerW + 16 : 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.2, ease: EASE_OUT }}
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
                  <text
                    x={innerW + 12}
                    y={y(tick)}
                    dominantBaseline="middle"
                    className="t-label-sm"
                    fill="var(--color-text-tertiary)"
                  >
                    {`$${tick.toFixed(2)}`}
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

            {/* Live point. It beats twice, then rests. */}
            <motion.g
              initial={false}
              animate={{ x: x(POINTS - 1), y: y(last.v), opacity: entered && !scrubbing ? 1 : 0 }}
              transition={{ ...morph, opacity: { duration: 0.2, delay: entered && !scrubbing && !reduceMotion ? 0.15 : 0 } }}
            >
              {!reduceMotion && (
                <motion.circle
                  r={5}
                  fill="var(--color-accent-primary)"
                  animate={{ scale: [1, 3, 1, 2.4, 1], opacity: [0.45, 0, 0.35, 0, 0] }}
                  transition={{ duration: 1.5, times: [0, 0.28, 0.32, 0.6, 1], repeat: Infinity, repeatDelay: 0.9, ease: "easeOut" }}
                />
              )}
              <circle r={4} fill="var(--color-accent-primary)" stroke="var(--color-bg-surface)" strokeWidth={2} />
            </motion.g>

            {/* Crosshair. It trails the pointer on a short spring so it feels held, not snapped. */}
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
                fill="var(--color-text-tertiary)"
              >
                {formatTick(data[index].t, tf)}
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
              <span>{splitUsd(active.v, 4).join("")}</span>
              <span className="text-secondary">{formatTick(active.t, tf)}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </figure>
  );
}
