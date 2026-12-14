"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/ui/icons";
import { NetworkBadge } from "@/components/ui/NetworkBadge";
import { formatPercent } from "@/lib/format";
import { NETWORKS, type Network, type NetworkId } from "@/lib/staking";

type Props = {
  value: Network;
  onChange: (id: NetworkId) => void;
  disabled?: boolean;
  /** Networks to offer. Defaults to every staking network. */
  networks?: Network[];
  /** Show each network's Est. APY. Off where the rate does not depend on the network. */
  showApy?: boolean;
  /** One line under the list, such as why only one network is offered. */
  note?: string;
};

/** Network picker: each option shows its mark, its name and, for staking, its Est. APY. */
export function NetworkMenu({ value, onChange, disabled = false, networks = NETWORKS, showApy = true, note }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  function toggle() {
    setActive(Math.max(0, networks.findIndex((item) => item.id === value.id)));
    setOpen((state) => !state);
  }

  function pick(id: NetworkId) {
    onChange(id);
    setOpen(false);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        toggle();
      }
      return;
    }
    if (event.key === "Escape") setOpen(false);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + step + networks.length) % networks.length);
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(networks[active].id);
    }
  }

  return (
    <div ref={ref} className="relative" onKeyDown={onKeyDown}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Network: ${value.name}`}
        disabled={disabled}
        onClick={toggle}
        className="tap-target t-label-sm flex items-center gap-2 whitespace-nowrap rounded-sm text-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <NetworkBadge id={value.id} size={16} />
        {value.name}
        <ChevronDownIcon size={16} className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Network"
          className="absolute right-0 top-full z-40 mt-2 flex w-64 flex-col rounded-md bg-raised p-1 shadow-[0_12px_32px_rgb(0_0_0/0.5)]"
        >
          <li aria-hidden="true" className="t-label-sm flex justify-between px-3 pb-1 pt-2 text-secondary">
            <span>Network</span>
            {showApy && <span>Est. APY</span>}
          </li>
          {networks.map((item, index) => {
            const selected = item.id === value.id;
            return (
              <li
                key={item.id}
                role="option"
                aria-selected={selected}
                onClick={() => pick(item.id)}
                onPointerEnter={() => setActive(index)}
                className={`flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 ${index === active ? "bg-field" : ""}`}
              >
                <NetworkBadge id={item.id} size={20} />
                <span className="t-body-sm flex-1 text-primary">{item.name}</span>
                {selected && <CheckIcon size={14} className="text-accent" />}
                {showApy && <span className="t-data-sm text-primary">{formatPercent(item.apy)}</span>}
              </li>
            );
          })}
          {note && (
            <li aria-hidden="true" className="t-body-sm px-3 pb-2 pt-1 text-secondary">
              {note}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
