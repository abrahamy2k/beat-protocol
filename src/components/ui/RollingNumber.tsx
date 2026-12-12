"use client";

import { useEffect, useRef } from "react";
import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";
import { splitDecimals } from "@/lib/format";

type Props = {
  value: number;
  decimals?: number;
  prefix?: string;
  /** Seconds. The number counts to the new value instead of jumping. */
  duration?: number;
  className?: string;
  dimClassName?: string;
};

export function RollingNumber({ value, decimals = 2, prefix = "", duration = 0.45, className, dimClassName = "text-secondary" }: Props) {
  const reduceMotion = useReducedMotion();
  const motionValue = useMotionValue(value);
  const intRef = useRef<HTMLSpanElement>(null);
  const decRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(motionValue, value, { duration: reduceMotion ? 0 : duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [value, motionValue, duration, reduceMotion]);

  useMotionValueEvent(motionValue, "change", (latest) => {
    const [int, dec] = splitDecimals(latest, decimals);
    if (intRef.current) intRef.current.textContent = `${prefix}${int}`;
    if (decRef.current) decRef.current.textContent = dec;
  });

  const [int, dec] = splitDecimals(value, decimals);
  return (
    <span className={className}>
      <span ref={intRef}>{`${prefix}${int}`}</span>
      <span ref={decRef} className={dimClassName}>
        {dec}
      </span>
    </span>
  );
}
