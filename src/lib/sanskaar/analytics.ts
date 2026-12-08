// PostHog funnel events. Every one is sent as "web_<name>", apart from the app's events in the same
// project; the part after "web_" matches the app's name where the app has that event (its src/lib/posthog.ts).
import posthog, { type CaptureOptions, type PostHog } from "posthog-js";
import { initMetaPixel } from "../metaPixel";
import { getSession, getSource, saveSource, type Session } from "./session";

let client: PostHog | null = null;

function registerCommonProperties(): void {
  const userId = getSession()?.userId;
  client?.register({
    app: "sanskaar",
    platform: "web",
    source: getSource(),
    ...(userId ? { user_id: userId } : {}),
  });
}

// Call on every funnel page before capturing. `source` is the experiment in the URL, if any.
export function initFunnelTracking(source?: string | null): void {
  saveSource(source ?? null);
  initMetaPixel(import.meta.env.VITE_META_PIXEL_ID);

  const key = import.meta.env.POSTHOG_API_KEY_SANSKAAR;
  if (!key) return;
  client ??= posthog.init(
    key,
    {
      api_host: import.meta.env.VITE_POSTHOG_HOST || "https://eu.i.posthog.com",
      // Its own identity storage, apart from any other app on this site.
      persistence_name: "sanskaar",
      // Only the events below: nothing that could record a typed phone number or OTP.
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      disable_session_recording: true,
      disable_surveys: true,
    },
    "sanskaar",
  );
  registerCommonProperties();
}

export function captureEvent(event: string, properties?: Record<string, unknown>, options?: CaptureOptions): void {
  client?.capture(`web_${event}`, properties, options);
}

export function identifyUser(session: Session): void {
  client?.identify(session.userId, { phone: session.phone, language_code: "hi" });
  registerCommonProperties();
}

export function resetIdentity(): void {
  client?.reset();
  registerCommonProperties();
}
