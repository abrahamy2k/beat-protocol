export default function Home() {
  return (
    <main className="flex flex-1 flex-col justify-center gap-8 px-12 py-24 md:px-24">
      <p className="t-label-sm text-secondary">Beat Protocol / foundations</p>
      <h1 className="t-display-xl max-w-4xl text-primary">
        Rate, term and risk before you sign.
      </h1>
      <p className="t-body-lg max-w-xl text-secondary">
        Stake BEAT on four networks, deposit USDC into the TIER Vault, swap
        BEAT/USDC. Non-custodial. Rates are variable.
      </p>
      <div className="flex items-center gap-4">
        <a
          href="/trade/swap"
          className="t-button-lg rounded-sm bg-accent px-6 py-4 text-on-accent transition-colors hover:bg-accent-hover"
        >
          Launch app
        </a>
        <span className="t-data-md text-tertiary">
          BEAT <span className="text-primary">$1</span>.47
        </span>
      </div>
    </main>
  );
}
