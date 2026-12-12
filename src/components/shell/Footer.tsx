export function Footer() {
  return (
    <footer className="t-label-sm hidden h-8 shrink-0 items-center gap-6 border-t border-line px-6 text-secondary md:flex">
      <span>Docs</span>
      <span>Status</span>
      <span>Legal and privacy</span>
      <span className="min-w-0 flex-1 truncate">Not financial advice. Digital assets are volatile and you can lose funds.</span>
      <span className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-accent" />
        Live
      </span>
    </footer>
  );
}
