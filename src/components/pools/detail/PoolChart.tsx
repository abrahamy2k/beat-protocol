"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { max } from "d3-array";
import { scaleBand, scaleLinear } from "d3-scale";
import { area, line } from "d3-shape";
import { motion } from "motion/react";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { useReducedMotion } from "@/lib/use-media-query";
import { axisUsd, formatDate } from "@/lib/pool-format";
import { formatUsd } from "@/lib/format";
import {
  POOL_METRICS,
  POOL_TIMEFRAMES,
  getPoolSeries,
  seriesHeadline,
  timeframeSpan,
  timeframeStep,
  type PoolMetric,
  type PoolTimeframe,
} from "@/lib/pools";
import { usePool } from "./PoolContext";

const HEIGHT = 240;
const MARGIN = { top: 16, right: 56, bottom: 28, left: 0 };
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const DAY_LABEL = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });

const CAPTION: Record<PoolMetric, string> = {
  TVL: "Total value locked",
  Volume: "Swap volume",
  Fees: "Fees paid to liquidity providers",
};

type TabsProps<T extends string> = { label: string; options: readonly T[]; value: T; onChange: (value: T) => void; group: string };

/** Underlined tabs, the same as the share price chart's timeframes. */
function UnderlineTabs<T extends string>({ label, options, value, onChange, group }: TabsProps<T>) {
  const reduceMotion = useReducedMotion();
  return (
    <div role="tablist" aria-label={label} className="flex border-b border-line">
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option)}
            className={`tap-target t-label-sm px-2 pb-2 pt-1 transition-colors ${selected ? "text-primary" : "text-secondary hover:text-primary"}`}
          >
            {option}
            {selected && (
              <motion.span
                layoutId={group}
                className="absolute inset-x-0 -bottom-px h-0.5 bg-accent"
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * TVL, volume and fees for one pool. TVL is a level, drawn as a line. Volume and fees are flows,
 * drawn as bars per day or per week. The latest point beats, like every live value in the product.
 */
export function PoolChart() {
  const { pool } = usePool();
  const reduceMotion = useReducedMotion();
  const fillId = useId();
  const tabsId = useId();
  const [metric, setMetric] = useState<PoolMetric>("TVL");
  const [tf, setTf] = useState<PoolTimeframe>("1M");
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(718);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // History is drawn from the pool as it opened, then the latest TVL follows live adds and removes.
  const data = useMemo(() => {
    const series = getPoolSeries(pool, metric, tf);
    if (metric !== "TVL") return series;
    return series.map((point, i) => (i === series.length - 1 ? { ...point, v: pool.tvlUsd } : point));
  }, [pool, metric, tf]);

  const count = data.length;
  const innerW = Math.max(width - MARGIN.left - MARGIN.right, 120);
  const innerH = HEIGHT - MARGIN.top - MARGIN.bottom;
  const bars = metric !== "TVL";

  const geometry = useMemo(() => {
    const top = max(data, (d) => d.v) ?? 1;
    const bottom = Math.min(...data.map((d) => d.v));
    // Bars start at zero. The TVL line gets a little room above and below its range.
    const pad = (top - bottom) * 0.25 || top * 0.02;
    const y = bars
      ? scaleLinear().domain([0, top * 1.08]).range([innerH, 0]).nice(4)
      : scaleLinear().domain([bottom - pad, top + pad]).range([innerH, 0]);
    const band = scaleBand<number>().domain(data.map((_, i) => i)).range([0, innerW]).padding(count > 30 ? 0.3 : 0.24);
    const center = (i: number) => (band(i) ?? 0) + band.bandwidth() / 2;
    const linePath = line<(typeof data)[number]>().x((_, i) => center(i)).y((d) => y(d.v))(data) ?? "";
    const areaPath = area<(typeof data)[number]>().x((_, i) => center(i)).y0(innerH).y1((d) => y(d.v))(data) ?? "";
    return { y, band, center, linePath, areaPath, ticks: y.ticks(4) };
  }, [data, bars, innerW, innerH, count]);

  const { y, band, center, linePath, areaPath, ticks } = geometry;
  const scrubbing = hover !== null;
  const activeIndex = hover ?? count - 1;
  const active = data[activeIndex];
  const headline = scrubbing ? active.v : seriesHeadline(data, metric);
  const step = timeframeStep(tf);
  const context = scrubbing
    ? step === "day"
      ? formatDate(active.t)
      : `Week to ${formatDate(active.t)}`
    : metric === "TVL"
      ? "Now"
      : timeframeSpan(tf);
  const tickIndexes = innerW < 440 ? [0, Math.floor((count - 1) / 2), count - 1] : [0, Math.round((count - 1) / 3), Math.round(((count - 1) * 2) / 3), count - 1];

  function indexFromPointer(clientX: number) {
    const node = frameRef.current;
    if (!node) return null;
    const px = clientX - node.getBoundingClientRect().left - MARGIN.left;
    const index = Math.floor((px / innerW) * count);
    return Math.min(count - 1, Math.max(0, index));
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const jump = event.shiftKey ? 7 : 1;
    if (event.key === "ArrowLeft") setHover((i) => Math.max(0, (i ?? count - 1) - jump));
    else if (event.key === "ArrowRight") setHover((i) => Math.min(count - 1, (i ?? count - 1) + jump));
    else if (event.key === "Home") setHover(0);
    else if (event.key === "End") setHover(count - 1);
    else if (event.key === "Escape") setHover(null);
    else return;
    event.preventDefault();
  }

  const lastX = center(count - 1);
  const lastY = y(data[count - 1].v);
  const tooltipWidth = 150;
  const cx = center(activeIndex);
  const tooltipX = Math.min(Math.max(cx - tooltipWidth / 2, 0), innerW - tooltipWidth);
  const grow = reduceMotion ? { duration: 0 } : { duration: 0.55, ease: EASE_OUT };

  return (
    <figure className="flex flex-col gap-6 rounded-lg bg-surface p-4 sm:p-6">
      <figcaption className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <UnderlineTabs label="Chart metric" options={POOL_METRICS} value={metric} onChange={(m) => { setHover(null); setMetric(m); }} group={`${tabsId}-metric`} />
          <UnderlineTabs label="Timeframe" options={POOL_TIMEFRAMES} value={tf} onChange={(t) => { setHover(null); setTf(t); }} group={`${tabsId}-tf`} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="t-label-sm text-secondary">{CAPTION[metric]}</span>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <RollingNumber value={headline} prefix="$" duration={scrubbing ? 0 : 0.6} className="t-data-xl text-primary" />
            <span className="t-data-sm text-tertiary">{context}</span>
          </div>
        </div>
      </figcaption>

      <div
        ref={frameRef}
        className="relative cursor-crosshair touch-pan-y select-none rounded-sm outline-offset-4"
        style={{ height: HEIGHT }}
        tabIndex={0}
        role="slider"
        aria-label={`${CAPTION[metric]}, ${timeframeSpan(tf).toLowerCase()}. Use the arrow keys to read values.`}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={activeIndex}
        aria-valuetext={`${formatUsd(active.v)}, ${step === "day" ? formatDate(active.t) : `week to ${formatDate(active.t)}`}`}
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
          </defs>
          <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
            {ticks.map((tick) => (
              <g key={`${metric}-${tf}-${tick}`}>
                <line x1={0} x2={innerW} y1={y(tick)} y2={y(tick)} stroke="var(--color-border-default)" strokeDasharray="2 4" />
                <text x={innerW + 12} y={y(tick)} dominantBaseline="middle" className="t-label-sm" fill="var(--color-text-tertiary)">
                  {axisUsd(tick)}
                </text>
              </g>
            ))}

            {bars ? (
              <g key={`${metric}-${tf}`}>
                {data.map((d, i) => {
                  const h = innerH - y(d.v);
                  const isLast = i === count - 1;
                  const lit = scrubbing ? i === hover : isLast;
                  return (
                    <motion.rect
                      key={i}
                      x={band(i)}
                      width={band.bandwidth()}
                      rx={1}
                      fill="var(--color-accent-primary)"
                      initial={{ y: innerH, height: 0 }}
                      animate={{ y: y(d.v), height: Math.max(h, 1), opacity: lit ? 1 : 0.42 }}
                      transition={{ ...grow, delay: reduceMotion ? 0 : (i / count) * 0.25, opacity: { duration: 0.12 } }}
                    />
                  );
                })}
              </g>
            ) : (
              <g key={`tvl-${tf}`}>
                <motion.path
                  d={areaPath}
                  fill={`url(#${fillId})`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={grow}
                />
                <motion.path
                  d={linePath}
                  fill="none"
                  stroke="var(--color-accent-primary)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={{ pathLength: reduceMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT }}
                />
              </g>
            )}

            {/* Live point. It beats twice, then rests, like the share price chart. */}
            <g transform={`translate(${lastX},${bars ? lastY - 8 : lastY})`} opacity={scrubbing ? 0 : 1}>
              {!reduceMotion && (
                <motion.circle
                  r={5}
                  fill="var(--color-accent-primary)"
                  animate={{ scale: [1, 3, 1, 2.4, 1], opacity: [0.45, 0, 0.35, 0, 0] }}
                  transition={{ duration: 1.5, times: [0, 0.28, 0.32, 0.6, 1], repeat: Infinity, repeatDelay: 0.9, ease: "easeOut" }}
                />
              )}
              <circle r={4} fill="var(--color-accent-primary)" stroke="var(--color-bg-surface)" strokeWidth={2} />
            </g>

            {scrubbing && !bars && (
              <g transform={`translate(${cx},0)`}>
                <line y1={0} y2={innerH} stroke="var(--color-border-strong)" strokeWidth={1} />
                <circle cy={y(active.v)} r={5} fill="var(--color-bg-surface)" stroke="var(--color-accent-primary)" strokeWidth={2} />
              </g>
            )}

            {tickIndexes.map((index, position) => (
              <text
                key={position}
                x={center(index)}
                y={innerH + 20}
                textAnchor={position === 0 ? "start" : position === tickIndexes.length - 1 ? "end" : "middle"}
                className="t-label-sm"
                fill="var(--color-text-tertiary)"
              >
                {DAY_LABEL.format(data[index].t)}
              </text>
            ))}
          </g>
        </svg>

        {scrubbing && (
          <div
            className="t-data-sm pointer-events-none absolute left-0 top-0 flex items-center justify-center gap-2 rounded-xs bg-field px-2 py-1 text-primary"
            style={{ width: tooltipWidth, transform: `translateX(${tooltipX}px)` }}
          >
            <span>{axisUsd(active.v)}</span>
            <span className="text-secondary">{DAY_LABEL.format(active.t)}</span>
          </div>
        )}
      </div>
    </figure>
  );
}
