import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.67}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const DashboardIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.3" y="3.3" width="5" height="4.2" rx="1.7" />
    <rect x="3.3" y="10.8" width="5" height="5.9" rx="1.7" />
    <rect x="11.7" y="3.3" width="5" height="13.4" rx="1.7" />
  </Icon>
);

export const TradeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 3.3v.9M5 10v6.7M10 3.3v7.5M10 16.7v0M15 3.3v0M15 10v6.7" />
    <rect x="3.3" y="5" width="3.4" height="4.2" rx=".8" />
    <rect x="8.3" y="11.7" width="3.4" height="4.2" rx=".8" />
    <rect x="13.3" y="4.2" width="3.4" height="5" rx=".8" />
  </Icon>
);

export const PoolsIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7.5 10V3.75a1.25 1.25 0 0 0-2.5 0M12.5 10V3.75a1.25 1.25 0 0 1 2.5 0M7.5 5h5M7.5 8.3h5" />
    <path d="M1.7 13.3c1.1 0 1.6-.8 2.8-.8s1.7.8 2.8.8 1.6-.8 2.7-.8 1.7.8 2.8.8 1.6-.8 2.8-.8 1.6.8 2.7.8" />
    <path d="M1.7 16.7c1.1 0 1.6-.9 2.8-.9s1.7.9 2.8.9 1.6-.9 2.7-.9 1.7.9 2.8.9 1.6-.9 2.8-.9 1.6.9 2.7.9" />
  </Icon>
);

export const VaultsIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.3" y="3.3" width="13.4" height="11.7" rx="3" />
    <circle cx="10" cy="9.2" r="1.7" />
    <path d="M10 6.7v.8M10 10.9v.8M7.5 9.2h.8M11.7 9.2h.8M5.8 15v1.7M14.2 15v1.7" />
  </Icon>
);

export const StakingIcon = (p: IconProps) => (
  <Icon {...p}>
    <ellipse cx="10" cy="5" rx="6.7" ry="2.5" />
    <path d="M3.3 5v10c0 1.4 3 2.5 6.7 2.5s6.7-1.1 6.7-2.5V5" />
    <path d="M3.3 10c0 1.4 3 2.5 6.7 2.5s6.7-1.1 6.7-2.5" />
  </Icon>
);

export const SupportIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.3 12.5V10a6.7 6.7 0 0 1 13.4 0v2.5" />
    <rect x="3.3" y="10.8" width="3.4" height="5" rx="1.7" />
    <rect x="13.3" y="10.8" width="3.4" height="5" rx="1.7" />
    <path d="M15 15.8c0 1.4-2.1 2.5-5 2.5" />
  </Icon>
);

export const InfoIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10" cy="10" r="7.5" />
    <path d="M10 9.6v3.7M10 6.7v0" />
  </Icon>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m5 7.5 5 5 5-5" />
  </Icon>
);

export const WalletIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.5" y="4.2" width="15" height="11.6" rx="3" />
    <path d="M17.5 8.3h-3.3a1.7 1.7 0 0 0 0 3.4h3.3" />
  </Icon>
);

export const ExternalIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9.2 5h-5a1.7 1.7 0 0 0-1.7 1.7v9.1a1.7 1.7 0 0 0 1.7 1.7h9.1a1.7 1.7 0 0 0 1.7-1.7v-5M12.5 2.5h5v5M8.3 11.7l9.2-9.2" />
  </Icon>
);

export const SwapVerticalIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.8 3.3v13.4M2.5 13.3l3.3 3.4 3.4-3.4M14.2 16.7V3.3M10.8 6.7l3.4-3.4 3.3 3.4" />
  </Icon>
);

export const SettingsIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10" cy="10" r="2.5" />
    <path d="M10 2.1v2.1M10 15.8v2.1M2.1 10h2.1M15.8 10h2.1M4.4 4.4l1.5 1.5M14.1 14.1l1.5 1.5M4.4 15.6l1.5-1.5M14.1 5.9l1.5-1.5" />
    <circle cx="10" cy="10" r="5.8" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m3.3 10 4.2 4.2 9.2-9.2" />
  </Icon>
);

export const WarningIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8.6 3.2 1.5 15a1.7 1.7 0 0 0 1.4 2.5h14.2a1.7 1.7 0 0 0 1.4-2.5L11.4 3.2a1.7 1.7 0 0 0-2.8 0ZM10 7.5v3.3M10 14.2v0" />
  </Icon>
);

export const CopyIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="7.5" y="7.5" width="10" height="10" rx="1.7" />
    <path d="M4.2 12.5h-.9a1.7 1.7 0 0 1-1.6-1.7V3.3a1.7 1.7 0 0 1 1.6-1.6h7.5a1.7 1.7 0 0 1 1.7 1.6v.9" />
  </Icon>
);

export const RefreshIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M17.5 3.3v5h-5" />
    <path d="M17.1 12.5a7.5 7.5 0 1 1-1.8-7.8l2.2 2.1" />
  </Icon>
);
