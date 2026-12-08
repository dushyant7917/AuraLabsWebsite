import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { SANSKAAR_APP_LINK_PATH, SANSKAAR_AUTH_PATH } from "../../components/sanskaar/config";
import FunnelShell, { Loading, RetryMessage } from "../../components/sanskaar/FunnelShell";
import SwitchNumberButton from "../../components/sanskaar/SwitchNumberButton";
import { captureEvent, initFunnelTracking } from "../../lib/sanskaar/analytics";
import { loadStatus } from "../../lib/sanskaar/purchase";
import { getSession } from "../../lib/sanskaar/session";

// An experiment link: records where the visitor came from, then sends them on.
export default function Experiment({ experiment }: { experiment: string }) {
  const navigate = useNavigate();
  const { search } = useLocation();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  const go = useCallback(
    (path: string) => {
      // Keeps fbclid, utm_* and the like.
      const query = new URLSearchParams(search);
      query.set("src", experiment);
      navigate(`${path}?${query}`, { replace: true });
    },
    [experiment, navigate, search],
  );

  const forward = useCallback(async () => {
    const session = getSession();
    if (!session) return go(SANSKAAR_AUTH_PATH);
    try {
      const status = await loadStatus(session.userId);
      go(status.active_subscription ? SANSKAAR_APP_LINK_PATH : SANSKAAR_AUTH_PATH);
    } catch {
      setFailed(true);
    }
  }, [go]);

  useEffect(() => {
    // Once only, also under StrictMode's double effects.
    if (started.current) return;
    started.current = true;
    initFunnelTracking(experiment);
    captureEvent("landing_viewed");
    void forward();
  }, [experiment, forward]);

  return (
    <FunnelShell>
      {failed ? (
        <RetryMessage
          onRetry={() => {
            setFailed(false);
            void forward();
          }}
        >
          <SwitchNumberButton onSwitched={() => go(SANSKAAR_AUTH_PATH)} />
        </RetryMessage>
      ) : (
        <Loading />
      )}
    </FunnelShell>
  );
}
