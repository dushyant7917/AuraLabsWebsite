import { useRef, useState } from "react";
import { SignupError, type CreateUserInput, type SignupApi, type SignupErrorCode } from "../../lib/signup/api";
import OtpStep from "./OtpStep";
import PhoneStep from "./PhoneStep";
import type { SignupCopy, SignupEvent, SignupResult } from "./types";
import { useCountdown } from "./useCountdown";

type Props = {
  api: SignupApi;
  copy: SignupCopy;
  // What a first-time user of this app is created with.
  newUser: (phone: string) => Pick<CreateUserInput, "email" | "metadata">;
  onComplete: (result: SignupResult) => void;
  onEvent?: (event: SignupEvent) => void;
  // Sent to the backend as-is (no "+"); the UI shows "+{countryCode}".
  countryCode?: string;
  phoneLength?: number;
  otpLength?: number;
  resendSeconds?: number;
};

const errorCode = (e: unknown): SignupErrorCode => (e instanceof SignupError ? e.code : "unknown");

// Phone -> OTP -> find the user by phone, creating one if there is none.
export default function PhoneOtpFlow({
  api,
  copy,
  newUser,
  onComplete,
  onEvent,
  countryCode = "91",
  phoneLength = 10,
  otpLength = 4,
  resendSeconds = 30,
}: Props) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<SignupErrorCode | null>(null);
  const countdown = useCountdown();
  // An OTP can only be verified once, so a retry after a failed account step must not send it again.
  const verifiedPhone = useRef<string | null>(null);

  const error = errorKey ? copy.errors[errorKey] : null;

  async function sendOtp(nextPhone: string, resend: boolean) {
    setLoading(true);
    setErrorKey(null);
    verifiedPhone.current = null;
    try {
      await api.sendOtp(countryCode, nextPhone);
      onEvent?.({ type: "otp_sent", resend });
      setPhone(nextPhone);
      setStep("otp");
      countdown.start(resendSeconds);
    } catch (e) {
      onEvent?.({ type: "otp_send_failed", resend, reason: errorCode(e) });
      setErrorKey(errorCode(e));
    } finally {
      setLoading(false);
    }
  }

  async function verifyAndSignIn(otp: string) {
    setLoading(true);
    setErrorKey(null);
    try {
      if (verifiedPhone.current !== phone) {
        await api.verifyOtp(countryCode, phone, otp);
        verifiedPhone.current = phone;
      }
      const existing = await api.findUserByPhone(countryCode, phone);
      const user = existing ?? (await api.createUser({ ...newUser(phone), countryCode, phone }));
      onEvent?.({ type: "otp_verified", isNew: !existing });
      onComplete({ user, isNew: !existing, phone });
    } catch (e) {
      onEvent?.({ type: "otp_verification_failed", reason: errorCode(e) });
      setErrorKey(errorCode(e));
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-white/3 p-8">
      {step === "phone" ? (
        <PhoneStep
          countryCode={countryCode}
          phoneLength={phoneLength}
          initialPhone={phone}
          copy={copy}
          loading={loading}
          error={error}
          onSubmit={(p) => {
            onEvent?.({ type: "phone_entered" });
            sendOtp(p, false);
          }}
        />
      ) : (
        <OtpStep
          fullPhone={`+${countryCode} ${phone}`}
          otpLength={otpLength}
          resendSeconds={countdown.seconds}
          copy={copy}
          loading={loading}
          error={error}
          onVerify={verifyAndSignIn}
          onResend={() => sendOtp(phone, true)}
          onChangeNumber={() => {
            setErrorKey(null);
            setStep("phone");
          }}
        />
      )}
    </div>
  );
}
