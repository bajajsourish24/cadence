export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="22" fill="none" stroke="rgb(var(--border))" strokeWidth="9" />
      <path
        d="M47.56 16.44A22 22 0 1 0 47.56 47.56"
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight">Cadence</span>
    </span>
  );
}
