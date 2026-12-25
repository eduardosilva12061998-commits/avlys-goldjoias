import type { ReactNode } from "react";

type IconProps = { size?: number };
function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const BagIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </Svg>
);
export const WhatsIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />
    <path d="M9 9.5c.3 2 2.2 4.3 4.5 5l1.2-1.3 2 .9c-.3 1.3-1.4 2-2.6 1.8-3-.5-5.6-3.3-6-6.2-.2-1.2.5-2.3 1.8-2.6l.9 2Z" />
  </Svg>
);
export const InstaIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </Svg>
);
export const ShieldIcon = ({ size = 22 }: IconProps) => (
  <Svg size={size}>
    <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3Z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </Svg>
);
export const SparkIcon = ({ size = 22 }: IconProps) => (
  <Svg size={size}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
  </Svg>
);
export const CardIcon = ({ size = 22 }: IconProps) => (
  <Svg size={size}>
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <path d="M3 10h18M7 15h3" />
  </Svg>
);
export const GiftIcon = ({ size = 22 }: IconProps) => (
  <Svg size={size}>
    <rect x="4" y="9" width="16" height="11" rx="1" />
    <path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z" />
  </Svg>
);
export const CloseIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const SearchIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </Svg>
);

export const LockIcon = ({ size = 16 }: IconProps) => (
  <Svg size={size}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);
