import { useEffect, useState } from "react";
import {
  PLAN_DISPLAY_PRICE_RUPEES,
  PLAN_PRICE_RUPEES,
  TRIAL_PRICE_RUPEES,
  type PlanFrequency,
} from "../../lib/sanskaar/payment";
import { getOfferStartedAt } from "../../lib/sanskaar/session";
import { primaryButton } from "../signup/styles";
import { PLEASE_WAIT } from "./copy";
import SwitchNumberButton from "./SwitchNumberButton";
import TrialMedia from "./TrialMedia";

export type OfferVariant = "trial" | "plans";

const OFFER_WINDOW_MS = 30 * 60 * 1000;
const PLANS: PlanFrequency[] = ["monthly", "yearly"];
const PLAN_LABELS: Record<PlanFrequency, string> = { monthly: "मासिक", yearly: "वार्षिक" };

// Restarts every 30 minutes, as in the app.
function Countdown({ label }: { label: string }) {
  const [startedAt] = useState(getOfferStartedAt);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = OFFER_WINDOW_MS - (Math.max(0, now - startedAt) % OFFER_WINDOW_MS);
  const seconds = Math.ceil(remaining / 1000);
  const time = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");

  return (
    <p className="mt-4 flex items-center justify-center gap-2 text-xs text-white/60">
      {label}
      <span className="text-xl font-bold text-red-400 tabular-nums">{time}</span>
    </p>
  );
}

type Props = {
  variant: OfferVariant;
  // Shown on the trial screen in place of the photo.
  video?: { url: string; poster: string };
  plan: PlanFrequency;
  onPlanChange: (plan: PlanFrequency) => void;
  paying: boolean;
  notice: string | null;
  onBuy: () => void;
  // Set only for a signed-in user.
  onSwitchNumber?: () => void;
};

export default function Paywall({ variant, video, plan, onPlanChange, paying, notice, onBuy, onSwitchNumber }: Props) {
  // With a video, the whole column takes its width, so the button lines up with it. The videos are
  // 4:5, so 41.6vh wide keeps them within 52% of the screen's height.
  const width = variant === "trial" && video ? "mx-auto w-full max-w-[41.6vh]" : "";

  return (
    <div className={`text-center ${width}`}>
      {variant === "trial" && <TrialMedia video={video} paused={paying} />}

      <h1 className="mt-6 font-display text-2xl font-bold">VIP पास</h1>

      {variant === "trial" ? (
        <>
          <p className="mt-3 flex items-end justify-center gap-3">
            <span className="text-gradient text-5xl font-bold">₹{TRIAL_PRICE_RUPEES}</span>
            <s className="mb-1 text-2xl font-semibold text-white/40">₹{PLAN_PRICE_RUPEES.yearly}</s>
          </p>
          <Countdown label="ऑफ़र समाप्त होने में" />
        </>
      ) : (
        <>
          <Countdown label="ऑफ़र समाप्त होने में" />
          <div className="mt-8 grid grid-cols-2 gap-4">
            {PLANS.map((option) => (
              <button
                key={option}
                type="button"
                disabled={paying}
                aria-pressed={option === plan}
                onClick={() => onPlanChange(option)}
                className={`rounded-3xl border-2 px-3 py-6 ${
                  option === plan ? "border-gold bg-white/8" : "border-white/10 bg-white/3"
                }`}
              >
                <span className="block text-sm font-semibold">{PLAN_LABELS[option]}</span>
                <span className="mt-3 block text-4xl font-bold">₹{PLAN_DISPLAY_PRICE_RUPEES[option]}</span>
                <span className="mt-1 block text-xs text-white/60">प्रति माह</span>
              </button>
            ))}
          </div>
        </>
      )}

      {notice && (
        <p role="alert" className="mt-5 text-sm text-red-400">
          {notice}
        </p>
      )}

      <button type="button" onClick={onBuy} disabled={paying} className={`${primaryButton} mt-6`}>
        {paying ? PLEASE_WAIT : "अभी खरीदें"}
      </button>

      {onSwitchNumber && <SwitchNumberButton onSwitched={onSwitchNumber} disabled={paying} />}
    </div>
  );
}
