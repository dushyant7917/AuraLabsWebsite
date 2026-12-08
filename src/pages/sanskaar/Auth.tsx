import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  SANSKAAR_APP_LINK_PATH,
  SANSKAAR_APP_NAME,
  SANSKAAR_TRIAL_VIDEOS,
} from "../../components/sanskaar/config";
import FunnelShell, { Loading, RetryMessage } from "../../components/sanskaar/FunnelShell";
import Paywall, { type OfferVariant } from "../../components/sanskaar/Paywall";
import SwitchNumberButton from "../../components/sanskaar/SwitchNumberButton";
import PhoneOtpFlow from "../../components/signup/PhoneOtpFlow";
import type { SignupEvent, SignupResult } from "../../components/signup/types";
import { trackCompleteRegistration } from "../../lib/metaPixel";
import { captureEvent, identifyUser, initFunnelTracking } from "../../lib/sanskaar/analytics";
import type { UserStatus } from "../../lib/sanskaar/api";
import {
  PLAN_PAYMENTS,
  placeholderEmail,
  TRIAL_PAYMENT,
  type PaymentConfig,
  type PlanFrequency,
} from "../../lib/sanskaar/payment";
import { loadStatus, purchase } from "../../lib/sanskaar/purchase";
import { getSession, getSource, saveSession, sourceFromQuery, type Session } from "../../lib/sanskaar/session";
import { createSignupApi } from "../../lib/signup/api";
import { sanskaarLoginCopy } from "./loginCopy";

type View = "loading" | "offer" | "login" | "error";

const NOTICES = {
  cancelled: "आपने भुगतान रद्द कर दिया। तैयार होने पर अभी खरीदें दबाएँ।",
  failed: "आपका भुगतान पूरा नहीं हो सका। कृपया पुनः प्रयास करें।",
  unconfirmed:
    "हम अभी आपके भुगतान की पुष्टि नहीं कर पाए। यदि पैसे कटे हैं तो जल्द अपडेट हो जाएगा — अन्यथा कृपया पुनः प्रयास करें।",
};

// The app reads these fields when this user later logs in there.
function newUser(phone: string) {
  return {
    email: placeholderEmail(phone),
    metadata: {
      deity: "",
      language_code: "hi",
      status_data: { picture_key: null, name: null, phone: null, email: null, other_information: null },
    },
  };
}

function trackSignupEvent(event: SignupEvent) {
  switch (event.type) {
    case "otp_sent":
      return captureEvent(event.type, { resend: event.resend });
    case "otp_send_failed":
      return captureEvent(event.type, { resend: event.resend, reason: event.reason });
    case "otp_verified":
      return captureEvent(event.type, { is_new_user: event.isNew, otp_entry: "manual" });
    case "otp_verification_failed":
      return captureEvent(event.type, { reason: event.reason });
    default:
      return captureEvent(event.type);
  }
}

// Offer -> phone and OTP (skipped when signed in) -> Razorpay checkout.
export default function Auth() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const [session, setSession] = useState<Session | null>(getSession);
  const [view, setView] = useState<View>(() => (getSession() ? "loading" : "offer"));
  const [variant, setVariant] = useState<OfferVariant>("trial");
  const [plan, setPlan] = useState<PlanFrequency>("yearly");
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const payingRef = useRef(false);
  const shownOffers = useRef(new Set<OfferVariant>());

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  const api = useMemo(
    () => (apiBaseUrl ? createSignupApi({ baseUrl: apiBaseUrl, appName: SANSKAAR_APP_NAME }) : null),
    [apiBaseUrl],
  );

  const goToAppLink = useCallback(
    () => navigate(`${SANSKAAR_APP_LINK_PATH}${search}`, { replace: true }),
    [navigate, search],
  );

  // Shows what this status calls for. Returns the offer on screen, or null for a subscriber.
  const applyStatus = useCallback(
    (status: UserStatus): OfferVariant | null => {
      if (status.active_subscription) {
        goToAppLink();
        return null;
      }
      const next = status.used_free_trial ? "plans" : "trial";
      setVariant(next);
      setView("offer");
      return next;
    },
    [goToAppLink],
  );

  const refresh = useCallback(
    (userId: string) => loadStatus(userId).then(applyStatus, () => setView("error")),
    [applyStatus],
  );

  // Declared first, so tracking is ready before any other effect captures an event.
  useEffect(() => {
    initFunnelTracking(sourceFromQuery(search));
  }, [search]);

  // A returning, signed-in visitor. Checkout never opens by itself here.
  useEffect(() => {
    const saved = getSession();
    if (saved) loadStatus(saved.userId).then(applyStatus, () => setView("error"));
  }, [applyStatus]);

  useEffect(() => {
    if (view !== "offer" || shownOffers.current.has(variant)) return;
    shownOffers.current.add(variant);
    captureEvent("paywall_shown", { variant });
  }, [view, variant]);

  async function pay(current: Session, config: PaymentConfig, auto: boolean) {
    if (payingRef.current) return;
    payingRef.current = true;
    setPaying(true);
    setNotice(null);
    const outcome = await purchase(current, config, auto);
    payingRef.current = false;
    setPaying(false);
    if (outcome === "active") goToAppLink();
    else if (outcome === "trial_used") setVariant("plans");
    else setNotice(NOTICES[outcome]);
  }

  function handleBuy() {
    captureEvent("buy_now_clicked", { variant, signed_in: Boolean(session) });
    if (!session) return setView("login");
    void pay(session, variant === "trial" ? TRIAL_PAYMENT : PLAN_PAYMENTS[plan], false);
  }

  async function handleSignedIn({ user, isNew, phone }: SignupResult) {
    const next = { userId: user.id, phone };
    saveSession(next);
    setSession(next);
    identifyUser(next);
    captureEvent(isNew ? "signup_completed" : "login_completed");
    if (isNew) trackCompleteRegistration();

    setView("loading");
    try {
      // Only the ₹2 trial they just saw opens by itself; a different price needs another tap.
      if (applyStatus(await loadStatus(next.userId)) === "trial") void pay(next, TRIAL_PAYMENT, true);
    } catch {
      setView("error");
    }
  }

  // The button has already signed out; this resets the screen.
  function showSignedOut() {
    setSession(null);
    setVariant("trial");
    setNotice(null);
    setView("offer");
  }

  if (!api) {
    return (
      <FunnelShell>
        <p className="text-center text-sm text-red-400">यह सेवा अभी उपलब्ध नहीं है। कृपया बाद में प्रयास करें।</p>
      </FunnelShell>
    );
  }

  return (
    <FunnelShell>
      {view === "loading" && <Loading />}
      {view === "error" && session && <RetryMessage
          onRetry={() => {
            setView("loading");
            void refresh(session.userId);
          }}
        >
          <SwitchNumberButton onSwitched={showSignedOut} />
        </RetryMessage>}
      {view === "login" && (
        <PhoneOtpFlow
          api={api}
          copy={sanskaarLoginCopy}
          newUser={newUser}
          onEvent={trackSignupEvent}
          onComplete={(result) => void handleSignedIn(result)}
        />
      )}
      {view === "offer" && (
        <Paywall
          variant={variant}
          // The link in the address, else the one this visitor last came through.
          video={SANSKAAR_TRIAL_VIDEOS[sourceFromQuery(search) ?? getSource()]}
          plan={plan}
          onPlanChange={setPlan}
          paying={paying}
          notice={notice}
          onBuy={handleBuy}
          onSwitchNumber={session ? showSignedOut : undefined}
        />
      )}
    </FunnelShell>
  );
}
