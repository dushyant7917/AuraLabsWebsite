import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { SANSKAAR_AUTH_PATH, SANSKAAR_PLAY_STORE_URL } from "../../components/sanskaar/config";
import FunnelShell, { Loading, RetryMessage } from "../../components/sanskaar/FunnelShell";
import SwitchNumberButton from "../../components/sanskaar/SwitchNumberButton";
import { primaryButton } from "../../components/signup/styles";
import { captureEvent, initFunnelTracking } from "../../lib/sanskaar/analytics";
import { loadStatus } from "../../lib/sanskaar/purchase";
import { getSession, sourceFromQuery } from "../../lib/sanskaar/session";

// Where subscribers end up: the Play Store link.
export default function AppLink() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const [session] = useState(getSession);
  const [view, setView] = useState<"loading" | "ready" | "error">("loading");
  const shown = useRef(false);

  const check = useCallback(
    (userId: string) =>
      loadStatus(userId).then(
        (status) => {
          if (status.active_subscription) setView("ready");
          else navigate(`${SANSKAAR_AUTH_PATH}${search}`, { replace: true });
        },
        () => setView("error"),
      ),
    [navigate, search],
  );

  useEffect(() => {
    initFunnelTracking(sourceFromQuery(search));
  }, [search]);

  useEffect(() => {
    if (session) void check(session.userId);
  }, [check, session]);

  useEffect(() => {
    if (view !== "ready" || !session || shown.current) return;
    shown.current = true;
    captureEvent("app_link_shown");
  }, [view, session]);

  const toAuth = `${SANSKAAR_AUTH_PATH}${search}`;
  if (!session) return <Navigate to={toAuth} replace />;
  const leave = () => navigate(toAuth, { replace: true });

  return (
    <FunnelShell>
      {view === "loading" && <Loading />}
      {view === "error" && (
        <RetryMessage
          onRetry={() => {
            setView("loading");
            void check(session.userId);
          }}
        >
          <SwitchNumberButton onSwitched={leave} />
        </RetryMessage>
      )}
      {view === "ready" && (
        <div className="text-center">
          <img src="/logos/sanskaar-logo.webp" alt="" className="mx-auto h-24 w-24 rounded-3xl object-cover" />
          <h1 className="text-gradient mt-6 font-display text-3xl font-semibold">धन्यवाद! 🙏</h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            संस्कार ऐप डाउनलोड करें और इसी नंबर से लॉगिन करें:
          </p>
          <p className="mt-2 text-xl font-semibold">+91 {session.phone}</p>
          <a
            href={SANSKAAR_PLAY_STORE_URL}
            onClick={() => captureEvent("play_store_clicked", {}, { send_instantly: true, transport: "sendBeacon" })}
            className={`${primaryButton} mt-8 inline-block`}
          >
            Play Store से ऐप डाउनलोड करें
          </a>
          <SwitchNumberButton onSwitched={leave} />
        </div>
      )}
    </FunnelShell>
  );
}
