import type { SignupErrorCode, SignupUser } from "../../lib/signup/api";

// Every user-facing string of the flow, so each app/language supplies its own.
export type SignupCopy = {
  phoneTitle: string;
  phoneSubtitle: string;
  phonePlaceholder: string;
  sendOtp: string;
  sendingOtp: string;
  otpTitle: string;
  otpSubtitle: (fullPhone: string) => string;
  otpPlaceholder: string;
  verify: string;
  verifying: string;
  changeNumber: string;
  resendOtp: string;
  resendIn: (seconds: number) => string;
  errors: Record<SignupErrorCode, string>;
};

export type SignupResult = { user: SignupUser; isNew: boolean; phone: string };

// Funnel steps, for the host app's analytics.
export type SignupEvent =
  | { type: "phone_entered" }
  | { type: "otp_sent"; resend: boolean }
  | { type: "otp_send_failed"; resend: boolean; reason: string }
  | { type: "otp_verified"; isNew: boolean }
  | { type: "otp_verification_failed"; reason: string };
