import { PortalLink } from "./PortalLink";
import s from "./SiteHeader.module.css";

export function PortalBrand() {
  return (
    <PortalLink href="/" className={s.brand}>
      <svg width="34" height="36" viewBox="0 0 34 36" aria-hidden="true">
        <path
          fill="#8d76ed"
          d="M0 33V12L17 2l17 10v21l-7-4V16L17 10 7 16v13z"
        />
        <path fill="#e2d9ff" d="M0 12 17 2l17 10-7 4-10-6-10 6z" />
        <path fill="#baa6ff" d="M11 19l12-7v17l-12 7z" />
      </svg>
      <span>MyPortal</span>
    </PortalLink>
  );
}
