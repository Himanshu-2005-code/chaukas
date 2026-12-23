import { useEffect } from "react";
import { Logo } from "./Logo";

/** A short opening: scam messages fly in and get stamped. Tap to skip. */
export function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2600);
    return () => clearTimeout(id);
  }, [onDone]);
  return (
    <div className="intro" onClick={onDone} role="presentation">
      <div className="intro-msgs" aria-hidden="true">
        <div className="im im1">Your KYC expires today, click…</div>
        <div className="im im2">You are under digital arrest…</div>
        <div className="im im3">Enter UPI PIN to receive ₹5000…</div>
      </div>
      <div className="intro-logo">
        <Logo size={88} />
        <h1>Chaukas</h1>
        <p>चौकस रहें · Stay alert</p>
      </div>
    </div>
  );
}
