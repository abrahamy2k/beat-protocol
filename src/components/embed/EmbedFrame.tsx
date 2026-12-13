"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** Sent with every height message so the host page knows which iframe to size. */
  id: "deposit" | "stake" | "swap";
  children: ReactNode;
};

/**
 * Holds one action panel for an iframe on another site. The column is as wide
 * as the panel is in the app, and the host page is told its height so the
 * iframe can fit the content.
 */
export function EmbedFrame({ id, children }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    // Opened directly, there is no host page to tell.
    if (!root || window.parent === window) return;
    const post = () => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      window.parent.postMessage({ type: "beat-embed-height", id, height }, "*");
    };
    post();
    const observer = new ResizeObserver(post);
    observer.observe(root);
    return () => observer.disconnect();
  }, [id]);

  return (
    <main ref={ref} className="mx-auto w-full max-w-[392px] p-4">
      {children}
    </main>
  );
}
