/**
 * A thin band of plain facts under the hero. The numbers are real: three
 * templates, two languages, nine sections (lib/portfolio-config.ts), no paid plan.
 */
import type { Dictionary } from "@/lib/i18n";

export function Stats({ stats }: { stats: Dictionary["landing"]["stats"] }) {
  return (
    <section aria-label="At a glance" className="border-y bg-card">
      <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 px-6 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="reveal grid gap-1 py-7 text-center even:border-l nth-[n+3]:border-t lg:border-l lg:py-9 lg:first:border-l-0 lg:nth-[n+3]:border-t-0"
            style={{ "--order": i } as React.CSSProperties}
          >
            <dt className="order-2 text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="order-1 font-heading text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
