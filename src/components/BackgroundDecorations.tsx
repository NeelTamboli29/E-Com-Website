export function BackgroundDecorations() {
  return (
    <>
      {/* Soft ambient atmospheric glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -right-30 h-[520px] w-[520px] rounded-full opacity-55 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(14, 165, 233, 0.22) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-36 h-[540px] w-[540px] rounded-full opacity-55 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.24) 0%, transparent 70%)",
        }}
      />

      {/* Floating wireframe smartwatch (top-left) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-float-slow pointer-events-none hidden h-auto text-[#6e94c6]/24 select-none sm:absolute sm:top-[7%] sm:left-[5%] sm:block sm:w-[72px] md:top-[14%] md:left-[13.5%] md:w-[96px] md:text-[#6e94c6]/35"
        style={{ filter: "drop-shadow(0 0 12px rgba(56, 189, 248, 0.08))" }}
      >
        <path
          d="M36 42L41 12H79L84 42"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M36 138L41 168H79L84 138"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <rect
          x="24"
          y="42"
          width="72"
          height="96"
          rx="16"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <rect
          x="30"
          y="48"
          width="60"
          height="84"
          rx="12"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.7"
        />
        <rect
          x="96"
          y="72"
          width="5"
          height="16"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <line
          x1="96"
          y1="98"
          x2="98"
          y2="98"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="90"
          r="20"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeDasharray="3.5 3.5"
        />
        <line
          x1="60"
          y1="90"
          x2="53"
          y2="79"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <line
          x1="60"
          y1="90"
          x2="69"
          y2="95"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <circle cx="60" cy="90" r="2" fill="currentColor" />
      </svg>

      {/* Floating wireframe isometric cube (bottom-right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-float-slow-reverse pointer-events-none hidden h-auto text-[#6098ce]/24 select-none sm:absolute sm:right-[5%] sm:bottom-[5%] sm:block sm:w-[82px] md:right-[12.5%] md:bottom-[7%] md:w-[112px] md:text-[#6098ce]/32"
        style={{ filter: "drop-shadow(0 0 12px rgba(56, 189, 248, 0.08))" }}
      >
        <polygon
          points="60,12 102,36 102,84 60,108 18,84 18,36"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <line
          x1="18"
          y1="36"
          x2="60"
          y2="60"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <line
          x1="102"
          y1="36"
          x2="60"
          y2="60"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <line
          x1="60"
          y1="60"
          x2="60"
          y2="108"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <line
          x1="60"
          y1="12"
          x2="60"
          y2="60"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.45"
        />
        <circle
          cx="60"
          cy="60"
          r="6"
          fill="#0d1324"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>
    </>
  );
}
