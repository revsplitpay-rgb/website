import { APP_SIGNUP_URL } from "@/lib/links";
import {
  DISPLAY_PLANS,
  EXTRA_MEMBER_USD,
  EXTRA_MEMBER_YEARLY_USD,
  PLANS,
  PLAN_HIGHLIGHTS,
  YEARLY_LABEL,
  formatUsd,
  formatUsdCents,
  planMultipleLine,
  yearlyMonthlyUsd,
  yearlySavingsUsd,
  type BillingPeriod,
  type Plan,
  type PlanId,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Clock, Crown, Gift, Rocket, Sparkles, TrendingUp, type LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { extraMembersLine } from "../content/copy";
import { EASE, Reveal } from "./motion";
import { ButtonLink, Segmented } from "./ui";

const ICONS: Record<PlanId, LucideIcon> = { growth: TrendingUp, vip: Crown, starter: Rocket };

// Each card lists what it adds over the next plan down, starting with how far it scales up.
const highlights = (plan: Plan) => {
  const below = PLANS[PLANS.indexOf(plan) - 1];
  const items = PLAN_HIGHLIGHTS[plan.id].items;
  const multiple = below ? planMultipleLine(plan, below) : null;
  return multiple ? [multiple, ...items] : items;
};

const PERIODS: { id: BillingPeriod; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

/** Monthly / Yearly switch with the yearly saving beside it. */
const PeriodToggle = ({ period, onChange }: { period: BillingPeriod; onChange: (next: BillingPeriod) => void }) => (
  <div className="flex flex-wrap items-center justify-center gap-3">
    <Segmented items={PERIODS} value={period} onChange={onChange} label="Billing period" className="bg-white shadow-[0_10px_30px_-16px_rgb(0_58_130/0.35)]" />
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold transition-colors",
        period === "yearly"
          ? "bg-[linear-gradient(140deg,#10b981,#059669)] text-white shadow-[0_8px_18px_-10px_rgb(5_150_105/0.8)]"
          : "bg-[rgb(16_185_129/0.12)] text-[rgb(4_120_87)]",
      )}
    >
      <Gift className="h-3.5 w-3.5" aria-hidden="true" />
      {YEARLY_LABEL} yearly
    </span>
  </div>
);

/** "$247.50" with the cents set smaller, so long prices still fit the card. */
const Price = ({ usd, className }: { usd: number; className?: string }) => {
  const [whole, cents] = formatUsdCents(usd).split(".");
  return (
    <span className={cn("v2-stat", className)}>
      {whole}
      {cents && <span className="text-[0.55em] tracking-[-0.02em]">.{cents}</span>}
    </span>
  );
};

const PriceBlock = ({ plan, period, featured }: { plan: Plan; period: BillingPeriod; featured: boolean }) => {
  const reduced = useReducedMotion();
  const yearly = period === "yearly";
  const muted = featured ? "text-white/80" : "text-muted-foreground";
  return (
    <motion.div
      key={period}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="mt-7"
    >
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <Price usd={yearly ? yearlyMonthlyUsd(plan) : plan.priceUsd} className={featured ? "text-white" : "text-foreground"} />
        <span className={muted}>/month</span>
        {yearly && (
          <span className={cn("v2-num text-sm line-through", featured ? "text-white/60" : "text-muted-foreground/80")}>
            {formatUsd(plan.priceUsd)}
          </span>
        )}
      </p>
      <p className={cn("mt-2 min-h-[1.25rem] text-sm", muted)}>
        {yearly ? (
          <>
            {formatUsd(plan.yearlyPriceUsd)} billed yearly ·{" "}
            <span className={cn("font-semibold", featured ? "text-[#a7f3d0]" : "text-[rgb(4_120_87)]")}>save {formatUsd(yearlySavingsUsd(plan))}</span>
          </>
        ) : (
          "Billed monthly, cancel any time"
        )}
      </p>
    </motion.div>
  );
};

/** Sales limit and team size as two small tiles. */
const Limits = ({ plan, period, featured }: { plan: Plan; period: BillingPeriod; featured: boolean }) => {
  const tile = cn("rounded-2xl px-4 py-3", featured ? "bg-white/10 ring-1 ring-white/15" : "bg-[rgb(0_114_228/0.05)] ring-1 ring-[rgb(0_114_228/0.08)]");
  const label = cn("text-xs font-medium uppercase tracking-[0.1em]", featured ? "text-white/70" : "text-muted-foreground");
  const value = cn("tabular-nums mt-1 text-lg font-semibold tracking-tight", featured ? "text-white" : "text-foreground");
  return (
    <div className="mt-6">
      <div className="grid grid-cols-2 gap-2.5">
        <div className={tile}>
          <p className={label}>Sales a month</p>
          <p className={value}>{plan.salesLimitUsd === null ? "Unlimited" : plan.salesLimitLabel}</p>
        </div>
        <div className={tile}>
          <p className={label}>Team members</p>
          <p className={value}>{plan.includedMembers === null ? "Unlimited" : `${plan.includedMembers} included`}</p>
        </div>
      </div>
      <p className={cn("mt-2.5 text-[0.8125rem]", featured ? "text-white/75" : "text-muted-foreground")}>
        {plan.includedMembers === null
          ? "No extra charge for new team members"
          : `Then ${period === "yearly" ? `${formatUsd(EXTRA_MEMBER_YEARLY_USD)}/year` : `${formatUsd(EXTRA_MEMBER_USD)}/month`} per extra member`}
      </p>
    </div>
  );
};

