import { NETWORK_ERROR } from "../../components/sanskaar/copy";
import type { SignupCopy } from "../../components/signup/types";

export const sanskaarLoginCopy: SignupCopy = {
  phoneTitle: "अपना मोबाइल नंबर दर्ज करें",
  phoneSubtitle: "हम आपको एक OTP भेजेंगे",
  phonePlaceholder: "10 अंकों का मोबाइल नंबर",
  sendOtp: "OTP भेजें",
  sendingOtp: "OTP भेजा जा रहा है...",
  otpTitle: "OTP दर्ज करें",
  otpSubtitle: (fullPhone) => `OTP ${fullPhone} पर भेजा गया है`,
  otpPlaceholder: "----",
  verify: "OTP जाँचें",
  verifying: "जाँच हो रही है...",
  changeNumber: "नंबर बदलें",
  resendOtp: "OTP दोबारा भेजें",
  resendIn: (seconds) => `${seconds} सेकंड में दोबारा भेजें`,
  errors: {
    otp_invalid: "गलत OTP। कृपया दोबारा जाँचें।",
    otp_expired: "OTP की समय सीमा समाप्त हो गई है। कृपया नया OTP मँगवाएँ।",
    otp_not_found: "OTP नहीं मिला। कृपया नया OTP मँगवाएँ।",
    network: NETWORK_ERROR,
    unknown: "कुछ गलत हो गया। कृपया दोबारा प्रयास करें।",
  },
};
