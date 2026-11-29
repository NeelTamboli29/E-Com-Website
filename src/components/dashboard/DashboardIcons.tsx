import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ChartBarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M3.5 16.5h13" strokeLinecap="round" />
      <rect x="4.5" y="10" width="2.5" height="4.5" rx="0.7" />
      <rect x="8.75" y="6.5" width="2.5" height="8" rx="0.7" />
      <rect x="13" y="4" width="2.5" height="10.5" rx="0.7" />
    </svg>
  );
}

export function BoxIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M3.5 6.2 10 3l6.5 3.2v7.6L10 17l-6.5-3.2V6.2Z" strokeLinejoin="round" />
      <path d="M3.5 6.2 10 9.5l6.5-3.3M10 9.5V17" strokeLinejoin="round" />
    </svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="m10 3.5 6.5 3.25L10 10 3.5 6.75 10 3.5Z" strokeLinejoin="round" />
      <path d="m3.5 10 6.5 3.25L16.5 10M3.5 13.25 10 16.5l6.5-3.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M5 7h10l1 9.5H4L5 7Z" strokeLinejoin="round" />
      <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" strokeLinecap="round" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <circle cx="8" cy="7" r="2.5" />
      <path d="M3.5 15.5c0-2.2 2-3.75 4.5-3.75s4.5 1.55 4.5 3.75" strokeLinecap="round" />
      <path d="M13.5 6.5a2 2 0 0 1 0 3.8M16.5 15.5c0-1.65-1.15-2.95-2.8-3.4" strokeLinecap="round" />
    </svg>
  );
}

export function TagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M10.5 3.5H5a1.5 1.5 0 0 0-1.5 1.5v5.5l6.7 6.7a1.5 1.5 0 0 0 2.1 0l4.4-4.4a1.5 1.5 0 0 0 0-2.1L10.5 3.5Z" strokeLinejoin="round" />
      <circle cx="7.2" cy="7.2" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="m10 3.2 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7L3.2 8.2l4.7-.7L10 3.2Z" strokeLinejoin="round" />
    </svg>
  );
}

export function CardIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <rect x="2.75" y="4.5" width="14.5" height="11" rx="2" />
      <path d="M2.75 8.5h14.5M6 12h3" strokeLinecap="round" />
    </svg>
  );
}

export function TruckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M2.5 5.5h9.5v8H2.5v-8ZM12 8h3.2l2.3 2.5v3H12V8Z" strokeLinejoin="round" />
      <circle cx="5.8" cy="14.5" r="1.5" />
      <circle cx="14.5" cy="14.5" r="1.5" />
    </svg>
  );
}

export function BrushIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="m12.8 4.2 3 3-7.4 7.4a2.2 2.2 0 0 1-1.5.6H4.5v-2.4c0-.6.2-1.1.6-1.5l7.7-7.1Z" strokeLinejoin="round" />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M10 3 4 5.5v4.6c0 3.5 2.55 6.45 6 7.4 3.45-.95 6-3.9 6-7.4V5.5L10 3Z" strokeLinejoin="round" />
      <path d="m7.7 10 1.6 1.6 3.2-3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M8 4.5H5a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 5 15.5h3M12.5 13.5 16 10l-3.5-3.5M15.8 10H7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.2 13.2 3.3 3.3" strokeLinecap="round" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" strokeLinecap="round" />
    </svg>
  );
}

export function SarahAvatar() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="avatarBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="20" fill="url(#avatarBg)" />
      {/* Hair back */}
      <path
        d="M12.5 18c0-4.8 3.3-8.5 7.5-8.5s7.5 3.7 7.5 8.5v7.5c0 1.2-1 2.2-2.2 2.2H14.7c-1.2 0-2.2-1-2.2-2.2V18Z"
        fill="#1e1b3a"
      />
      {/* Shoulders / Top */}
      <path d="M8.5 38c1.5-5.8 6.1-8.8 11.5-8.8s10 3 11.5 8.8" fill="#164e63" />
      {/* Neck */}
      <rect x="17.5" y="24" width="5" height="5.5" rx="2.5" fill="#f1c7b0" />
      {/* Face */}
      <ellipse cx="20" cy="18.8" rx="5.6" ry="6.6" fill="#f5d0bc" />
      {/* Hair front */}
      <path
        d="M14.2 17.5c.8-3.8 3.2-5.8 5.8-5.8 2.8 0 5 1.8 5.8 5.6-1.2-1.6-3-2.5-5.8-2.5-2.6 0-4.4.9-5.8 2.7Z"
        fill="#241e46"
      />
      {/* Eyes */}
      <circle cx="17.8" cy="18.6" r="0.8" fill="#1e293b" />
      <circle cx="22.2" cy="18.6" r="0.8" fill="#1e293b" />
      {/* Smile */}
      <path
        d="M18.3 21.6c.9.9 2.5.9 3.4 0"
        fill="none"
        stroke="#b4695a"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
