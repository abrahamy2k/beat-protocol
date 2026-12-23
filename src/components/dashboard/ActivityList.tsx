import type { Activity } from "@/lib/portfolio";

/** Recent wallet activity. Demo history, labelled as such. */
export function ActivityList({ items }: { items: Activity[] }) {
  return (
    <section aria-labelledby="activity-title" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="activity-title" className="t-display-md text-primary">
          Activity
        </h2>
        <span className="t-label-sm text-secondary">Demo history · UTC</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col gap-2 rounded-lg border border-dashed border-line p-6">
          <p className="t-body-md text-primary">No activity yet</p>
          <p className="t-body-sm text-secondary">Swaps, stakes, deposits and claims from this wallet will show here.</p>
        </div>
      ) : (
        <ol className="flex flex-col rounded-lg bg-surface">
          {items.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[72px_140px_minmax(0,1fr)_auto] sm:px-6"
            >
              <span className="t-data-sm text-secondary">{item.date}</span>
              <span className="flex min-w-0 flex-col sm:contents">
                <span className="t-label-sm text-primary">{item.kind}</span>
                <span className="t-body-sm truncate text-secondary">{item.detail}</span>
              </span>
              <span className={`t-data-sm text-right ${item.tone === "positive" ? "text-positive" : "text-primary"}`}>{item.amount}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
