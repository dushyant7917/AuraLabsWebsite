import { Component, Suspense, type ReactNode } from "react";
import FunnelShell, { Loading, RetryMessage } from "./FunnelShell";

// A funnel screen is downloaded when first visited. If that fails (weak network, or a new deploy
// replaced the file), offer a reload instead of leaving a blank page.
export default class FunnelPage extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <FunnelShell>
          <RetryMessage onRetry={() => window.location.reload()} />
        </FunnelShell>
      );
    }
    const loading = (
      <FunnelShell>
        <Loading />
      </FunnelShell>
    );
    return <Suspense fallback={loading}>{this.props.children}</Suspense>;
  }
}
