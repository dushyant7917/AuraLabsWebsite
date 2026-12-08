import { SANSKAAR_APP_NAME } from "../../components/sanskaar/config";
import { requestJson } from "../http";
import type { PaymentConfig } from "./payment";

export type PendingMetaEvent = {
  id: string;
  name: string;
  // `value` is in rupees.
  metadata: { value: number; currency: string };
};

export type UserStatus = {
  active_subscription: boolean;
  used_free_trial: boolean;
  pending_meta_event: PendingMetaEvent | null;
};

export type AutopayOrder = {
  autopay_mandate_id: string;
  client_payload: {
    key_id: string;
    order_id: string;
    customer_id?: string;
    amount: number;
    currency: string;
  };
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  if (!baseUrl) throw new Error("Missing VITE_API_BASE_URL");

  const { status, ok, body } = await requestJson<{ data?: T; error?: string }>(
    `${baseUrl.replace(/\/+$/, "")}${path}`,
    init,
  );
  if (!ok) throw new Error(body?.error ?? `Request failed with status ${status}`);
  return body?.data as T;
}

export async function getUserStatus(userId: string): Promise<UserStatus> {
  const query = new URLSearchParams({ user_id: userId, app_name: SANSKAAR_APP_NAME });
  const status = await request<UserStatus | undefined>(`/sanskaar/user-status?${query}`);
  // Never read an unexpected answer as "not subscribed": that would offer a second payment.
  if (!status) throw new Error("Empty user status");
  return status;
}

export function createAutopay(userId: string, config: PaymentConfig): Promise<AutopayOrder> {
  const base = { user_id: userId, app_name: SANSKAAR_APP_NAME, gateway: "razorpay" };
  const payload =
    config.kind === "mandate"
      ? {
          ...base,
          payment_type: "recurring",
          billing_frequency: "monthly",
          authorization_amount: config.authorizationAmount,
          max_debit_amount: config.maxAmount,
          // RFC 3339 without milliseconds.
          start_at: config.startAt(new Date()).toISOString().replace(/\.\d{3}Z$/, "Z"),
        }
      : { ...base, payment_type: "one_time", billing_frequency: "yearly", amount: config.amount };
  return request<AutopayOrder>("/autopay", { method: "POST", body: JSON.stringify(payload) });
}

// Safe to repeat. Only "active" means paid; pending and failed both read "awaiting_authorization".
export async function isAutopayActive(mandateId: string): Promise<boolean> {
  const view = await request<{ status: string }>(`/autopay/${mandateId}/verify`, { method: "POST" });
  return view.status === "active";
}

export async function markMetaEventTriggered(eventId: string): Promise<void> {
  await request(`/meta-events/${eventId}`, { method: "PUT", body: JSON.stringify({ triggered: true }) });
}
