// v2 site copy. Product facts come from product.md; every number is rendered
// from src/lib/pricing.ts (and src/lib/affiliate.ts) so prices and fees can never drift between pages.
import { AFFILIATE_COMMISSION_LABEL, AFFILIATE_COOKIE_DAYS, commissionCents } from "@/lib/affiliate";
import {
  COMMISSION_FEE_LABEL,
  EXTRA_MEMBER_USD,
  EXTRA_MEMBER_YEARLY_USD,
  HOLD_DAYS,
  PLANS,
  STARTING_PRICE_USD,
  TRIAL_DAYS,
  USAGE_WARNING_PCTS,
  YEARLY_FREE_MONTHS,
  YEARLY_LABEL,
  formatUsd,
  formatUsdCents,
  plansWith,
} from "@/lib/pricing";
import { holdsMoneyAnswer, providerPhrase, providersAnswer, trustProviderLine, whopBalanceLine } from "./providers";

const starting = formatUsd(STARTING_PRICE_USD);
const seat = formatUsd(EXTRA_MEMBER_USD);
const seatYearly = formatUsd(EXTRA_MEMBER_YEARLY_USD);
const [warnLow, warnHigh] = USAGE_WARNING_PCTS;
const growth = PLANS.find((plan) => plan.id === "growth") ?? PLANS[0];
const vip = PLANS.find((plan) => plan.id === "vip") ?? PLANS[PLANS.length - 1];
const limited = PLANS.filter((plan) => plan.salesLimitUsd !== null).map((plan) => plan.name).join(" and ");
const callsPlans = plansWith("Calls synced from your CRM (Calendly, iClosed and more)");
const analyticsPlans = plansWith("Analytics for the team and each rep");
const goalPlans = plansWith("Automatic bonuses when goals are hit");

export const priceLine = () => `From ${starting} a month · Cancel any time`;

export const trialLine = () => `${TRIAL_DAYS}-day free trial`;

// The free trial (product_updates.md, section 2).
export const trial = {
  title: `Try any plan free for ${TRIAL_DAYS} days.`,
  promise: "We never charge without asking.",
  points: [
    { title: "A card to start", text: "A card is needed to start your trial, and it's saved so your plan can start in one click." },
    { title: "Nothing charged until you say so", text: "When the trial ends, nothing is charged unless you click Start plan." },
    { title: "Start early, keep your free days", text: "Start your plan during the trial and your first charge is on the day the trial would have ended." },
    { title: "Your data stays safe", text: "If you don't start, nothing is charged. New activity pauses, and your data and your team's earnings stay safe until you choose a plan." },
  ],
  footnote: "One free trial per card. Your dashboard shows how many trial days are left at the top of every page.",
};

// Custom branding on VIP (product_updates.md, section 3).
export const branding = {
  title: "Your brand, your dashboard.",
  support: `On ${vip.name}, your team works in a dashboard with your logo and your colours, not ours.`,
};

// Line under the plan cards (owner, 2026-12-27).
export const extraMembersLine = () =>
  `Extra team members on ${limited} are ${seat} a month each (${seatYearly} a year on yearly). You don't count as a member. ${vip.name} has no limits.`;

// The affiliate program (owner, 2026-11-11). Duration of the recurring commission
// is "for as long as they stay" until the owner confirms otherwise.
const pct = AFFILIATE_COMMISSION_LABEL;
const creditDays = AFFILIATE_COOKIE_DAYS;
const growthCommission = formatUsdCents(commissionCents(growth) / 100);

