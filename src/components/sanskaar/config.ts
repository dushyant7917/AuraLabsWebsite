// Single place to update Sanskaar contact details.
// SANSKAAR_PHONE_DISPLAY is shown on the Contact page; SANSKAAR_WHATSAPP_NUMBER
// is used for the wa.me link (country code + number, digits only, no "+").
export const SANSKAAR_PHONE_DISPLAY = "+91 7090058560";
export const SANSKAAR_PHONE_TEL = "+917090058560";
export const SANSKAAR_WHATSAPP_NUMBER = "917090058560";

export const SANSKAAR_SUPPORT_EMAIL = "contact@byauralabs.com";
export const COMPANY_NAME = "Aura Labs";

// app_name sent on every backend call. The same one the Android app uses, so a web payment unlocks it.
export const SANSKAAR_APP_NAME = "Sanskaar";
export const SANSKAAR_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.byauralabs.sanskaar";
// Trial screen videos, by the experiment link the visitor last came through. Other visitors see a photo.
// A poster is the video's first frame, shown while it downloads.
export const SANSKAAR_TRIAL_VIDEOS: Record<string, { url: string; poster: string }> = {
  "face-scan": {
    url: "https://sanskaar-prod.byauralabs.tech/payment-nudge/face_scan_shiv.mp4",
    poster: "/images/sanskaar-face-scan-poster.jpg",
  },
  "palm-scan": {
    url: "https://sanskaar-prod.byauralabs.tech/payment-nudge/palm_scan_shiv.mp4",
    poster: "/images/sanskaar-palm-scan-poster.jpg",
  },
};
export const SANSKAAR_AUTH_PATH = "/sanskaar/auth";
export const SANSKAAR_APP_LINK_PATH = "/sanskaar/app-link";
// Each one is a landing link, /sanskaar/<experiment>.
export const SANSKAAR_EXPERIMENTS = ["face-scan", "palm-scan", "ringtones", "wallpapers"] as const;
export const LAST_UPDATED = "October 3, 2026";

export const SANSKAAR_PAGES = [
  { to: "/sanskaar/terms-and-conditions", label: "Terms & Conditions" },
  { to: "/sanskaar/privacy-policy", label: "Privacy Policy" },
  { to: "/sanskaar/refunds-and-cancellation", label: "Refunds & Cancellation" },
  { to: "/sanskaar/shipping-policy", label: "Shipping Policy" },
  { to: "/sanskaar/data-deletion", label: "Data Deletion" },
  { to: "/sanskaar/contact", label: "Contact" },
] as const;
