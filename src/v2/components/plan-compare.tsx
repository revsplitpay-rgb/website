import { APP_SIGNUP_URL } from "@/lib/links";
import {
  EVERY_PLAN_INCLUDES,
  EXTRA_MEMBER_USD,
  EXTRA_MEMBER_YEARLY_USD,
  FEATURE_GROUP_TITLES,
  DISPLAY_PLANS,
  PLAN_FEATURES,
  YEARLY_LABEL,
  formatUsd,
  type FeatureGroupId,
  type Plan,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Check, Minus, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { goalExamples } from "../content/examples";
import { providerPhrase } from "../content/providers";
import { Reveal } from "./motion";
import { ButtonLink } from "./ui";

// "Compare all features" (owner, 2026-12-27): prices and limits first, then
// every feature row from PLAN_FEATURES so availability can't drift.

type Cell = ReactNode;
interface Row {
  label: string;
  hint?: string;
  cell: (plan: Plan) => Cell;
}

const yes = (on: boolean) => (on ? "yes" : "no");

// Short examples under the goal rows.
const HINTS: Record<string, string> = {
  "Automatic bonuses when goals are hit": goalExamples.awardRule,
  "Higher commission when goals are hit": goalExamples.boost,
};

const num = (text: string) => <span className="v2-num">{text}</span>;

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: "Price and limits",
    rows: [
      { label: "Price, monthly", cell: (p) => num(formatUsd(p.priceUsd)) },
      { label: `Price, yearly (${YEARLY_LABEL})`, cell: (p) => num(formatUsd(p.yearlyPriceUsd)) },
      { label: "Sales a month", cell: (p) => num(p.salesLimitLabel) },
      { label: "Team members included", cell: (p) => num(p.includedMembers === null ? "Unlimited" : String(p.includedMembers)) },
      {
        label: "Each extra member",
        cell: (p) =>
          p.includedMembers === null ? (
            <span className="font-medium text-[rgb(var(--v2-deep))]">Free</span>
          ) : (
            num(`${formatUsd(EXTRA_MEMBER_USD)}/mo or ${formatUsd(EXTRA_MEMBER_YEARLY_USD)}/yr`)
          ),
      },
      {
        label: "Support replies within",
        cell: (p) =>
          p.badge ? <span className="font-medium text-[rgb(var(--v2-deep))]">{p.supportReplies}</span> : p.supportReplies,
      },
    ],
  },
  ...(Object.keys(FEATURE_GROUP_TITLES) as FeatureGroupId[]).map((group) => ({
    title: FEATURE_GROUP_TITLES[group],
    rows: PLAN_FEATURES.filter((row) => row.group === group).map((row) => ({
      label: row.label.replace("Stripe or Whop", providerPhrase()),
      hint: HINTS[row.label],
      cell: (p: Plan) => yes(row.plans[p.id]),
    })),
  })),
];