export const affiliate = {
  title: `Affiliate program: earn ${pct} recurring | RevSplitPay`,
  description: `Earn ${pct} of every payment from the sales teams you refer to RevSplitPay, every month they stay. Free to join, with a ${creditDays}-day referral window.`,
  heroLead: "Earn ",
  heroGrad: `${pct} every month`,
  heroTail: " for every team you refer.",
  heroSupport: `Recommend RevSplitPay to sales teams you know. When they subscribe, you earn ${pct} of what they pay, for as long as they stay.`,
  facts: [`${pct} recurring`, `${creditDays}-day referral window`, "Free to join"],
  visualSummary: `Example: a referral link brings in a new team on the Growth plan, and you earn ${growthCommission} every month they pay.`,
  calcTitle: "See what your referrals are worth.",
  calcSupport: "Pick a plan and how many teams you refer. You earn on every payment they make.",
  calcFootnote: `Example using monthly plan prices. You earn ${pct} of what each team actually pays, so yearly plans and discounts change the amount. Not a promise of earnings.`,
  stepsTitle: "Three steps to your first commission.",
  steps: [
    { title: "Join for free", text: "Sign up for the affiliate program and get your own referral link." },
    { title: "Share your link", text: `Send it to sales teams you know or share it with your audience. Anyone who signs up within ${creditDays} days of clicking it is credited to you.` },
    { title: "Earn every month", text: `When their ${TRIAL_DAYS}-day free trial ends and they start paying, you earn ${pct} of each payment, for as long as they stay.` },
  ],
  whoTitle: "Made for people who know sales teams.",
  who: [
    "Sales coaches and trainers",
    "Consultants and agency owners",
    "Creators and communities for sales professionals",
    "Anyone who already works with high-ticket sales teams",
  ],
  getTitle: "What you get",
  get: [
    "Your own referral link",
    "A dashboard for your clicks, sign-ups and earnings",
    `${pct} of every payment, for as long as they stay`,
  ],
  ctaTitle: "Know a sales team that should be paid automatically?",
  ctaSupport: `Refer them to RevSplitPay and earn ${pct} of what they pay, every month they stay.`,
  ctaPill: "Free to join",
};

export const home = {
  title: "RevSplitPay | One payment in, everyone paid out",
  description: `Your customer pays once, and every closer, setter, partner and manager is paid their exact share automatically. Runs on ${providerPhrase()}.`,
  heroTitle: "One payment in, everyone paid out.",
  heroSupport:
    "Your customer pays once, and every closer, setter, partner and manager is paid their exact share automatically.",
  problemTitle: "The end of commission spreadsheets.",
  problemSupport: "What paying a team by hand looks like, and what changes.",
  howTitle: "From checkout link to payout.",
  howSupport: `Your customer pays your ${providerPhrase()} account. RevSplitPay works out every share and pays each person after the ${HOLD_DAYS}-day safety hold.`,
  productTitle: "Everything between a sale and a paid team.",
  productSupport: "Checkout links, automatic splits, payouts, invoices and rewards in one place.",
  pricingTitle: "Plans that grow with your team.",
  pricingSupport: `From ${starting} a month, or yearly with ${YEARLY_LABEL}. Every plan starts with a ${TRIAL_DAYS}-day free trial.`,
  trustTitle: "Your money stays where it should.",
  trustSupport: `Payments run on ${providerPhrase()}. RevSplitPay never stores card details.`,
  faqTitle: "Questions owners ask first.",
  ctaTitle: "Get paid. Get your team paid. Automatically.",
};

export const problemRows = [
  ["Commissions tracked in spreadsheets, prone to mistakes", "Every split is calculated automatically from the sale"],
  ["Reps wait days or weeks to be paid by hand", "Payouts go automatically to each person's own account"],
  ["“Who closed this deal?” arguments", "Each deal records exactly who worked it and their share"],
  ["Refunds and chargebacks wreck the commission records", "Refunds are handled and commissions adjusted automatically"],
  ["Failed instalments and subscriptions go unnoticed", "Failed payments are flagged, retried, and the customer is sent a link to pay"],
  ["No visibility for reps", "Every rep sees their deals, earnings and payout dates"],
  ["Motivating a team takes manual effort", "Awards, automatic bonuses, badges, tiers and a leaderboard"],
] as const;

