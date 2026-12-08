// The Buy Now flow, mirroring useRazorpayPayment in the Sanskaar app.
import { sleep } from "../sleep";
import { captureEvent } from "./analytics";
import { createAutopay, getUserStatus, isAutopayActive, type UserStatus } from "./api";
import { flushMetaEvents, flushMetaEventsAfterPayment } from "./metaEvents";
import { VERIFY_POLL_ATTEMPTS, VERIFY_POLL_INTERVAL_MS, type PaymentConfig } from "./payment";
import { CheckoutError, loadRazorpay, openCheckout } from "./razorpay";
import { clearPendingPayment, getPendingPayment, savePendingPayment, type Session } from "./session";

type PurchaseOutcome = "active" | "trial_used" | "cancelled" | "failed" | "unconfirmed";

// How long an approved but unconfirmed payment stops a new order from being created.
const APPROVED_HOLD_MS = 10 * 60 * 1000;

// Records a confirmed payment once, however it was confirmed.
function completePayment(userId: string, recovered: boolean): void {
  const pending = getPendingPayment(userId);
  if (!pending) return;
  clearPendingPayment();
  captureEvent("payment_completed", { plan: pending.plan, recovered });
  void flushMetaEventsAfterPayment(userId);
}

async function waitUntilActive(mandateId: string, attempts: number): Promise<boolean> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await sleep(VERIFY_POLL_INTERVAL_MS);
    if (await isAutopayActive(mandateId).catch(() => false)) return true;
  }
  return false;
}

// Whether the payment just attempted went through. The backend's webhook can activate it even when
// verify says "not yet", so the user's status is asked too.
async function confirmPayment(userId: string, mandateId: string, attempts: number, recovered: boolean): Promise<boolean> {
  if (await waitUntilActive(mandateId, attempts)) {
    completePayment(userId, recovered);
    return true;
  }
  const active = await getUserStatus(userId).then(
    (status) => status.active_subscription,
    () => false,
  );
  if (active) completePayment(userId, true);
  return active;
}

/** The user's status, after settling any unconfirmed payment. Throws if it can't be fetched. */
export async function loadStatus(userId: string): Promise<UserStatus> {
  // E.g. the page reloaded while the user was in the UPI app.
  const pending = getPendingPayment(userId);
  if (pending && (await waitUntilActive(pending.mandateId, 1))) completePayment(userId, true);

  const status = await getUserStatus(userId);
  // Only an approved checkout is credited from the status alone: they may have paid elsewhere.
  if (status.active_subscription && pending?.approvedAt) completePayment(userId, true);
  void flushMetaEvents(userId, status.pending_meta_event);
  return status;
}

export async function purchase(session: Session, config: PaymentConfig, auto: boolean): Promise<PurchaseOutcome> {
  const { userId, phone } = session;
  const { plan } = config;
  let mandateId: string | undefined;
  try {
    // Don't create a second order for someone who has already paid.
    const status = await loadStatus(userId);
    if (status.active_subscription) return "active";
    if (plan === "trial" && status.used_free_trial) return "trial_used";

    // Nor for someone whose approved payment the bank has not confirmed yet.
    const earlier = getPendingPayment(userId);
    if (earlier?.approvedAt && Date.now() - earlier.approvedAt < APPROVED_HOLD_MS) {
      const confirmed = await confirmPayment(userId, earlier.mandateId, VERIFY_POLL_ATTEMPTS, true);
      return confirmed ? "active" : "unconfirmed";
    }

    captureEvent("payment_started", { plan, auto });
    // Loaded before the order is created, so a failed load leaves no orphaned order.
    const Razorpay = await loadRazorpay();
    const order = await createAutopay(userId, config);
    mandateId = order.autopay_mandate_id;
    savePendingPayment({ userId, mandateId, plan });
    await openCheckout(Razorpay, { order, config, phone });
    savePendingPayment({ userId, mandateId, plan, approvedAt: Date.now() });
  } catch (error) {
    if (error instanceof CheckoutError) {
      // The user may have approved in the UPI app and closed checkout before it heard back.
      if (mandateId && (await confirmPayment(userId, mandateId, 1, true))) return "active";
      captureEvent(`payment_${error.kind}`, { plan, code: error.code });
      return error.kind;
    }
    captureEvent("payment_failed", {
      plan,
      step: "create",
      message: error instanceof Error ? error.message : String(error),
    });
    return "failed";
  }

  if (await confirmPayment(userId, mandateId, VERIFY_POLL_ATTEMPTS, false)) return "active";
  captureEvent("payment_failed", { plan, step: "verify" });
  return "unconfirmed";
}
