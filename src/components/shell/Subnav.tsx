"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string };

/** Section list for long detail pages. Highlights the section in view. */
export function Subnav({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-96px 0px -60% 0px" },
    );
    for (const item of items) {
      const node = document.getElementById(item.id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-0 hidden h-dvh w-[150px] shrink-0 flex-col border-r border-line pt-12 xl:flex">
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={selected ? "location" : undefined}
            className={`t-body-sm border-l-2 px-3 py-3 transition-colors ${
              selected ? "border-accent text-primary" : "border-transparent text-secondary hover:text-primary"
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
