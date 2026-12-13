/** Three pixels that rise in turn while a transaction is waiting on the wallet or the network. */
export function PulseDots() {
  return (
    <span className="flex items-end gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="pulse-dot size-1.5 bg-current" style={{ animationDelay: `${i * 0.16}s` }} />
      ))}
    </span>
  );
}