export const steps = [
  { title: "Create your workspace", text: `Choose a plan and connect your payment account on ${providerPhrase()}.` },
  { title: "Invite your team", text: "Give each person a role and their commission share. Each member connects their own payout account." },
  { title: "Create a checkout link", text: "Pick a product, the price and how the customer pays, and add who worked the deal." },
  { title: "Your customer pays", text: `The payment goes to your business through ${providerPhrase()}.` },
  { title: "Everyone gets their share", text: `RevSplitPay records the sale and works out each commission. After a ${HOLD_DAYS}-day safety hold, it pays each person automatically.` },
  { title: "Track everything", text: "Owners see sales, deals, payouts and team performance. Reps see their own deals, earnings and upcoming payouts." },
];

export const productRows = [
  {
    id: "commissions",
    title: "Commissions split themselves",
    text: "Every sale splits between the closer, setter, partner and manager on the deal, at each person's own rate. Managers can earn an override, and partners can earn a share of every sale.",
  },
  {
    id: "payouts",
    title: `Payouts after a ${HOLD_DAYS}-day hold`,
    text: `Commissions wait ${HOLD_DAYS} days so refunds and chargebacks are handled cleanly, then go straight to each person's own account. Every rep sees each commission and its payout date.`,
    example: "payouts" as const,
  },
  {
    id: "payment-types",
    title: "Every way your customers pay",
    text: "One-time payments, subscriptions from weekly to annual, equal instalments and custom payment plans. Every renewal and instalment pays the team again.",
  },
  {
    id: "recovery",
    title: "Refunds and failed payments, handled",
    text: "Refund a sale and the commissions adjust. Failed renewals and instalments are flagged and retried, and payment-plan customers get a link to pay.",
  },
  {
    id: "invoices",
    title: "Invoices from your team",
    text: `Team members invoice you for extra work or an agreed bonus. You approve and pay in one click by card, bank transfer ${whopBalanceLine() ?? ""}`.trim() + ". RevSplitPay adds no fee.",
  },
  {
    id: "rewards",
    title: "Rewards that run themselves",
    text: "Give badges and cash awards, set automatic bonuses for hitting goals, and let reps climb tiers from Bronze to Legendary on a leaderboard that updates itself.",
    example: "leaderboard" as const,
  },
];

export const trustPoints = [
  { title: "No card data stored", text: `Card details are handled entirely by ${providerPhrase()}. ${trustProviderLine()}` },
  { title: "Splits can't be rewritten", text: "Every split is recorded at the time of sale, giving a clear audit trail for every dollar." },
  { title: "No surprise charges", text: "The price is shown before every upgrade, and a plan change never charges without confirmation." },
  { title: "Money in motion keeps moving", text: "Even if a workspace is paused, existing payments, commissions and payouts continue, and pausing never deletes data." },
  { title: "Secure accounts", text: "Sign-in is handled by a dedicated authentication provider, and each role only sees what it should." },
];

export type FaqGroup = "payouts" | "billing" | "calls" | "providers" | "affiliates";

