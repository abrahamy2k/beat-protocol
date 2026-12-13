"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/ui/icons";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { TOKENS, type TokenSymbol } from "@/lib/swap";

type Props = {
  value: TokenSymbol;
  options: TokenSymbol[];
  onChange: (token: TokenSymbol) => void;
  /** Field the menu belongs to, for the button's accessible name: "Sell token: BEAT". */
  field: string;
  disabled?: boolean;
};

/** Same chip as the static token, with the stake panel's network menu underneath. */
export function TokenMenu({ value, options, onChange, field, disabled = false }: Props) {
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
    setActive(Math.max(0, options.indexOf(value)));
    setOpen((state) => !state);
  }

  function pick(token: TokenSymbol) {
    onChange(token);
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
      setActive((index) => (index + step + options.length) % options.length);
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(options[active]);
    }
  }

  return (
    <div ref={ref} className="relative shrink-0" onKeyDown={onKeyDown}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${field} token: ${value}`}
        disabled={disabled}
        onClick={toggle}
        className="flex h-10 items-center gap-2 rounded-full bg-canvas py-1 pl-1 pr-3 text-primary transition-colors hover:bg-raised disabled:cursor-not-allowed disabled:opacity-50"
      >
        <TokenIcon symbol={value} size={32} />
        <span className="t-label-display">{value}</span>
        <ChevronDownIcon size={16} className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={`${field} token`}
          className="absolute right-0 top-full z-40 mt-2 flex w-64 flex-col rounded-md bg-raised p-1 shadow-[0_12px_32px_rgb(0_0_0/0.5)]"
        >
          <li aria-hidden="true" className="t-label-sm px-3 pb-1 pt-2 text-secondary">
            Token
          </li>
          {options.map((token, index) => {
            const selected = token === value;
            return (
              <li
                key={token}
                role="option"
                aria-selected={selected}
                onClick={() => pick(token)}
                onPointerEnter={() => setActive(index)}
                className={`flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 ${index === active ? "bg-field" : ""}`}
              >
                <TokenIcon symbol={token} size={20} />
                <span className="t-body-sm text-primary">{token}</span>
                <span className="t-body-sm flex-1 truncate text-secondary">{TOKENS[token].name}</span>
                {selected && <CheckIcon size={14} className="text-accent" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
