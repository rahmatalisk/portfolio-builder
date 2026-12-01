"use client";

/**
 * Charts for the analytics page (Recharts).
 *
 * Design rules we follow:
 *  - One series per chart → one colour (--chart-1), no legend; the card title names it.
 *  - Thin 2px line, light grid, no y-axis line: the data stands out, not the frame.
 *  - Every chart has a hover tooltip with the exact number.
 *  - Colours are CSS variables, so dark mode works automatically.
 */
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

function TooltipBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      <p className="text-muted-foreground">{title}</p>
      <p className="font-semibold tabular-nums">{value}</p>
    </div>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Page views per day (area chart with a hover crosshair). */
export function ViewsChart({ data }: { data: { label: string; views: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={28} />
          <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} width={40} />
          <Tooltip
            cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "4 4" }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipBox title={String(label)} value={plural(Number(payload[0].value), "view")} />
              ) : null
            }
          />
          <Area
            type="monotone"
            dataKey="views"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="var(--chart-1)"
            fillOpacity={0.12}
            dot={false}
            activeDot={{ r: 5, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 }}
            animationDuration={400}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Views per device type (horizontal bars). */
export function DevicesChart({ data }: { data: { device: string; views: number }[] }) {
  const total = data.reduce((sum, d) => sum + d.views, 0);

  return (
    <div className="h-44 w-full">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis type="number" allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="device" tick={tick} tickLine={false} axisLine={false} width={72} />
          <Tooltip
            cursor={{ fill: "var(--muted)", stroke: "none" }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const views = Number(payload[0].value);
              const share = total ? Math.round((views / total) * 100) : 0;
              return <TooltipBox title={String(label)} value={`${plural(views, "view")} (${share}%)`} />;
            }}
          />
          <Bar dataKey="views" fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={28} animationDuration={400} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