export const faqs: { group: FaqGroup; q: string; a: string }[] = [
  { group: "payouts", q: "Do my reps need to do anything to get paid?", a: `They connect their own ${providerPhrase()} payout account once. After that, every commission is paid to them automatically.` },
  { group: "payouts", q: "When do reps get paid?", a: `${HOLD_DAYS} days after the customer's payment clears, to protect against refunds. Early pay can be arranged on request.` },
  { group: "payouts", q: "What happens if a customer refunds?", a: "Refund from RevSplitPay and the commissions are adjusted automatically." },
  { group: "payouts", q: "What if a customer's card fails on an instalment or renewal?", a: "The deal is flagged and the payment is retried automatically. For payment plans, the customer is emailed a link to pay." },
  { group: "payouts", q: `Who pays the ${COMMISSION_FEE_LABEL} fee?`, a: "It comes out of each team member's commission when it's paid out. There's nothing on the share of the sale your business keeps, and no fee on invoices, payment requests or paid awards." },
  { group: "billing", q: "How does the free trial work?", a: `You get ${TRIAL_DAYS} days free. You add a card to start, but nothing is charged unless you click Start plan. If you don't, the trial simply ends and you're never billed.` },
  { group: "billing", q: `What does "${YEARLY_LABEL}" mean?`, a: `Yearly billing costs ${12 - YEARLY_FREE_MONTHS} months' price for 12 months. ${vip.name} is ${formatUsd(vip.yearlyPriceUsd)} a year instead of ${formatUsd(vip.priceUsd * 12)}.` },
  { group: "billing", q: "What happens when I reach my plan's sales limit?", a: `We warn you at ${warnLow}% and ${warnHigh}%. On ${limited}, new deals and checkout links pause at the limit until you upgrade. Your team keeps everything they've earned. ${vip.name} has no limit.` },
  { group: "billing", q: "Do I count as a team member?", a: "No. The owner never uses a seat." },
  { group: "billing", q: "What happens if my team grows past my plan?", a: `On ${limited}, each extra member is ${seat} a month (${seatYearly} a year on yearly). ${vip.name} includes unlimited members.` },
  { group: "billing", q: "Can I change plans?", a: "Yes, any time. Upgrades start right away, and you only pay the difference for the rest of your billing period. Downgrades start at your next renewal." },
  { group: "billing", q: "Can I sell subscriptions and payment plans?", a: "Yes: recurring subscriptions from weekly to annual, equal instalments, and fully custom payment plans with your own amounts and dates." },
  { group: "calls", q: "Which booking tools work with Calls?", a: `Calendly, iClosed, Zapier, Make, and any tool that can send a webhook. Calls is on ${callsPlans}.` },
  { group: "providers", q: "Does RevSplitPay hold our money?", a: holdsMoneyAnswer() },
  { group: "providers", q: "Which payment providers do you support?", a: providersAnswer() },
  { group: "affiliates", q: "Who can join the affiliate program?", a: "Anyone. Joining is free, and you get your own referral link to share." },
  { group: "affiliates", q: "How much do I earn?", a: `${pct} of every payment a team you refer makes, for as long as they stay subscribed. A team on Growth at ${formatUsd(growth.priceUsd)} a month earns you ${growthCommission} a month.` },
  { group: "affiliates", q: "How long do I have to get credit?", a: `Anyone who signs up within ${creditDays} days of clicking your link, on the same device and browser, is credited to you.` },
  { group: "affiliates", q: "When does my commission start?", a: `When the team's ${TRIAL_DAYS}-day free trial ends and they make their first payment. You then earn on every payment after that.` },
  { group: "affiliates", q: "Where do I see my referrals and earnings?", a: "In your affiliate dashboard, which shows your clicks, sign-ups, earnings and payouts." },
];

/** The questions in some FAQ groups, in order: what a page shows and puts in its FAQ structured data. */
export const faqsIn = (groups: FaqGroup[]) => faqs.filter((item) => groups.includes(item.group));

export const roles = [
  { role: "Owner", text: "Everything: products, checkout links, sales, deals, team, commissions, invoices, awards, billing and integrations. Does not earn commissions." },
  { role: "Admin", text: "Helps run the business: sales, deals, the whole team's payouts, invoices, team management and billing (view only). Can also earn commissions." },
  { role: "Sales Manager", text: "Manages their team: products, sales, deals, team management, awards and their own payouts, including override commission." },
  { role: "Closer", text: "Creates checkout links and closes deals; sees their deals, payouts, invoices, awards, achievements and public profile." },
  { role: "Setter", text: "Books the calls; sees the deals they set, their payouts, invoices, awards and achievements." },
  { role: "Partner", text: "Earns a share of sales, per deal or business-wide; sees their deals, payouts, invoices and awards." },
  { role: "Staff", text: "Support team members; see their payouts, invoices and awards." },
  { role: "Viewer", text: "Read-only access for accountants or observers." },
];

