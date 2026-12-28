import { describe, expect, it } from "vitest";
import {
  BANK_TRANSFER_FEE_BP,
  BANK_TRANSFER_FEE_MAX_USD,
  COMMISSION_FEE_BP,
  COMMISSION_FEE_LABEL,
  EXTRA_MEMBER_USD,
  EXTRA_MEMBER_YEARLY_USD,
  HOLD_DAYS,
  DISPLAY_PLANS,
  PLANS,
  PLAN_FEATURES,
  TRIAL_DAYS,
  USAGE_WARNING_PCTS,
  YEARLY_FREE_MONTHS,
  YEARLY_LABEL,
  formatUsdCents,
  planMultipleLine,
  plansWith,
  recommendPlan,
  yearlyMonthlyUsd,
  yearlySavingsUsd,
} from "./pricing";

// These numbers come from product.md section 8 (owner update, 2026-12-27). If
// this test fails after a pricing change, update product.md and the app first.
describe("pricing matches product.md", () => {
  it("has the three plans with their prices, limits and seats", () => {
    expect(PLANS.map((p) => [p.id, p.name, p.priceUsd, p.salesLimitUsd, p.includedMembers])).toEqual([
      ["starter", "Starter", 97, 100_000, 5],
      ["growth", "Growth", 297, 500_000, 20],
      ["vip", "VIP", 497, null, null],
    ]);
  });

  it("has the fees, extras and labels", () => {
    expect(EXTRA_MEMBER_USD).toBe(20);
    expect(EXTRA_MEMBER_YEARLY_USD).toBe(200);
    expect(COMMISSION_FEE_BP).toBe(200);
    expect(BANK_TRANSFER_FEE_BP).toBe(80);
    expect(BANK_TRANSFER_FEE_MAX_USD).toBe(5);
    expect(HOLD_DAYS).toBe(7);
    expect(USAGE_WARNING_PCTS).toEqual([80, 90]);
    expect(COMMISSION_FEE_LABEL).toBe("2%");
  });

  it("describes the step up to Growth, and none to unlimited VIP", () => {
    expect(planMultipleLine(PLANS[1], PLANS[0])).toBe("5x the sales and 4x the team of Starter");
    expect(planMultipleLine(PLANS[2], PLANS[1])).toBeNull();
  });

  it("puts Calls and Analytics on Growth and VIP, branding on VIP only", () => {
    expect(plansWith("Calls synced from your CRM (Calendly, iClosed and more)")).toBe("Growth and VIP");
    expect(plansWith("Analytics for the team and each rep")).toBe("Growth and VIP");
    expect(PLAN_FEATURES.find((row) => row.label === "Your logo and colours in the dashboard")?.plans).toEqual({ starter: false, growth: false, vip: true });
  });

  it("shows Growth, VIP, Starter, with VIP in the middle", () => {
    expect(DISPLAY_PLANS.map((p) => p.id)).toEqual(["growth", "vip", "starter"]);
  });

  it("marks only VIP as most popular", () => {
    expect(PLANS.filter((p) => p.badge).map((p) => p.id)).toEqual(["vip"]);
  });

  it("has the free trial and the yearly prices", () => {
    expect(TRIAL_DAYS).toBe(7);
    expect(YEARLY_FREE_MONTHS).toBe(2);
    expect(YEARLY_LABEL).toBe("2 months free");
    expect(PLANS.map((p) => [p.id, p.yearlyPriceUsd])).toEqual([
      ["starter", 970],
      ["growth", 2_970],
      ["vip", 4_970],
    ]);
  });

  it("shows yearly prices per month with cents, saving two months", () => {
    expect(PLANS.map((p) => formatUsdCents(yearlyMonthlyUsd(p)))).toEqual(["$80.83", "$247.50", "$414.17"]);
    expect(PLANS.map(yearlySavingsUsd)).toEqual([194, 594, 994]);
    expect(formatUsdCents(297)).toBe("$297");
  });
});

describe("recommendPlan", () => {
  it("picks Growth when its included seats beat Starter plus extras", () => {
    expect(recommendPlan(50_000, 20)).toEqual({ planId: "growth", monthlyTotalUsd: 297, savingsUsd: 100 });
  });

  it("picks VIP once Growth's extra seats cost more than VIP", () => {
    expect(recommendPlan(50_000, 30)).toEqual({ planId: "growth", monthlyTotalUsd: 497, savingsUsd: 100 });
    expect(recommendPlan(50_000, 31)).toEqual({ planId: "vip", monthlyTotalUsd: 497, savingsUsd: 120 });
  });

  it("picks VIP when sales need it, at any size", () => {
    expect(recommendPlan(600_000, 10)).toEqual({ planId: "vip", monthlyTotalUsd: 497, savingsUsd: null });
    expect(recommendPlan(50_000_000, 500)).toEqual({ planId: "vip", monthlyTotalUsd: 497, savingsUsd: null });
  });

  it("returns Starter with no savings for zero members", () => {
    expect(recommendPlan(10_000, 0)).toEqual({ planId: "starter", monthlyTotalUsd: 97, savingsUsd: null });
  });

  it.each([
    [100_000, "starter"],
    [100_001, "growth"],
    [500_000, "growth"],
    [500_001, "vip"],
  ])("sales of %i fit %s", (sales, planId) => {
    expect(recommendPlan(sales, 0).planId).toBe(planId);
  });

  it("rounds fractional and clamps negative member counts", () => {
    expect(recommendPlan(10_000, 6.9)).toEqual({ planId: "starter", monthlyTotalUsd: 117, savingsUsd: null });
    expect(recommendPlan(10_000, -3)).toEqual({ planId: "starter", monthlyTotalUsd: 97, savingsUsd: null });
  });
});
