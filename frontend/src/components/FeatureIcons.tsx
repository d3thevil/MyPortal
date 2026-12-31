import SvgIcon, { type SvgIconProps } from "@mui/material/SvgIcon";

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
