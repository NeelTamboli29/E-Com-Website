export function HeadphonesGraphic({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Floor ambient shadow */}
        <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.72" />
          <stop offset="65%" stopColor="#000000" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Headband outer metallic gradient */}
        <linearGradient id="bandOuter" x1="75" y1="60" x2="340" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d4d4d8" />
          <stop offset="28%" stopColor="#ffffff" />
          <stop offset="58%" stopColor="#e4e4e7" />
          <stop offset="100%" stopColor="#71717a" />
        </linearGradient>

        {/* Headband underside shadow */}
        <linearGradient id="bandInner" x1="115" y1="90" x2="295" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="50%" stopColor="#a1a1aa" />
          <stop offset="100%" stopColor="#27272a" />
        </linearGradient>

        {/* Left cup outer silver shell */}
        <linearGradient id="leftShell" x1="56" y1="148" x2="184" y2="306" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f4f4f5" />
          <stop offset="40%" stopColor="#a1a1aa" />
          <stop offset="80%" stopColor="#52525b" />
          <stop offset="100%" stopColor="#d4d4d8" />
        </linearGradient>

        {/* Left cup inner rim */}
        <linearGradient id="leftRim" x1="72" y1="158" x2="178" y2="296" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#d4d4d8" />
          <stop offset="100%" stopColor="#52525b" />
        </linearGradient>

        {/* Left cup glossy dark core */}
        <radialGradient id="leftCore" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#3f3f46" />
          <stop offset="38%" stopColor="#18181b" />
          <stop offset="85%" stopColor="#09090b" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>

        {/* Left cup specular reflection */}
        <linearGradient id="leftGloss" x1="75" y1="175" x2="155" y2="265" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Right cup outer silver shell */}
        <linearGradient id="rightShell" x1="255" y1="145" x2="368" y2="338" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#d4d4d8" />
          <stop offset="75%" stopColor="#71717a" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>

        {/* Right cup cushion inner plate */}
        <linearGradient id="rightInner" x1="262" y1="162" x2="338" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a1a1aa" />
          <stop offset="45%" stopColor="#d4d4d8" />
          <stop offset="100%" stopColor="#52525b" />
        </linearGradient>

        {/* Right cup soft silver sheen */}
        <radialGradient id="rightGloss" cx="42%" cy="36%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="60%" stopColor="#e4e4e7" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#71717a" stopOpacity="0" />
        </radialGradient>

        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000000" floodOpacity="0.55" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="215" cy="340" rx="145" ry="26" fill="url(#floorShadow)" />

      <g filter="url(#softGlow)">
        {/* Back/Right headband arm */}
        <path
          d="M118 158 C126 70, 212 36, 286 78 C326 101, 344 150, 336 206 L316 202 C322 154, 306 116, 272 98 C210 64, 146 92, 138 164 Z"
          fill="url(#bandInner)"
        />

        {/* Top polished headband arch */}
        <path
          d="M108 172 C108 72, 208 26, 294 74 C334 97, 352 146, 344 210 L328 206 C334 150, 316 108, 282 88 C210 48, 128 88, 126 174 Z"
          fill="url(#bandOuter)"
        />

        {/* Specular highlight line along headband ridge */}
        <path
          d="M124 146 C138 76, 218 46, 286 80 C316 95, 334 128, 338 168"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Left hinge stem */}
        <path
          d="M105 162 L127 156 L133 188 L108 192 Z"
          fill="url(#bandOuter)"
        />

        {/* Right Earcup (angled 3/4 view) */}
        <g transform="rotate(6 312 248)">
          {/* Outer silver housing */}
          <ellipse cx="312" cy="248" rx="46" ry="86" fill="url(#rightShell)" />
          {/* Inner stepped bezel */}
          <ellipse cx="305" cy="248" rx="39" ry="76" fill="#3f3f46" />
          {/* Cushion face */}
          <ellipse cx="301" cy="248" rx="34" ry="69" fill="url(#rightInner)" />
          {/* Cushion inner acoustic cavity */}
          <ellipse cx="297" cy="248" rx="19" ry="44" fill="url(#rightGloss)" />
          <ellipse
            cx="297"
            cy="248"
            rx="19"
            ry="44"
            stroke="#ffffff"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
        </g>

        {/* Left Earcup (primary hero cup) */}
        <g transform="rotate(-14 124 234)">
          {/* Outer curved shell */}
          <ellipse cx="118" cy="234" rx="64" ry="84" fill="url(#leftShell)" />
          {/* Chrome rim */}
          <ellipse cx="128" cy="234" rx="58" ry="78" fill="url(#leftRim)" />
          {/* Dark bezel ring */}
          <ellipse cx="131" cy="234" rx="51" ry="70" fill="#18181b" />
          {/* Glossy obsidian center plate */}
          <ellipse cx="133" cy="234" rx="46" ry="64" fill="url(#leftCore)" />
          {/* Diagonal soft specular highlight */}
          <ellipse cx="123" cy="218" rx="32" ry="42" fill="url(#leftGloss)" />
          {/* Subtle inner rim reflection */}
          <ellipse
            cx="133"
            cy="234"
            rx="46"
            ry="64"
            stroke="#ffffff"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
        </g>
      </g>
    </svg>
  );
}

