/** Pixel heartbeat. One beat is 12 columns of 4px cells, repeated across the width. */
const BEAT = [[12], [12], [8], [12], [12], [0, 4, 8], [12, 16], [12], [12], [8], [8], [12]];
const CELL = 4;

export function PulseLine({ columns = 90 }: { columns?: number }) {
  let d = "";
  for (let i = 0; i < columns; i++) {
    for (const y of BEAT[i % BEAT.length]) d += `M${i * CELL} ${y}h${CELL}v${CELL}h-${CELL}z`;
  }
  return (
    <svg width={columns * CELL} height="20" viewBox={`0 0 ${columns * CELL} 20`} aria-hidden="true" className="pulse-sweep max-w-full">
      <path d={d} fill="var(--color-accent-primary)" />
    </svg>
  );
}