const PlanCard = ({ plan, period, inView }: { plan: Plan; period: BillingPeriod; inView: boolean }) => {
  const featured = Boolean(plan.badge);
  const Icon = ICONS[plan.id];
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[28px] p-7 lg:p-8",
        featured ? "v2-spin-border v2-spin-border-deep text-white lg:py-12" : "v2-card v2-card-hover overflow-hidden",
        featured && inView && "v2-spin-run",
      )}
      aria-labelledby={`plan-${plan.id}`}
    >
      {!featured && (
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#3fc1ff,#0072e4)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden="true"
        />
      )}
      {plan.badge && (
        <span className="absolute -top-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[rgb(var(--v2-deep))] shadow-[0_12px_24px_-10px_rgb(0_40_120/0.7)] ring-1 ring-[rgb(0_114_228/0.15)]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {plan.badge}
        </span>
      )}
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
            featured
              ? "bg-white/15 text-white ring-1 ring-white/25"
              : "bg-[linear-gradient(140deg,#3fc1ff,#0072e4)] text-white shadow-[0_10px_20px_-10px_rgb(0_114_228/0.8)]",
          )}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
        <h3 id={`plan-${plan.id}`} className={cn("text-2xl font-semibold tracking-tight", featured ? "text-white" : "text-foreground")}>
          {plan.name}
        </h3>
      </div>
      <p className={cn("mt-4 min-h-[3rem] text-[0.9375rem] leading-relaxed", featured ? "text-white/90" : "text-muted-foreground")}>{plan.summary}</p>
      <PriceBlock plan={plan} period={period} featured={featured} />
      <ButtonLink href={APP_SIGNUP_URL} variant={featured ? "white" : "primary"} className="mt-6 w-full">
        Start free trial <ArrowRight aria-hidden="true" />
      </ButtonLink>
      <Limits plan={plan} period={period} featured={featured} />
      <div className={cn("mt-6 border-t pt-6", featured ? "border-white/20" : "border-border")}>
        <p className={cn("text-sm font-semibold", featured ? "text-white" : "text-foreground")}>{PLAN_HIGHLIGHTS[plan.id].intro}:</p>
        <ul className={cn("mt-4 space-y-3 text-[0.9375rem]", featured ? "text-white" : "text-foreground")}>
          {highlights(plan).map((item) => (
            <li key={item} className="flex gap-3">
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                  featured ? "bg-white text-[rgb(var(--v2-deep))]" : "bg-[rgb(0_114_228/0.1)] text-primary",
                )}
              >
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      {/* VIP already lists its priority support as a highlight. */}
      {!highlights(plan).some((item) => item.toLowerCase().includes("support")) && (
        <p className={cn("mt-auto flex items-center gap-2 pt-7 text-sm", featured ? "text-white/80" : "text-muted-foreground")}>
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          Support replies within {plan.supportReplies}
        </p>
      )}
    </article>
  );
};

/** The three plans (Growth, VIP, Starter) with a monthly / yearly switch, then the extra-members line. */
const PlanCards = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.4 });
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  return (
    <div className="relative">
      <Reveal>
        <PeriodToggle period={period} onChange={setPeriod} />
      </Reveal>
      <div className="relative">
        {/* Soft glow behind the highlighted plan. */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[70%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(63_193_255/0.45),rgb(0_114_228/0.18)_60%,transparent)] blur-2xl lg:block"
          aria-hidden="true"
        />
        <div ref={gridRef} className="relative mt-14 grid items-stretch gap-x-6 gap-y-10 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {DISPLAY_PLANS.map((plan, index) => (
            <Reveal
              key={plan.id}
              delay={index * 100}
              className={cn("h-full", plan.badge && "lg:-my-6", index === DISPLAY_PLANS.length - 1 && "md:col-span-2 md:mx-auto md:w-1/2 lg:col-span-1 lg:mx-0 lg:w-auto")}
            >
              <PlanCard plan={plan} period={period} inView={inView} />
            </Reveal>
          ))}
        </div>
      </div>
      <Reveal delay={150}>
        <p className="mx-auto mt-12 max-w-[64ch] text-center text-[0.9375rem] text-muted-foreground">{extraMembersLine()}</p>
      </Reveal>
    </div>
  );
};

export default PlanCards;
