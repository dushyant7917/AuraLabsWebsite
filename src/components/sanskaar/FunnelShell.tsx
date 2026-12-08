import { useEffect, type ReactNode } from "react";
import AuraBackdrop from "../AuraBackdrop";
import { primaryButton } from "../signup/styles";
import { NETWORK_ERROR, PLEASE_WAIT } from "./copy";

// The bare screen of the payment funnel: no navigation away from it.
export default function FunnelShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.title = "संस्कार";
  }, []);

  return (
    <div className="relative min-h-screen">
      <AuraBackdrop />
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-6">{children}</main>
    </div>
  );
}

export function Loading() {
  return <p className="text-center text-sm text-white/60">{PLEASE_WAIT}</p>;
}

// `children` is for another way out, shown under the retry button. This file is part of the main
// bundle, so it must not import the funnel's analytics itself.
export function RetryMessage({ onRetry, children }: { onRetry: () => void; children?: ReactNode }) {
  return (
    <div className="text-center">
      <p className="text-sm text-white/60">{NETWORK_ERROR}</p>
      <button type="button" onClick={onRetry} className={`${primaryButton} mt-6`}>
        दोबारा प्रयास करें
      </button>
      {children}
    </div>
  );
}
