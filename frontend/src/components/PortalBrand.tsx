import { PortalLink } from "./PortalLink";
import s from "./SiteHeader.module.css";

export function PortalBrand() {
  return (
    <PortalLink href="/" className={s.brand}>
      <i className={s.portal} aria-hidden="true">
        <i />
      </i>
      <span>MyPortal</span>
    </PortalLink>
  );
}
