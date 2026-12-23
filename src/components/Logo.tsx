/** Chaukas mark: a watchful eye on a shield. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 4 8 13v17c0 15 10 26 24 30 14-4 24-15 24-30V13L32 4z" fill="var(--violet, #3D3BBF)" />
      <path d="M14 32s7-10 18-10 18 10 18 10-7 10-18 10-18-10-18-10z" fill="#fff" />
      <circle cx="32" cy="32" r="6.5" fill="#14213D" />
      <circle cx="34.2" cy="29.8" r="2" fill="#fff" />
    </svg>
  );
}
