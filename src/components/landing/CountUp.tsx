"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

type Props = { value: number; decimals?: number; prefix?: string };

/** Counts from zero the first time it scrolls into view. Renders the final value on the server. */
export function CountUp({ value, decimals = 2, prefix = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion() ?? false;
  const armed = useRef(false);
  const format = (n: number) => `${prefix}${n.toFixed(decimals)}`;

  useEffect(() => {
    const node = ref.current;
    if (!node || reduceMotion) return;
    // Only reset numbers that are still below the fold, so nothing visible jumps.
    if (node.getBoundingClientRect().top > window.innerHeight) {
      armed.current = true;
      node.textContent = format(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView || !armed.current) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = format(latest);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  return <span ref={ref}>{format(value)}</span>;
}
