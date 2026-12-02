/**
 * The right-hand side of the login / sign-up pages (large screens only):
 * two of the real templates as small pictures, a "published" badge, and the
 * three numbers that matter. It uses the project author's demo portfolio.
 */
import { CheckCircle2Icon } from "lucide-react";
import { TemplateThumb } from "@/components/landing/template-thumb";
import { SAMPLE_PORTFOLIO } from "@/lib/sample-portfolio";
import type { PortfolioContent } from "@/lib/validations";

// The top of each page only: no sections, and no email (nothing to click here).
const base: PortfolioContent = {
  ...SAMPLE_PORTFOLIO,
  profile: { ...SAMPLE_PORTFOLIO.profile, email: "", phone: "" },
  sections: [],
};
const creative: PortfolioContent = { ...base, template: "creative", theme: "dark", accentColor: "#C8363B" };
const modern: PortfolioContent = { ...base, template: "modern", theme: "light", accentColor: "#4338CA" };

const STATS = [
  { label: "Templates", value: "3" },
  { label: "AI help", value: "20 / day" },
  { label: "Cost", value: "Free" },
];

export function AuthShowcase() {
  return (
    <aside className="auth-panel relative hidden overflow-hidden bg-primary text-primary-foreground lg:sticky lg:top-0 lg:block lg:h-dvh lg:self-start dark:bg-card dark:text-card-foreground">
      <div className="auth-grid absolute inset-0" aria-hidden="true" />

      <div className="relative flex h-full flex-col justify-between gap-8 p-10 xl:p-12">
        <p className="rise inline-flex w-fit items-center gap-2 rounded-full border border-current/20 bg-current/8 px-3.5 py-1.5 text-sm">
          <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
          Free · English &amp; বাংলা
        </p>

        <div>
          <h2 className="rise max-w-md font-heading text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.08] font-semibold tracking-tight [--delay:100ms]">
            Your work, one link.
          </h2>
          <p className="rise mt-5 max-w-md leading-relaxed opacity-80 [--delay:180ms]">
            Add your projects and skills, pick a look, and share{" "}
            <span className="font-medium whitespace-nowrap opacity-100">/u/yourname</span> on your CV, LinkedIn and GitHub.
          </p>

          {/* Two real templates, overlapping a little */}
          <div className="rise relative mt-8 aspect-[3/2] max-h-[38dvh] w-full max-w-xl [--delay:260ms]">
            <div className="float absolute top-0 left-0 w-[60%] -rotate-3 overflow-hidden rounded-2xl shadow-[0_36px_60px_-24px_rgb(0_0_0/0.55)] ring-1 ring-white/15">
              <TemplateThumb data={creative} className="aspect-[16/10]" />
            </div>
            <div className="absolute right-0 bottom-0 w-[64%] rotate-2 overflow-hidden rounded-2xl shadow-[0_36px_60px_-24px_rgb(0_0_0/0.55)] ring-1 ring-black/10">
              <TemplateThumb data={modern} className="aspect-[16/10]" />
            </div>

            <div className="absolute bottom-[14%] left-0 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#10241d] shadow-[0_20px_40px_-16px_rgb(0_0_0/0.5)]">
              <CheckCircle2Icon className="size-5 text-[#1e5a44]" aria-hidden="true" />
              <div className="text-sm leading-tight">
                <p className="font-semibold">Published</p>
                <p className="text-[#5b6e66]">/u/rahmat-ali</p>
              </div>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-6 border-t border-current/20 pt-6 text-sm">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt className="opacity-70">{stat.label}</dt>
              <dd className="mt-1 font-heading text-2xl font-semibold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
