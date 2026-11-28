export function OrbGraphic({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="orbSphere" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="22%" stopColor="#d4d4d8" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#52525b" stopOpacity="0.45" />
          <stop offset="88%" stopColor="#18181b" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id="orbHighlight" cx="32%" cy="28%" r="32%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle
        cx="60"
        cy="60"
        r="48"
        fill="url(#orbSphere)"
        stroke="#ffffff"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <ellipse cx="44" cy="40" rx="18" ry="12" transform="rotate(-24 44 40)" fill="url(#orbHighlight)" />
    </svg>
  );
}

