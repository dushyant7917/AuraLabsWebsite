// Razorpay Standard Checkout (checkout.js) for the order the backend created.
import type { AutopayOrder } from "./api";
import { placeholderEmail, type PaymentConfig } from "./payment";

type RazorpayFailure = { error?: { code?: string; reason?: string } };
type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", handler: (response: RazorpayFailure) => void) => void;
};
type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

export class CheckoutError extends Error {
  kind: "cancelled" | "failed";
  code?: string;

  constructor(kind: "cancelled" | "failed", code?: string) {
    super(kind);
    this.name = "CheckoutError";
    this.kind = kind;
    this.code = code;
  }
}

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
const SCRIPT_TIMEOUT_MS = 20_000;

export function loadRazorpay(): Promise<RazorpayConstructor> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error("Could not load Razorpay"));
    };
    // A stalled download fires neither load nor error.
    const timer = setTimeout(fail, SCRIPT_TIMEOUT_MS);
    script.onload = () => {
      if (!window.Razorpay) return fail();
      clearTimeout(timer);
      resolve(window.Razorpay);
    };
    script.onerror = fail;
    document.body.appendChild(script);
  });
}

// Resolves when checkout reports success (still to be verified with the backend).
export function openCheckout(
  Razorpay: RazorpayConstructor,
  { order, config, phone }: { order: AutopayOrder; config: PaymentConfig; phone: string },
): Promise<void> {
  const checkout = order.client_payload;
  return new Promise((resolve, reject) => {
    // A failed attempt leaves checkout open for a retry; it only counts once the user closes it.
    let failureCode: string | undefined;
    let failed = false;

    const instance = new Razorpay({
      key: checkout.key_id,
      order_id: checkout.order_id,
      ...(config.kind === "mandate" ? { customer_id: checkout.customer_id, recurring: "1" } : {}),
      amount: String(checkout.amount),
      currency: checkout.currency,
      name: "संस्कार",
      description: config.description,
      prefill: { contact: `+91${phone}`, email: placeholderEmail(phone) },
      theme: { color: "#FF9933" },
      // UPI only, as in the app: a mandate can't be registered with the other methods.
      method: { upi: true, card: false, netbanking: false, wallet: false },
      config: { display: { hide: [{ method: "card" }, { method: "netbanking" }, { method: "wallet" }] } },
      retry: { enabled: true, max_count: 4 },
      handler: () => resolve(),
      modal: {
        ondismiss: () => reject(new CheckoutError(failed ? "failed" : "cancelled", failureCode)),
      },
    });
    instance.on("payment.failed", (response) => {
      failed = true;
      failureCode = response.error?.reason ?? response.error?.code;
    });
    instance.open();
  });
}
