/**
 * A ranked list with a bar behind each row (no chart library needed).
 * The numbers are always visible, so it also works as a table.
 */
export function BarList({ items, emptyText }: { items: { label: string; value: number }[]; emptyText: string }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{emptyText}</p>;

  const max = Math.max(...items.map((i) => i.value));

  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li key={item.label} className="grid grid-cols-[1fr_auto] items-center gap-3 text-sm">
          <div className="relative h-8 overflow-hidden rounded-md">
            <div
              className="absolute inset-y-0 left-0 rounded-md bg-chart-1/15"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
            <span className="relative flex h-full items-center truncate px-2.5">{item.label}</span>
          </div>
          <span className="font-medium tabular-nums">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
