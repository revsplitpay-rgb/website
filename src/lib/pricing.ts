// Source: product.md section 8 ("Plans and pricing"), updated from the owner's
// website update (2026-12-27): 2% fee, Growth $297, Scale renamed VIP at $497 with
// no limits, yearly = 2 months free, no Enterprise tier.
// A pricing change in the app requires a PR here; src/lib/pricing.test.ts pins these values.

export type PlanId = "starter" | "growth" | "vip";

export interface Plan {
  id: PlanId;
  name: string;
  priceUsd: number;
  /** Price for a year paid up front: ten months' price for twelve. */
  yearlyPriceUsd: number;
  /** Monthly sales limit; null means unlimited. */
  salesLimitUsd: number | null;
  salesLimitLabel: string;
  /** Team members included; null means unlimited. */
  includedMembers: number | null;
  supportReplies: string;
  atLimit: string;
  badge?: string;
  summary: string;
}

// Yearly billing: twelve months for the price of ten (owner, 2026-12-27).
export const YEARLY_FREE_MONTHS = 2;
export const YEARLY_LABEL = `${YEARLY_FREE_MONTHS} months free`;
const yearly = (monthly: number) => monthly * (12 - YEARLY_FREE_MONTHS);

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    priceUsd: 97,
    yearlyPriceUsd: yearly(97),
    salesLimitUsd: 100_000,
    salesLimitLabel: "$100K",
    includedMembers: 5,
    supportReplies: "1–2 business days",
    atLimit: "New deals pause until you upgrade",
    summary: "For small teams getting commissions off spreadsheets.",
  },
  {
    id: "growth",
    name: "Growth",
    priceUsd: 297,
    yearlyPriceUsd: yearly(297),
    salesLimitUsd: 500_000,
    salesLimitLabel: "$500K",
    includedMembers: 20,
    supportReplies: "1–2 business days",
    atLimit: "New deals pause until you upgrade",
    summary: "Adds Calls, Analytics, automatic bonuses and goal tracking.",
  },
  {
    id: "vip",
    name: "VIP",
    priceUsd: 497,
    yearlyPriceUsd: yearly(497),
    salesLimitUsd: null,
    salesLimitLabel: "Unlimited",
    includedMembers: null,
    supportReplies: "4 business hours",
    atLimit: "No limit",
    badge: "Most popular",
    summary: "Unlimited sales and team, with one-to-one onboarding and VIP Slack.",
  },
];

// Order the plans are shown in on cards and the compare table (owner, 2026-12-28):
// Growth first, VIP highlighted in the middle, Starter last. PLANS stays smallest-first
// because "Everything in X, plus" and the plan finder rely on that order.
export const PLAN_DISPLAY_ORDER: PlanId[] = ["growth", "vip", "starter"];
export const DISPLAY_PLANS: Plan[] = PLAN_DISPLAY_ORDER.map((id) => PLANS.find((plan) => plan.id === id)!);

export const isUnlimited = (value: number | null): value is null => value === null;

export const STARTING_PRICE_USD = PLANS[0].priceUsd;
export const EXTRA_MEMBER_USD = 20;
export const EXTRA_MEMBER_YEARLY_USD = 200;
export const USAGE_WARNING_PCTS = [80, 90] as const;

// Platform fees, in basis points (1 bp = 0.01%). Invoices, payment requests and
// paid awards carry no RevSplitPay fee (owner, 2026-12-27).
export const COMMISSION_FEE_BP = 200; // 2% of each commission paid to a team member
export const BANK_TRANSFER_FEE_BP = 80; // Stripe bank transfer: 0.8%
export const BANK_TRANSFER_FEE_MAX_USD = 5;

export const HOLD_DAYS = 7;

// Every plan starts with a free trial; no code needed (owner, 2026-10-27).
// It replaced the earlier first-month discount code. Cut from 14 to 7 days (owner, 2026-12-24).
export const TRIAL_DAYS = 7;

export type BillingPeriod = "monthly" | "yearly";

export const formatBp = (bp: number) => `${(bp / 100).toString()}%`;

export const COMMISSION_FEE_LABEL = formatBp(COMMISSION_FEE_BP);
export const BANK_TRANSFER_FEE_LABEL = formatBp(BANK_TRANSFER_FEE_BP);

