"use client";

import { useEffect } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/use-media-query";

/** The BEAT coin. Floats on its own and leans toward the pointer. */
export function Coin() {
  const reduceMotion = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 14 });
  const sy = useSpring(py, { stiffness: 60, damping: 14 });
  const rotateY = useTransform(sx, [-1, 1], [-14, 14]);
  const rotateX = useTransform(sy, [-1, 1], [10, -10]);

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      px.set((event.clientX / window.innerWidth) * 2 - 1);
      py.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [px, py, reduceMotion]);

  return (
    <div className="fade-up [animation-delay:250ms]" style={{ perspective: 900 }}>
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -12, 0], rotateZ: [0, -3, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.div style={{ rotateX, rotateY }}>
          <Image src="/beat-coin.webp" alt="" width={880} height={880} priority sizes="(min-width: 1024px) 25vw, 180px" className="h-auto w-full select-none" draggable={false} />
        </motion.div>
      </motion.div>
    </div>
  );
}
