/*
  Wallet avatars, drawn from the address. Same address, same avatar, on every screen.

  Three families share one palette. The palette stays inside ink, lavender and bone on purpose:
  lime is reserved for the primary action, so an avatar never competes with the button.
*/

export type AvatarVariant = "pixel" | "pulse" | "checker";

type Props = { address: string; size?: number; variant?: AvatarVariant; className?: string };

// Every background stays lighter than the wallet chip it sits in, so the disc never disappears.
const PALETTES = [
  { bg: "var(--lavender-300)", fg: "var(--ink-950)" },
  { bg: "var(--bone-100)", fg: "var(--ink-950)" },
  { bg: "var(--lavender-500)", fg: "var(--ink-950)" },
  { bg: "var(--ink-600)", fg: "var(--bone-100)" },
  { bg: "var(--lavender-400)", fg: "var(--ink-900)" },
  { bg: "var(--bone-50)", fg: "var(--ink-800)" },
];

/** FNV-1a. Small, stable and good enough to spread addresses. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32: a seeded generator, so the drawing is repeatable. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Cell = [x: number, y: number];

/** 5 by 5 identicon, mirrored left to right. The closest relative of the pixel heart. */
function pixelCells(next: () => number): Cell[] {
  let cells: Cell[] = [];
  // Roll again when a face comes out too sparse or too full to read. Still decided by the address.
  for (let attempt = 0; attempt < 6; attempt++) {
    cells = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 3; x++) {
        if (next() < 0.5) {
          cells.push([x + 2, y + 2]);
          if (x < 2) cells.push([6 - x, y + 2]);
        }
      }
    }
    if (cells.length >= 9 && cells.length <= 19) break;
  }
  return cells;
}

/** A pixel heartbeat on a finer 13 unit grid: baseline, one spike up, one dip, small blips. */
function pulseCells(next: () => number): Cell[] {
  const cells: Cell[] = [];
  const spike = 3 + Math.floor(next() * 5);
  const height = 3 + Math.floor(next() * 3);
  const dip = 2 + Math.floor(next() * 2);
  const second = next() < 0.5 ? spike + 3 + Math.floor(next() * 2) : -1;
  for (let x = 0; x < 13; x++) {
    if (x === spike) for (let i = 0; i <= height; i++) cells.push([x, 6 - i]);
    else if (x === spike + 1) for (let i = 0; i <= dip; i++) cells.push([x, 6 + i]);
    else if (x === second) for (let i = 0; i <= 2; i++) cells.push([x, 6 - i]);
    else cells.push([x, next() < 0.2 ? 5 : 6]);
  }
  return cells;
}

/** Checkerboard, like the strip and the coin. Scale, offset and one missing block change per wallet. */
function checkerCells(next: () => number): { cells: Cell[]; unit: number; turn: number } {
  const unit = [1.5, 2.25, 3][Math.floor(next() * 3)];
  const offset = next() < 0.5 ? 0 : 1;
  const turn = next() < 0.4 ? 45 : 0;
  const count = Math.ceil(9 / unit) + 2;
  const skip = Math.floor(next() * count * count);
  const cells: Cell[] = [];
  for (let y = -1; y < count; y++) {
    for (let x = -1; x < count; x++) {
      if ((x + y + offset) % 2 === 0 && (y + 1) * count + (x + 1) !== skip) cells.push([x * unit, y * unit]);
    }
  }
  return { cells, unit, turn };
}

export function WalletAvatar({ address, size = 24, variant = "pixel", className = "" }: Props) {
  const seed = hash(address.toLowerCase());
  const next = seeded(seed);
  const palette = PALETTES[seed % PALETTES.length];

  let unit = 1;
  let turn = 0;
  let grid = 9;
  let cells: Cell[];
  if (variant === "pulse") {
    cells = pulseCells(next);
    grid = 13;
  } else if (variant === "checker") ({ cells, unit, turn } = checkerCells(next));
  else cells = pixelCells(next);
  const half = grid / 2;

  // Clipped by the wrapper instead of an SVG clip path: clip path ids collide when the same
  // wallet is drawn twice on a page and one copy is hidden.
  return (
    <span aria-hidden="true" className={`block shrink-0 overflow-hidden rounded-full ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${grid} ${grid}`} shapeRendering="crispEdges" className="block">
        <rect width={grid} height={grid} fill={palette.bg} />
        <g fill={palette.fg} transform={turn ? `rotate(${turn} ${half} ${half})` : undefined}>
          {cells.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={unit} height={unit} />
          ))}
        </g>
      </svg>
    </span>
  );
}
