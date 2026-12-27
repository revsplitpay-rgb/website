import { APP_SIGNUP_URL } from "@/lib/links";
import {
  COMMISSION_FEE_BP,
  COMMISSION_FEE_LABEL,
  EXTRA_MEMBER_USD,
  PLANS,
  STARTING_PRICE_USD,
  TRIAL_DAYS,
  YEARLY_LABEL,
  formatBp,
  formatUsd,
  recommendPlan,
} from "@/lib/pricing";
import { ArrowRight, CalendarClock, Check, CreditCard, MousePointerClick, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";
import CtaBand from "../components/cta-band";
import Faq from "../components/faq";
import PageMeta from "../components/page-meta";
import { breadcrumbLd, faqLd, softwareLd } from "../seo/jsonld";
import PlanCards from "../components/plan-cards";
import PlanCompare, { EveryPlan } from "../components/plan-compare";
import PageHero from "../components/page-hero";
import { Reveal } from "../components/motion";
import { ButtonLink, Container, Grad, Panel, Section, SectionHeading } from "../components/ui";
import { billingPoints, faqsIn, priceLine, trial, type FaqGroup } from "../content/copy";
import { formatCents, parseSaleInput } from "../lib/split";
import { providerPhrase } from "../content/providers";

// Worked fee example (owner, 2026-12-27): a 10% commission on a 5,000 dollar sale.
const EXAMPLE_SALE_CENTS = 5_000 * 100;
const EXAMPLE_RATE_PCT = 10;
const EXAMPLE_COMMISSION_CENTS = (EXAMPLE_SALE_CENTS * EXAMPLE_RATE_PCT) / 100;
const exampleFeeCents = Math.round((EXAMPLE_COMMISSION_CENTS * COMMISSION_FEE_BP) / 10_000);
const MAX_MEMBERS = 200;

const TRIAL_ICONS = [CreditCard, MousePointerClick, CalendarClock, ShieldCheck];

/** How the free trial works: four promises from the app's trial rules. */
const TrialHow = () => (
  <Section tone="tint" labelledBy="trial-title">
    <Container>
      <SectionHeading id="trial-title" center eyebrow="Free trial" title="How the free trial works." support={trial.promise} />
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {trial.points.map((point, index) => {
          const Icon = TRIAL_ICONS[index];
          return (
            <li key={point.title}>
              <Reveal delay={index * 80} className="h-full">
                <div className="v2-card v2-card-hover h-full p-6">
                  <span className="v2-icon-tile h-10 w-10" aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{point.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{point.text}</p>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
      <p className="mt-8 text-center text-sm text-muted-foreground">{trial.footnote}</p>
    </Container>
  </Section>
);

const FeeStrip = () => (
  <Section labelledBy="fees-title">
    <Container>
      <SectionHeading
        id="fees-title"
        eyebrow="Fees"
        title="One small fee, only when your team gets paid."
        support="Your plan covers the software. A small fee comes out of each team member's payout, and the share of the sale your business keeps is never charged."
      />
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        <Panel>
          <p className="v2-stat v2-gradient-text">{COMMISSION_FEE_LABEL}</p>
          <p className="mt-3 text-[0.9375rem] text-muted-foreground">
            Of each commission paid to a team member. Nothing on the share of the sale your business keeps.
          </p>
        </Panel>
        <Panel>
          <p className="v2-stat v2-gradient-text">{formatBp(0)}</p>
          <p className="mt-3 text-[0.9375rem] text-muted-foreground">
            On invoices, payment requests and paid awards. Card processing fees from {providerPhrase()} apply as usual, and you can choose to
            add them to the customer's price when you make a checkout link.
          </p>
        </Panel>
        <Panel raised className="v2-gradient-border">
          <p className="text-sm font-medium uppercase tracking-[0.12em] text-[rgb(var(--v2-deep))]">Worked example</p>
          <p className="mt-2 text-sm text-muted-foreground">
            A {formatCents(EXAMPLE_SALE_CENTS)} sale with a {EXAMPLE_RATE_PCT}% commission.
          </p>
          <dl className="mt-3 space-y-2 text-[0.9375rem]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Closer's commission</dt>
              <dd className="v2-num text-foreground">{formatCents(EXAMPLE_COMMISSION_CENTS)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{COMMISSION_FEE_LABEL} fee</dt>
              <dd className="v2-num text-foreground">−{formatCents(exampleFeeCents)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-2 font-medium">
              <dt className="text-foreground">Paid to the closer</dt>
              <dd className="v2-num v2-gradient-text text-lg font-semibold">{formatCents(EXAMPLE_COMMISSION_CENTS - exampleFeeCents)}</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </Container>
  </Section>
);

const PlanPicker = () => {
  const uid = useId();
  const [sales, setSales] = useState("50,000");
  const [members, setMembers] = useState("8");

  const salesResult = parseSaleInput(sales);
  const memberCount = Math.min(MAX_MEMBERS, Math.max(0, Math.floor(Number(members) || 0)));
  const rec = salesResult.ok ? recommendPlan(salesResult.value / 100, memberCount) : null;
  const plan = rec ? PLANS.find((p) => p.id === rec.planId) : undefined;

  return (
    <Section tone="tint" labelledBy="picker-title">
      <Container className="relative grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <SectionHeading
          id="picker-title"
          eyebrow="Plan finder"
          title="Find your plan."
          support={`Tell us your monthly sales and team size. Extra team members on Starter and Growth are ${formatUsd(EXTRA_MEMBER_USD)} a month each, and you never count as one.`}
        />
        <Panel raised>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-sales`} className="text-sm font-medium text-foreground">
                Monthly sales (USD)
              </label>
              <input
                id={`${uid}-sales`}
                inputMode="decimal"
                value={sales}
                onChange={(e) => setSales(e.target.value)}
                aria-invalid={!salesResult.ok}
                aria-describedby={!salesResult.ok ? `${uid}-sales-error` : undefined}
                className="v2-num mt-2 h-12 w-full rounded-[12px] border border-border bg-white px-4 text-foreground shadow-[0_1px_2px_rgb(11_26_51/0.05)] focus:border-primary"
              />
              {!salesResult.ok && (
                <p id={`${uid}-sales-error`} className="mt-2 text-sm text-destructive">
                  {salesResult.error.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={`${uid}-members`} className="text-sm font-medium text-foreground">
                Team members (not you)
              </label>
              <input
                id={`${uid}-members`}
                type="number"
                min={0}
                max={MAX_MEMBERS}
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                className="v2-num mt-2 h-12 w-full rounded-[12px] border border-border bg-white px-4 text-foreground shadow-[0_1px_2px_rgb(11_26_51/0.05)] focus:border-primary"
              />
            </div>
          </div>
          <div className="mt-6 border-t border-border pt-6" aria-live="polite">
            {rec && plan && (
              <>
                <p className="text-sm text-muted-foreground">Best fit</p>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
                  <span className="text-2xl font-semibold tracking-tight text-foreground">{plan.name}</span>
                  <span className="v2-num v2-gradient-text text-2xl font-semibold">{formatUsd(rec.monthlyTotalUsd)}</span>
                  <span className="text-muted-foreground">/month</span>
                </p>
                <p className="mt-2 text-[0.9375rem] text-muted-foreground">
                  {plan.includedMembers === null
                    ? "Unlimited sales and team members included."
                    : memberCount > plan.includedMembers
                      ? `${plan.includedMembers} members included, plus ${memberCount - plan.includedMembers} extra.`
                      : `Up to ${plan.includedMembers} members included.`}
                  {rec.savingsUsd !== null && ` Saves ${formatUsd(rec.savingsUsd)} a month over a smaller plan with extra seats.`}
                </p>
              </>
            )}
            {!rec && <p className="text-[0.9375rem] text-muted-foreground">Enter your monthly sales to see a plan.</p>}
          </div>
        </Panel>
      </Container>
    </Section>
  );
};

const Compare = () => (
  <Section labelledBy="compare-title">
    <Container>
      <SectionHeading
        id="compare-title"
        center
        eyebrow="Compare"
        title="Compare all features."
        support={`Simple plans. Pay monthly, or yearly with ${YEARLY_LABEL}.`}
      />
      <div className="mt-12">
        <PlanCompare />
      </div>
    </Container>
  </Section>
);

const Billing = () => (
  <Section tone="tint" labelledBy="billing-title">
    <Container className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <SectionHeading
          id="billing-title"
          eyebrow="Billing"
          title="How billing works."
        />
      </div>
      <Reveal>
        <ul className="v2-card divide-y divide-border">
          {billingPoints.map((point) => (
            <li key={point} className="flex gap-3.5 px-6 py-4 text-[0.9375rem] text-foreground">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[rgb(0_114_228/0.1)] text-primary">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </Reveal>
    </Container>
  </Section>
);

// The FAQ groups the pricing page shows; its FAQ structured data lists exactly these.
const FAQ_GROUPS: FaqGroup[] = ["billing", "calls"];

const Pricing = () => (
  <>
    <PageMeta
      title="Pricing | RevSplitPay"
      description={`${priceLine()}. Plans for teams of every size, with fees shown up front.`}
      path="/pricing"
      jsonLd={[softwareLd(), faqLd(faqsIn(FAQ_GROUPS)), breadcrumbLd([{ name: "Pricing", path: "/pricing" }])]}
    />
    <PageHero
      eyebrow="Pricing"
      title={
        <>
          Try any plan <Grad>free for {TRIAL_DAYS} days.</Grad>
        </>
      }
      support={`${trial.promise} From ${formatUsd(STARTING_PRICE_USD)} a month, or yearly with ${YEARLY_LABEL}.`}
    >
      <ButtonLink href={APP_SIGNUP_URL}>
        Start free trial <ArrowRight aria-hidden="true" />
      </ButtonLink>
    </PageHero>
    <Section>
      <Container>
        <PlanCards />
        <EveryPlan />
      </Container>
    </Section>
    <TrialHow />
    <FeeStrip />
    <PlanPicker />
    <Compare />
    <Billing />
    <Faq groups={FAQ_GROUPS} title="Billing questions." />
    <CtaBand />
  </>
);

export default Pricing;
