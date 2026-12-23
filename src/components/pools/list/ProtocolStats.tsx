import { compactUsd, protocolTotals } from "./pool-list";
import { InfoTip } from "@/components/ui/InfoTip";
import { formatUsd } from "@/lib/format";

const totals = protocolTotals();

const STATS = [
  {
    label: "Total liquidity",
    value: compactUsd(totals.liquidity),
    note: formatUsd(totals.liquidity, 0),
    tip: "Value of every token held by the pools, at current prices.",
  },
  {
    label: "Volume 24h",
    value: compactUsd(totals.volume24h),
    note: "Across all pools",
    tip: "Swaps routed through the pools in the last 24 hours. Demo data.",
  },
  {
    label: "Fees 24h",
    value: compactUsd(totals.fees24h),
    note: "Paid to liquidity providers",
    tip: "0.30% of every swap goes to the providers of that pool, in proportion to their share.",
  },
  {
    label: "Pools",
    value: [String(totals.pools), ""] as [string, string],
    note: `${totals.incentivised} with BEAT rewards`,
    tip: "Incentivised pools pay BEAT on top of swap fees.",
  },
];

/** Protocol totals, one strip under the title. Same grid as the stats on the vault and staking pages. */
export function ProtocolStats() {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-lg bg-surface lg:grid-cols-4">
      {STATS.map((stat, index) => (
        <div key={stat.label} className="-mb-px -mr-px flex flex-col gap-2 border-b border-r border-line p-4 sm:p-6">
          <dt className="t-label-sm flex items-center gap-1.5 text-secondary">
            {stat.label}
            <InfoTip label={`About ${stat.label.toLowerCase()}`} align={index % 2 ? "end" : "start"}>{stat.tip}</InfoTip>
          </dt>
          <dd className="flex flex-col gap-2">
            <span className="t-data-lg text-primary">
              {stat.value[0]}
              <span className="text-secondary">{stat.value[1]}</span>
            </span>
            <span className="t-data-sm text-secondary">{stat.note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
