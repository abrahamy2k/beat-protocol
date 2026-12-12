/** Pixel heart. Eight squares on a checker grid. */
export function LogoMark({ size = 32 }: { size?: number }) {
  const cells = [
    [1, 0], [3, 0],
    [0, 1], [2, 1], [4, 1],
    [1, 2], [3, 2],
    [2, 3],
  ];
  return (
    <svg width={size} height={(size * 26) / 32} viewBox="0 0 32 26" aria-hidden="true">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x * 6.4} y={0.2 + y * 6.4} width={6.4} height={6.4} fill="var(--color-accent-primary)" />
      ))}
    </svg>
  );
}

/** Mark plus wordmark, for the site header and footer. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[22px] font-black leading-none tracking-[-0.01em] text-primary">BEAT</span>
    </span>
  );
}
