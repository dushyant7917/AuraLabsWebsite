import { resetIdentity } from "../../lib/sanskaar/analytics";
import { clearSession } from "../../lib/sanskaar/session";
import { linkButton } from "../signup/styles";

// Signs this browser out of Sanskaar, then lets the screen decide where to go.
export default function SwitchNumberButton({ onSwitched, disabled }: { onSwitched: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        clearSession();
        resetIdentity();
        onSwitched();
      }}
      className={`${linkButton} mt-5`}
    >
      दूसरा नंबर इस्तेमाल करें
    </button>
  );
}