export const featureGroups = [
  {
    id: "selling",
    title: "Selling and checkout",
    summary: "Shareable checkout links for every way your customers pay, with every sale tracked as a deal.",
    points: [
      "Products: your offer catalogue, with prices",
      "One-time payments, subscriptions (weekly to annual, optional end date) and equal instalments",
      "Custom payment plans with your own amounts and dates",
      "Deals pipeline with status, customer, product, cycles paid and everyone involved",
      "Sales page: gross sales, paid to the team, pending and net to the business",
      "Verified customer name, email and payment reference on each sale",
      "Refunds adjust commissions automatically",
      "Failed renewals and instalments are flagged, retried and sent a payment link",
    ],
  },
  {
    id: "calls",
    title: "Calls",
    badge: `${callsPlans} plans`,
    headline: "Every sales call in one place, synced from your CRM.",
    summary:
      "Calls booked in Calendly, iClosed or any booking tool show up in RevSplitPay by themselves. Your closers mark what happened on each one, send a checkout link straight from the call, and you see exactly which calls turn into money.",
    points: [
      "Synced from your CRM (Calendly, iClosed and more)",
      "Upcoming, Past and Needs outcome views",
      "Filter by closer, setter and outcome",
      "Full history of every call with each lead",
      "Move a call to a new time when the lead reschedules",
      "Create a checkout link from a closed call, credited to its closer",
      "See when a closed call is still waiting for the customer to pay",
    ],
    steps: [
      { title: "Connect your booking tool once.", text: "Point Calendly, iClosed, Zapier, Make or any tool that can send a webhook at your RevSplitPay link. New bookings, reschedules and cancellations appear on the Calls page automatically." },
      { title: "Every call lands with the right people.", text: "Each call shows its lead, its closer and its setter, so credit is clear from the start." },
      { title: "Mark the outcome in two clicks.", text: "After the call, the closer answers one question: did they buy? Sale sends the customer a checkout link straight from the call. If not, mark Follow-up, Lost or Unqualified, or No-show or Cancelled if the call didn't happen. Optionally book the next call right there." },
      { title: "Nothing slips through.", text: "Calls that ended without an outcome sit in a Needs outcome list until someone updates them." },
    ],
  },
  {
    id: "analytics",
    title: "Analytics",
    badge: `${analyticsPlans} plans`,
    headline: "See how your team is really selling: calls, deals and cash.",
    summary:
      "One page shows your whole team's numbers and every rep's, for any month or date range. See who books, who shows up, who closes and how much cash actually comes in.",
    points: [
      "Show-up rate: how many booked calls the lead actually attended",
      "Close rate: how many of those live calls turned into a sale",
      "Revenue: what your team closed, projected from closed calls at your average deal value",
      "Cash collected and Cash collected %: money actually paid, compared with revenue",
      "Average deal size and average cash collected per call",
      "Still owed: money customers owe on deals that isn't paid yet",
      "Outcomes for every call; click any number to open those exact calls",
      "Whole team, closers and setters, each rep on their own, for any month or a custom date range",
      "Built from your real calls and payments, nothing to enter by hand",
    ],
  },
  {
    id: "commissions",
    title: "Commissions",
    summary: "Every sale splits automatically between the people who worked it.",
    points: [
      "Split every sale between closer, setter, partner and manager",
      "Per-person rates set by the owner or a manager",
      "Override commission for sales managers on their team's deals",
      "Business-wide partner share on every sale",
      "Renewals and instalments pay the team again, automatically",
      "Splits recorded at the time of sale; later team changes never rewrite past deals",
    ],
  },
  {
    id: "payouts",
    title: "Payouts",
    summary: `Automatic payouts to each person's own account after a ${HOLD_DAYS}-day safety hold.`,
    points: [
      `Automatic payouts to each member's own ${providerPhrase()} account`,
      `${HOLD_DAYS}-day hold so refunds and chargebacks are handled cleanly`,
      "My Payouts: every commission with its status and payout date",
      "Owner and admin view of what the whole team has earned and been paid",
      "Early pay on request, arranged by the RevSplitPay team",
      "Failed payouts can be retried once the member fixes their account",
    ],
    example: "payouts" as const,
  },
  {
    id: "invoices",
    title: "Invoices",
    summary: "Team members invoice the business for work outside a normal deal.",
    points: [
      "Owners review and approve or reject each request",
      `Pay in one click by card, bank transfer ${whopBalanceLine() ?? ""}`.trim(),
      "No RevSplitPay fee on invoices or paid awards",
      "Invoices appear in the member's payouts and the business records",
    ],
  },
  {
    id: "rewards",
    title: "Rewards and motivation",
    summary: "Awards, automatic bonuses and a leaderboard that keep the team motivated.",
    points: [
      "Badge and cash awards; cash awards come with a payment link",
      `Award rules: automatic bonuses for hitting goals (${goalPlans})`,
      `Commission boosts for reps who hit a goal (${goalPlans})`,
      `Goal tracker for reps (${goalPlans})`,
      "Achievements and badges earned automatically",
      "Performance tiers from Bronze to Legendary, and a team leaderboard",
      "Public rep profile with verified results, rank and badges",
    ],
    example: "leaderboard" as const,
  },
  {
    id: "team",
    title: "Team management",
    summary: "Roles, rates and invites for everyone on the team.",
    points: [
      "Eight roles with the right access for each",
      "Invites and join codes with role and commission already set",
      "Change roles and rates, set override shares, remove members",
    ],
  },
  {
    id: "branding",
    title: "Custom branding",
    badge: `${vip.name} plan`,
    summary: "Make RevSplitPay look like your own, for everyone in your workspace.",
    points: [
      "Your logo at the top of the sidebar, in place of ours",
      "Your brand colour across buttons, links, highlights, charts and the active menu item",
      "Works in light and dark mode: a colour that would be hard to read is adjusted slightly so text stays readable",
      "Your name and logo in the browser tab",
      "Pick one of 8 preset colours or enter your own, upload a logo, and preview it before saving",
      "A small \"Powered by RevSplitPay\" credit stays at the bottom of the sidebar",
    ],
  },
  {
    id: "reporting",
    title: "Visibility and reporting",
    summary: "The numbers each person needs, as they happen.",
    points: [
      "Overview dashboard with the key numbers",
      "In-app alerts for sales, payouts, failed payments, awards and plan notices, plus email for important events",
      "CSV export of your data",
    ],
  },
  {
    id: "integrations",
    title: "Integrations",
    summary: "Connect the tools your team already uses.",
    points: [
      "Slack: post sales and payment events to your channels",
      "Custom webhooks: send events like deal closed or invoice paid to your tools",
      `Booking tools: Calendly, iClosed, Zapier, Make or any webhook sends calls to Calls (${callsPlans})`,
      `${providerPhrase()} as your payment provider`,
    ],
  },
  {
    id: "onboarding",
    title: "Onboarding and support",
    summary: "Getting every role set up, and help when you need it.",
    points: ["Guided setup checklist for every role", "Support inbox to reach the RevSplitPay team from inside the app"],
  },
];

