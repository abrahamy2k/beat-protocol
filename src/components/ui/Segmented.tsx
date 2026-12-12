"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";

type Props<T extends string> = { options: readonly T[]; value: T; onChange: (value: T) => void; label: string };

export function Segmented<T extends string>({ options, value, onChange, label }: Props<T>) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  return (
    <div role="tablist" aria-label={label} className="flex h-10 rounded-sm bg-raised p-0.5">
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option)}
            className={`tap-target t-label-md flex-1 rounded-xs transition-colors ${selected ? "text-on-accent" : "text-primary hover:text-secondary"}`}
          >
            {selected && (
              <motion.span
                layoutId={`segmented-${id}`}
                className="absolute inset-0 rounded-xs bg-primary"
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