const Mark = ({ value }: { value: Cell }) => {
  if (value === "yes")
    return (
      <span
        className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-[linear-gradient(140deg,#3fc1ff,#0072e4)] text-white shadow-[0_6px_14px_-6px_rgb(0_114_228/0.7)]"
      >
        <Check className="h-4 w-4" aria-label="Included" />
      </span>
    );
  if (value === "no")
    return (
      <span className="mx-auto flex h-7 w-7 items-center justify-center text-[rgb(var(--input))]">
        <Minus className="h-4 w-4" aria-label="Not included" />
      </span>
    );
  return <span className="text-[0.9375rem] text-foreground">{value}</span>;
};

const featuredCol = "bg-[rgb(0_114_228/0.045)]";

/** Desktop: one table with the most popular plan highlighted. */
const CompareTable = () => (
  <div className="v2-card hidden overflow-hidden md:block">
    <table className="w-full table-fixed text-left">
      <colgroup>
        <col className="w-[34%]" />
        {DISPLAY_PLANS.map((plan) => (
          <col key={plan.id} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className="p-6 align-bottom">
            <span className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">Compare plans</span>
          </th>
          {DISPLAY_PLANS.map((plan) => {
            const featured = Boolean(plan.badge);
            return (
              <th
                key={plan.id}
                scope="col"
                className={cn("relative px-5 pb-6 pt-8 text-center align-bottom", featured && featuredCol)}
              >
                {featured && (
                  <>
                    <span className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#3fc1ff,#0072e4)]" aria-hidden="true" />
                    <span className="mb-3 inline-flex items-center gap-1 rounded-full bg-[linear-gradient(140deg,#3fc1ff,#0072e4)] px-2.5 py-0.5 text-xs font-medium text-white">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {plan.badge}
                    </span>
                  </>
                )}
                <span className="block text-lg font-semibold tracking-tight text-foreground">{plan.name}</span>
                <span className="mt-1 block">
                  <span className={cn("v2-num text-3xl font-semibold tracking-tight", featured ? "v2-gradient-text" : "text-foreground")}>
                    {formatUsd(plan.priceUsd)}
                  </span>
                  <span className="text-sm text-muted-foreground">/mo</span>
                </span>
                <ButtonLink href={APP_SIGNUP_URL} variant={featured ? "primary" : "secondary"} className="mt-4 min-h-10 w-full px-4 text-sm">
                  Start free trial
                </ButtonLink>
              </th>
            );
          })}
        </tr>
      </thead>
      {GROUPS.map((group) => (
        <tbody key={group.title}>
          <tr>
            <th
              colSpan={DISPLAY_PLANS.length + 1}
              scope="colgroup"
              className="border-t border-border bg-[rgb(248_251_255)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--v2-deep))]"
            >
              {group.title}
            </th>
          </tr>
          {group.rows.map((row) => (
            <tr key={row.label} className="border-t border-border transition-colors hover:bg-[rgb(0_114_228/0.025)]">
              <th scope="row" className="px-6 py-4 align-middle font-normal">
                <span className="block text-[0.9375rem] font-medium text-foreground">{row.label}</span>
                {row.hint && <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{row.hint}</span>}
              </th>
              {DISPLAY_PLANS.map((plan) => (
                <td key={plan.id} className={cn("px-5 py-4 text-center align-middle", plan.badge && featuredCol)}>
                  <Mark value={row.cell(plan)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  </div>
);

/** Phone: one card per plan with the same rows. */
const CompareCards = () => (
  <div className="space-y-4 md:hidden">
    {DISPLAY_PLANS.map((plan) => {
      const featured = Boolean(plan.badge);
      return (
        <div key={plan.id} className={cn("v2-card overflow-hidden", featured && "ring-2 ring-primary")}>
          <div className={cn("flex items-center justify-between px-5 py-4", featured ? "bg-[rgb(0_114_228/0.06)]" : "bg-[rgb(248_251_255)]")}>
            <p className="text-lg font-semibold text-foreground">
              {plan.name} <span className="v2-num text-base font-medium text-muted-foreground">{formatUsd(plan.priceUsd)}/mo</span>
            </p>
            {plan.badge && <span className="text-xs font-medium text-primary">{plan.badge}</span>}
          </div>
          <dl className="divide-y divide-border">
            {GROUPS.flatMap((group) => group.rows).map((row) => {
              const value = row.cell(plan);
              const isMark = value === "yes" || value === "no";
              return (
                <div
                  key={row.label}
                  className={cn("flex gap-4 px-5 py-3", isMark ? "items-center justify-between" : "flex-col items-start gap-1")}
                >
                  <dt className="text-sm text-foreground">{row.label}</dt>
                  <dd className={cn("text-sm", isMark ? "shrink-0 text-right" : "font-medium text-foreground")}>
                    {value === "yes" ? (
                      <Check className="h-4 w-4 text-primary" aria-label="Included" />
                    ) : value === "no" ? (
                      <Minus className="h-4 w-4 text-[rgb(var(--input))]" aria-label="Not included" />
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      );
    })}
  </div>
);

const PlanCompare = () => (
  <Reveal>
    <CompareTable />
    <CompareCards />
  </Reveal>
);

/** What every plan includes, shown under the plan cards on the pricing page. */
export const EveryPlan = () => (
  <Reveal>
    <div className="v2-card mt-5 flex flex-col gap-4 p-6 lg:flex-row lg:items-start lg:gap-8 lg:p-7">
      <p className="shrink-0 pt-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-[rgb(var(--v2-deep))]">On every plan</p>
      <ul className="flex flex-wrap gap-2">
        {EVERY_PLAN_INCLUDES.map((label) => (
          <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(0_114_228/0.06)] px-3 py-1.5 text-sm text-foreground">
            <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {/* Provider names follow WHOP_LIVE, like the rest of the site. */}
            {label.replace("Stripe or Whop", providerPhrase())}
          </li>
        ))}
      </ul>
    </div>
  </Reveal>
);

export default PlanCompare;
