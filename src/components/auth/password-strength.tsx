/**
 * Shows the three password rules (the same ones as `passwordSchema`) as the
 * person types: a bar that fills up, and a tick next to each rule that is met.
 */
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PasswordStrength({ value }: { value: string }) {
  const rules = [
    { label: "8+ characters", ok: value.length >= 8 },
    { label: "A letter", ok: /[a-zA-Z]/.test(value) },
    { label: "A number", ok: /[0-9]/.test(value) },
  ];
  const met = rules.filter((rule) => rule.ok).length;

  return (
    <div className="grid gap-2.5" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {rules.map((rule, i) => (
          <span
            key={rule.label}
            className={cn("h-1 flex-1 rounded-full bg-border transition-colors duration-300", i < met && (met === 3 ? "bg-primary" : "bg-chart-5"))}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {rules.map((rule) => (
          <li key={rule.label} className={cn("inline-flex items-center gap-1 transition-colors", rule.ok && "text-primary")}>
            <CheckIcon className={cn("size-3.5 transition-opacity", rule.ok ? "opacity-100" : "opacity-30")} aria-hidden="true" />
            {rule.label}
            <span className="sr-only">{rule.ok ? " (done)" : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
