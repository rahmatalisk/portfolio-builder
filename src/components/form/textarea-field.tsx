import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type TextareaFieldProps = React.ComponentProps<"textarea"> & {
  label: string;
  name: string;
  error?: string;
  /** Shows "120 / 1500" under the box when set. */
  maxLength?: number;
  /** Extra element on the right of the label (e.g. the AI button in Step 4). */
  labelAction?: React.ReactNode;
};

/** Label + growing textarea + character counter + error message. */
export function TextareaField({ label, name, error, maxLength, labelAction, className, value, ...props }: TextareaFieldProps) {
  const length = typeof value === "string" ? value.length : 0;

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={name}>{label}</Label>
        {labelAction}
      </div>
      <Textarea
        id={name}
        name={name}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        className={cn("min-h-24 bg-card leading-relaxed", className)}
        {...props}
      />
      <div className="flex justify-between gap-4 text-xs">
        <span className="text-destructive">{error}</span>
        {/* The counter only works for controlled fields (when `value` is passed). */}
        {maxLength && typeof value === "string" && (
          <span className="text-muted-foreground tabular-nums">
            {length} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
