import SvgIcon, { type SvgIconProps } from "@mui/material/SvgIcon";

export function HomeIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path fill="#d9c6ff" d="M4 10 12 3l8 7v10q0 2-2 2H6q-2 0-2-2Z" />
      <path fill="#7445cc" d="M9 22v-6a3 3 0 0 1 6 0v6Z" />
      <path
        d="M2 11 12 2l10 9"
        fill="none"
        stroke="#ffb7d9"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}
export function WeatherIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="15" cy="9" r="6" fill="#ffbd52" />
      <circle cx="14" cy="8" r="4.5" fill="#ffe791" />
      <path
        fill="#92d9ff"
        d="M6 21a5 5 0 0 1-1-10 6 6 0 0 1 11 2h2a4 4 0 0 1 0 8Z"
      />
      <path
        fill="#ecfaff"
        d="M5 18a3.5 3.5 0 0 1 1-7 5 5 0 0 1 9 2h2a2.5 2.5 0 0 1 0 5Z"
      />
    </SvgIcon>
  );
}
export function PdfIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path fill="#ffe4f0" d="M5 2h9l6 6v12q0 2-2 2H5q-2 0-2-2V4q0-2 2-2" />
      <path fill="#f684b3" d="M14 2v6h6" />
      <rect x="6" y="11" width="17" height="9" rx="2" fill="#fc83ac" />
      <path
        d="M9 18v-5h2v2H9m5-2v5h1q2-2.5 0-5Zm5 5v-5h2m-2 2h1.5"
        stroke="#411539"
        strokeWidth="1.3"
        fill="none"
      />
    </SvgIcon>
  );
}
export function CodeIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="1" y="3" width="22" height="18" rx="4" fill="#9684fc" />
      <rect x="2.5" y="7" width="19" height="12.5" rx="2" fill="#292358" />
      <path
        d="m8 10-3 3 3 3m8-6 3 3-3 3m-3-7-2 8"
        stroke="#8dffe2"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M5 5h3" stroke="white" strokeLinecap="round" />
    </SvgIcon>
  );
}
export function CalculatorIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="1" width="18" height="22" rx="4" fill="#bca7ff" />
      <rect x="6" y="4" width="12" height="5" rx="1" fill="#312a65" />
      <path
        stroke="#39206e"
        strokeLinecap="round"
        strokeWidth="2.2"
        d="M7 13h.2m4 0h.2M7 18h.2m4 0h.2"
      />
      <rect x="15" y="12" width="3.5" height="8" rx="1.5" fill="#fff0a2" />
    </SvgIcon>
  );
}
export function WalletIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="2" y="5" width="19" height="16" rx="3" fill="#6a44bd" />
      <rect
        x="4"
        y="4"
        width="15"
        height="10"
        rx="1.5"
        transform="rotate(-14 4 4)"
        fill="#77f5ca"
      />
      <rect x="2" y="7" width="19" height="14" rx="3" fill="#c5acff" />
      <path d="M2 11q9 5 19-1v8q0 3-3 3H5q-3 0-3-3Z" fill="#9870ef" />
      <path d="M16 11h6v6h-6a3 3 0 0 1 0-6" fill="#43247e" />
      <circle cx="16.5" cy="14" r="1.4" fill="#ffda85" />
    </SvgIcon>
  );
}
export function ProfileIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="11" fill="#7864cc" />
      <circle cx="12" cy="8" r="4" fill="#ffd6ac" />
      <path d="M4 19a8.5 7 0 0 1 16 0q-8 8-16 0" fill="#9ee4ff" />
    </SvgIcon>
  );
}
export function SignupIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="9" cy="7" r="5" fill="#ffdbb3" />
      <path d="M1 21a8 8 0 0 1 16 0" fill="#c5acff" />
      <path
        d="M19 8v7m-3.5-3.5h7"
        stroke="#81f9d4"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </SvgIcon>
  );
}
export function LoginIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="9" y="2" width="13" height="20" rx="3" fill="#b7a3ff" />
      <path d="M11 4h9v16h-9Z" fill="#473584" />
      <path
        d="M2 12h13m-5-5 5 5-5 5"
        fill="none"
        stroke="#88f5de"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </SvgIcon>
  );
}

// Small silhouettes keep the same motifs legible at menu and button sizes.
export function TaskIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="4" width="18" height="19" rx="4" fill="#c5acff" />
      <rect x="8" y="1" width="8" height="5" rx="2" fill="#ffce87" />
      <path
        d="m7 13 3.5 3.5L17 10"
        fill="none"
        stroke="#291957"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

export function ShopIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M8 8V6a4 4 0 0 1 8 0v2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
      />
      <path
        fillRule="evenodd"
        d="M5 7h14q1 0 1.2 1.5L21.5 20q0 2-2 2h-15q-2 0-2-2L3.8 8.5Q4 7 5 7ZM12 9q-1 4.5-5.5 5.5Q11 15.5 12 20q1-4.5 5.5-5.5Q13 13.5 12 9Z"
      />
    </SvgIcon>
  );
}

export function KeyNestIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path fill="#71e6da" d="M12 1 22 5v5q0 8-10 13Q2 18 2 10V5Z" />
      <path fill="#262054" d="M10.6 12.6a3 3 0 1 1 2.8 0l1 4.4H9.6Z" />
    </SvgIcon>
  );
}
