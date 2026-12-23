/** Half-circle risk gauge, 0 to 100. */
export function Meter({ value }: { value: number }) {
  const r = 34;
  const len = Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="meter" role="img" aria-label={`Risk ${v} out of 100`}>
      <svg viewBox="0 0 80 46" width="96" height="56">
        <path d="M6 40 A34 34 0 0 1 74 40" className="track" />
        <path d="M6 40 A34 34 0 0 1 74 40" className="fill" strokeDasharray={`${(v / 100) * len} ${len}`} />
      </svg>
      <span className="meter-num" data-testid="risk">
        {v}
      </span>
      <span className="meter-cap">risk</span>
    </div>
  );
}
