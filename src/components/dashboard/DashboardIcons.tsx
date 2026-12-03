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

export function PlusSquareIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <rect x="3.5" y="3.5" width="13" height="13" rx="3" />
      <path d="M10 6.8v6.4M6.8 10h6.4" strokeLinecap="round" />
    </svg>
  );
}

export function CategoryGridIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <rect x="3.5" y="3.5" width="5.25" height="5.25" rx="1.2" />
      <rect x="11.25" y="3.5" width="5.25" height="5.25" rx="1.2" />
      <rect x="3.5" y="11.25" width="5.25" height="5.25" rx="1.2" />
      <rect x="11.25" y="11.25" width="5.25" height="5.25" rx="1.2" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="m5.5 5.5 9 9M14.5 5.5l-9 9" strokeLinecap="round" />
    </svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="m12.8 4.2 3 3-7.4 7.4a2.2 2.2 0 0 1-1.5.6H4.5v-2.4c0-.6.2-1.1.6-1.5l7.7-7.1Z" strokeLinejoin="round" />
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
