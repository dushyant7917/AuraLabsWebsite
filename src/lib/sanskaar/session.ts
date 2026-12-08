// Everything the Sanskaar funnel keeps in the browser. All keys are prefixed "sanskaar:".
import { SANSKAAR_EXPERIMENTS } from "../../components/sanskaar/config";
import { createAppStorage } from "../appStorage";
import type { PaymentPlan } from "./payment";

const storage = createAppStorage("sanskaar");

export type Session = { userId: string; phone: string };
type PendingPayment = {
  userId: string;
  mandateId: string;
  plan: PaymentPlan;
  // Set once checkout reported success, so the money has probably left the account.
  approvedAt?: number;
};

export const getSession = (): Session | null => storage.get<Session>("session");
export const saveSession = (session: Session) => storage.set("session", session);

export function clearSession(): void {
  storage.remove("session");
  storage.remove("pending-payment");
}

// A checkout that was opened and not yet confirmed.
export function getPendingPayment(userId: string): PendingPayment | null {
  const pending = storage.get<PendingPayment>("pending-payment");
  return pending?.userId === userId ? pending : null;
}

export const savePendingPayment = (pending: PendingPayment) => storage.set("pending-payment", pending);
export const clearPendingPayment = () => storage.remove("pending-payment");

// The offer countdown runs from the first visit, since there is no account yet then.
export function getOfferStartedAt(): number {
  const stored = storage.get<number>("offer-started-at");
  if (stored) return stored;
  const now = Date.now();
  storage.set("offer-started-at", now);
  return now;
}

// The last experiment link the visitor came through.
export const getSource = (): string => storage.get<string>("source") ?? "direct";

// The experiment named in a funnel URL, if any.
export const sourceFromQuery = (search: string): string | null => new URLSearchParams(search).get("src");

export function saveSource(source: string | null): void {
  if (source && (SANSKAAR_EXPERIMENTS as readonly string[]).includes(source)) storage.set("source", source);
}
