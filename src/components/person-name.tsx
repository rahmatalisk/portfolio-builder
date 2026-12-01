/**
 * A person's name on one line. The text shrinks to fit the space it has
 * (`cqi` = 1% of the wrapper's width), so it never breaks into
 * "Rahmat / Ali" on a small screen. Only a very long name may wrap.
 */
import { LONGEST_ONE_LINE, nameWidthUnits } from "@/lib/name-fit";
import { cn } from "@/lib/utils";

type Props = {
  name: string;
  as?: "h1" | "p";
  /** Largest size, in rem. */
  max: number;
  /** Size while there is room: `base` rem plus `grow`% of the width. */
  base: number;
  grow: number;
  /** True for the bold, expanded heading style, which needs more room. */
  wide?: boolean;
  className?: string;
};

export function PersonName({ name, as: Tag = "h1", max, base, grow, wide = false, className }: Props) {
  const units = Math.max(nameWidthUnits(name), 6);
  // Width of the name in "em" (multiples of the font size).
  const ems = Math.min(units, LONGEST_ONE_LINE) * (wide ? 0.63 : 0.47);

  return (
    <div className="@container w-full">
      <Tag
        className={cn(units <= LONGEST_ONE_LINE ? "whitespace-nowrap" : "break-words", className)}
        style={{ fontSize: `min(${max}rem, ${base}rem + ${grow}cqi, ${(100 / ems).toFixed(2)}cqi)` }}
      >
        {name}
      </Tag>
    </div>
  );
}