export const billingPoints = [
  "The owner never counts as a team member.",
  `Every plan starts with ${TRIAL_DAYS} days free. Nothing is charged unless you click Start plan.`,
  `Yearly billing gives you ${YEARLY_LABEL}: 12 months for the price of ${12 - YEARLY_FREE_MONTHS}. The sales limit stays monthly. Switch to yearly any time (charged now, with credit for the unused month); switching back to monthly happens at the end of the year.`,
  `On ${limited}, an extra team member costs ${seat} a month (${seatYearly} a year on yearly billing), charged when they join. A paid seat stays paid until the next bill, so someone can be replaced at no extra cost. ${vip.name} includes unlimited members.`,
  "Upgrades happen instantly and you pay only the difference for the rest of the month or year. Downgrades take effect at the next bill.",
  "The exact amount is shown before you confirm any change.",
  `Usage warnings arrive at ${warnLow}% and ${warnHigh}% of your plan's monthly sales limit.`,
  `At the limit on ${limited}, new deals and checkout links pause until you upgrade. ${vip.name} has no sales limit. Your team keeps access to everything they've earned, existing links, subscriptions and instalments keep collecting, and payouts keep going out.`,
  "You are never moved down a plan automatically.",
  "Discount codes can be applied at signup or later from Billing.",
  "Cancel any time: everything works until the end of the period you paid for, with no final bill.",
  "All prices are in USD, billed monthly or yearly in advance.",
];
