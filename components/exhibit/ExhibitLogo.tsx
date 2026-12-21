// Proposed IdeaToPlan identity, prototype only: a thin ascending staircase in
// ice blue ending at a champagne point, with a modern wordmark. The original
// logo (components/AnimatedLogo.tsx) and its assets are unchanged.

export function StairMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 44" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="stairStroke" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2BD9F0" />
          <stop offset="1" stopColor="#7FE3FF" />
        </linearGradient>
      </defs>
      <path
        d="M3 40 H17 V29 H33 V18 H46"
        fill="none"
        stroke="url(#stairStroke)"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="53" cy="11" r="5.4" fill="#E8D3A3" />
    </svg>
  );
}

export default function ExhibitLogo({ className, markClass, wordClass }: { className?: string; markClass?: string; wordClass?: string }) {
  return (
    <span className={className} aria-label="IdeaToPlan" role="img">
      <StairMark className={markClass} />
      <span className={wordClass} aria-hidden="true">
        IdeaToPlan
      </span>
    </span>
  );
}
