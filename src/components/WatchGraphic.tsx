export function WatchGraphic({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Ambient floor shadow */}
        <radialGradient id="watchShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.65" />
          <stop offset="65%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Top strap metallic-silicone gradient */}
        <linearGradient id="strapTop" x1="125" y1="30" x2="195" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3f3f46" />
          <stop offset="35%" stopColor="#a1a1aa" />
          <stop offset="70%" stopColor="#d4d4d8" />
          <stop offset="100%" stopColor="#71717a" />
        </linearGradient>

        {/* Bottom strap metallic-silicone gradient */}
        <linearGradient id="strapBottom" x1="125" y1="255" x2="195" y2="355" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#71717a" />
          <stop offset="35%" stopColor="#d4d4d8" />
          <stop offset="75%" stopColor="#a1a1aa" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>

        {/* Watch aluminum body */}
        <linearGradient id="watchBody" x1="92" y1="108" x2="228" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f4f4f5" />
          <stop offset="35%" stopColor="#d4d4d8" />
          <stop offset="75%" stopColor="#71717a" />
          <stop offset="100%" stopColor="#52525b" />
        </linearGradient>

        {/* Inner aluminum lip */}
        <linearGradient id="watchLip" x1="100" y1="116" x2="220" y2="262" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#a1a1aa" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>

        {/* Obsidian screen */}
        <radialGradient id="watchScreen" cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="45%" stopColor="#111114" />
          <stop offset="100%" stopColor="#050507" />
        </radialGradient>

        {/* Glass sheen */}
        <linearGradient id="glassSheen" x1="104" y1="120" x2="176" y2="205" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <filter id="watchGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000000" floodOpacity="0.58" />
        </filter>
      </defs>

      <ellipse cx="164" cy="348" rx="88" ry="20" fill="url(#watchShadow)" />

      <g filter="url(#watchGlow)" transform="rotate(-14 160 190)">
        {/* Top watch band */}
        <path
          d="M128 38 C128 30, 192 30, 192 38 L196 118 L124 118 Z"
          fill="url(#strapTop)"
        />

        {/* Bottom watch band */}
        <path
          d="M124 260 L196 260 L191 334 C191 344, 129 344, 129 334 Z"
          fill="url(#strapBottom)"
        />

        {/* Strap adjustment holes */}
        <circle cx="160" cy="288" r="3.6" fill="#27272a" />
        <circle cx="160" cy="304" r="3.6" fill="#27272a" />
        <circle cx="160" cy="320" r="3.6" fill="#27272a" />

        {/* Side digital crown */}
        <rect x="223" y="164" width="9" height="26" rx="4.5" fill="url(#watchLip)" />
        <rect x="223" y="202" width="5" height="22" rx="2.5" fill="#71717a" />

        {/* Outer metallic case */}
        <rect x="94" y="108" width="132" height="162" rx="38" fill="url(#watchBody)" />
        <rect
          x="95"
          y="109"
          width="130"
          height="160"
          rx="37"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Stepped bezel rim */}
        <rect x="103" y="117" width="114" height="144" rx="30" fill="url(#watchLip)" />

        {/* Dark glass display */}
        <rect x="107" y="121" width="106" height="136" rx="26" fill="url(#watchScreen)" />

        {/* Time & Date on watch face */}
        <text
          x="160"
          y="194"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="31"
          fontWeight="600"
          letterSpacing="-0.5"
          style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
        >
          9:41
        </text>
        <text
          x="160"
          y="216"
          textAnchor="middle"
          fill="#a1a1aa"
          fontSize="11.5"
          fontWeight="500"
          style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
        >
          Sat 28 Nov
        </text>

        {/* Top-left curved glass reflection */}
        <path
          d="M111 146 C111 129, 124 123, 140 123 L192 123 C174 156, 146 184, 111 206 Z"
          fill="url(#glassSheen)"
        />
      </g>
    </svg>
  );
}

