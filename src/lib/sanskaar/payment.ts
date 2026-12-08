// Mirrors src/constants/payment.ts of the Sanskaar app. Keep the two in step.

export type PlanFrequency = "monthly" | "yearly";
export type PaymentPlan = "trial" | PlanFrequency;

// Amounts are paise. "mandate" is a UPI AutoPay authorization; "one-time" is never charged again.
export type PaymentConfig = { plan: PaymentPlan; description: string } & (
  | { kind: "mandate"; authorizationAmount: number; maxAmount: number; startAt: (now: Date) => Date }
  | { kind: "one-time"; amount: number }
);

export const TRIAL_PRICE_RUPEES = 2;
export const PLAN_PRICE_RUPEES: Record<PlanFrequency, number> = { monthly: 249, yearly: 899 };
// What the plan cards show, per month. Yearly is still charged once.
export const PLAN_DISPLAY_PRICE_RUPEES: Record<PlanFrequency, number> = {
  monthly: PLAN_PRICE_RUPEES.monthly,
  yearly: Math.round(PLAN_PRICE_RUPEES.yearly / 12),
};

const toPaise = (rupees: number) => rupees * 100;

// The backend rejects a start less than 50h away; the extra hour covers a slow device clock.
const TRIAL_START_DELAY_MS = 51 * 60 * 60 * 1000;

function addUtcMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

export const TRIAL_PAYMENT: PaymentConfig = {
  plan: "trial",
  description: "VIP पास ट्रायल",
  kind: "mandate",
  authorizationAmount: toPaise(TRIAL_PRICE_RUPEES),
  maxAmount: toPaise(PLAN_PRICE_RUPEES.yearly),
  startAt: (now) => new Date(now.getTime() + TRIAL_START_DELAY_MS),
};

export const PLAN_PAYMENTS: Record<PlanFrequency, PaymentConfig> = {
  monthly: {
    plan: "monthly",
    description: "VIP पास मासिक",
    kind: "mandate",
    authorizationAmount: toPaise(PLAN_PRICE_RUPEES.monthly),
    maxAmount: toPaise(PLAN_PRICE_RUPEES.monthly),
    startAt: (now) => addUtcMonths(now, 1),
  },
  yearly: {
    plan: "yearly",
    description: "VIP पास वार्षिक",
    kind: "one-time",
    amount: toPaise(PLAN_PRICE_RUPEES.yearly),
  },
};

// UPI can still be pending right after checkout, so verify is retried before giving up.
export const VERIFY_POLL_ATTEMPTS = 4;
export const VERIFY_POLL_INTERVAL_MS = 2500;

export const placeholderEmail = (phone: string) => `${phone}@byauralabs.com`;