export const formatUsd = (usd: number) =>
  `$${usd.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

/** Dollars with cents when there are any: $77.50, $239.17, $299. */
export const formatUsdCents = (usd: number) =>
  Number.isInteger(usd)
    ? formatUsd(usd)
    : `$${usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** What a yearly plan works out to per month. */
export const yearlyMonthlyUsd = (plan: Plan) => plan.yearlyPriceUsd / 12;

/** What paying yearly saves over twelve monthly payments. */
export const yearlySavingsUsd = (plan: Plan) => plan.priceUsd * 12 - plan.yearlyPriceUsd;

export type FeatureGroupId = "selling" | "payouts" | "rewards" | "team";

export interface FeatureRow {
  group: FeatureGroupId;
  label: string;
  plans: Record<PlanId, boolean>;
}

export const FEATURE_GROUP_TITLES: Record<FeatureGroupId, string> = {
  selling: "Selling",
  payouts: "Commissions and payouts",
  rewards: "Rewards and motivation",
  team: "Team and support",
};

const all = { starter: true, growth: true, vip: true };
const growthUp = { starter: false, growth: true, vip: true };
const vipOnly = { starter: false, growth: false, vip: true };

// The full comparison table (owner, 2026-12-27), in the order it is shown.
export const PLAN_FEATURES: FeatureRow[] = [
  { group: "selling", label: "Products and checkout links", plans: all },
  { group: "selling", label: "Payment plans and instalments", plans: all },
  { group: "selling", label: "Customer subscriptions", plans: all },
  { group: "selling", label: "Deals pipeline and sales tracking", plans: all },
  { group: "selling", label: "Calls synced from your CRM (Calendly, iClosed and more)", plans: growthUp },
  { group: "selling", label: "Analytics for the team and each rep", plans: growthUp },
  { group: "selling", label: "Refunds and failed-payment recovery", plans: all },
  { group: "selling", label: "Stripe or Whop", plans: all },
  { group: "payouts", label: "Automatic commission splits", plans: all },
  { group: "payouts", label: "Automatic payouts to your team", plans: all },
  { group: "payouts", label: "Reps can send you invoices", plans: all },
  { group: "rewards", label: "Leaderboard and badges", plans: all },
  { group: "rewards", label: "Reward reps with cash or a badge", plans: all },
  { group: "rewards", label: "Automatic bonuses when goals are hit", plans: growthUp },
  { group: "rewards", label: "Higher commission when goals are hit", plans: growthUp },
  { group: "rewards", label: "Goal tracker for reps", plans: growthUp },
  { group: "team", label: "Team roles and invites", plans: all },
  { group: "team", label: "Slack and custom webhooks", plans: all },
  { group: "team", label: "Dashboard and CSV export", plans: all },
  { group: "team", label: "Guided setup and support inbox", plans: all },
  { group: "team", label: "Your logo and colours in the dashboard", plans: vipOnly },
  { group: "team", label: "Private Slack channel with our team", plans: vipOnly },
  { group: "team", label: "One-to-one onboarding", plans: vipOnly },
  { group: "team", label: "Sales data and analytics review", plans: vipOnly },
  { group: "team", label: "Priority support (replies within 4 business hours)", plans: vipOnly },
];

/** Plan names that include a feature, joined for copy: "Growth and VIP". */
export const plansWith = (label: string) => {
  const names = PLANS.filter((plan) => PLAN_FEATURES.find((row) => row.label === label)?.plans[plan.id]).map((plan) => plan.name);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names.join("");
};

/**
 * "5x the sales and 4x the team of Starter": how a plan scales up from the one
 * below. Null when either plan has no limit, since there is no multiple to show.
 */
export const planMultipleLine = (plan: Plan, below: Plan) => {
  if ([plan.salesLimitUsd, below.salesLimitUsd, plan.includedMembers, below.includedMembers].some(isUnlimited)) return null;
  const times = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}x`;
  return `${times(plan.salesLimitUsd! / below.salesLimitUsd!)} the sales and ${times(plan.includedMembers! / below.includedMembers!)} the team of ${below.name}`;
};

// What each plan card lists (owner, 2026-12-27). Growth opens with
// planMultipleLine, which is worked out from the limits above.
export const PLAN_HIGHLIGHTS: Record<PlanId, { intro: string; items: string[] }> = {
  starter: {
    intro: "Everything to sell and pay your team",
    items: ["Checkout links, payment plans and subscriptions", "Automatic commission splits and payouts", "Leaderboard, badges and rewards for reps"],
  },
  growth: {
    intro: "Everything in Starter, plus",
    items: [
      "Calls synced from your CRM (Calendly, iClosed and more)",
      "Analytics for the team and each rep",
      "Automatic bonuses when goals are hit",
      "Higher commission when goals are hit",
      "Goal tracker for reps",
    ],
  },
  vip: {
    intro: "Everything in Growth, plus",
    items: [
      "Custom branding",
      "VIP Slack",
      "One-to-one onboarding",
      "Sales data and analytics review",
      "Priority support within 4 business hours",
    ],
  },
};

export const EVERY_PLAN_INCLUDES = [
  "Products and checkout links",
  "Payment plans and instalments",
  "Customer subscriptions",
  "Deals pipeline and sales tracking",
  "Refunds and failed-payment recovery",
  "Stripe or Whop",
  "Automatic commission splits and automatic payouts to your team",
  "Reps can send you invoices",
  "Leaderboard and badges; reward reps with cash or a badge",
  "Team roles and invites",
  "Slack and custom webhooks",
  "Dashboard and CSV export",
  "Guided setup and support inbox",
];

export const planMonthlyTotalUsd = (plan: Plan, members: number) =>
  plan.priceUsd + (isUnlimited(plan.includedMembers) ? 0 : Math.max(0, members - plan.includedMembers) * EXTRA_MEMBER_USD);

export interface PlanRecommendation {
  planId: PlanId;
  monthlyTotalUsd: number;
  savingsUsd: number | null;
}

/**
 * Cheapest plan whose monthly sales limit fits, counting extra team members
 * (the owner never counts as one). Ties go to the smaller plan. `savingsUsd`
 * compares against the smallest plan that fits. VIP has no limit, so some
 * plan always fits.
 */
export function recommendPlan(salesUsd: number, members: number): PlanRecommendation {
  const fitting = PLANS.filter((plan) => isUnlimited(plan.salesLimitUsd) || plan.salesLimitUsd >= salesUsd);
  const seats = Math.max(0, Math.floor(members));
  let best = fitting[0];
  for (const plan of fitting) {
    if (planMonthlyTotalUsd(plan, seats) < planMonthlyTotalUsd(best, seats)) best = plan;
  }
  const bestTotal = planMonthlyTotalUsd(best, seats);
  const savings = planMonthlyTotalUsd(fitting[0], seats) - bestTotal;
  return { planId: best.id, monthlyTotalUsd: bestTotal, savingsUsd: savings > 0 ? savings : null };
}
