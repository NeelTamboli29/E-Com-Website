export function CarryBagGraphic({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="bagShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.65" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="bagFront" x1="58" y1="88" x2="188" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="35%" stopColor="#27272a" />
          <stop offset="78%" stopColor="#18181b" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>

        <linearGradient id="bagSide" x1="176" y1="88" x2="226" y2="242" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a1a1aa" />
          <stop offset="45%" stopColor="#52525b" />
          <stop offset="100%" stopColor="#27272a" />
        </linearGradient>

        <linearGradient id="bagHandle" x1="92" y1="36" x2="174" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#d4d4d8" />
          <stop offset="100%" stopColor="#71717a" />
        </linearGradient>

        <linearGradient id="bagSheen" x1="58" y1="92" x2="145" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <filter id="bagDrop" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000000" floodOpacity="0.58" />
        </filter>
      </defs>

      <ellipse cx="145" cy="264" rx="88" ry="18" fill="url(#bagShadow)" />

      <g filter="url(#bagDrop)" transform="rotate(-7 140 160)">
        {/* Back handle */}
        <path
          d="M114 94 C114 50, 168 48, 170 90"
          stroke="#71717a"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Side gusset panel */}
        <path
          d="M178 96 L216 88 L226 232 L188 248 Z"
          fill="url(#bagSide)"
          stroke="#d4d4d8"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />

        {/* Side fold crease */}
        <path
          d="M198 92 L205 190 L212 238"
          stroke="#18181b"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />

        {/* Front bag face */}
        <path
          d="M64 102 L178 96 L188 248 L60 242 Z"
          fill="url(#bagFront)"
          stroke="#e4e4e7"
          strokeOpacity="0.52"
          strokeWidth="1.4"
        />

        {/* Top opening rim highlight */}
        <path
          d="M64 102 L178 96 L216 88"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Specular gloss on front face */}
        <path
          d="M65 103 L145 99 L112 204 L62 214 Z"
          fill="url(#bagSheen)"
        />

        {/* Front handle */}
        <path
          d="M94 100 C94 52, 152 48, 154 96"
          stroke="url(#bagHandle)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Subtle NKT embossed wordmark */}
        <text
          x="122"
          y="182"
          textAnchor="middle"
          fill="#e4e4e7"
          fillOpacity="0.72"
          fontSize="24"
          fontWeight="600"
          letterSpacing="1.5"
          style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
        >
          NKT
        </text>
      </g>
    </svg>
  );
}

