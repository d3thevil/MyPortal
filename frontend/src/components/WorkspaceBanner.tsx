import type { ReactNode } from "react";
import s from "./Workspace.module.css";
import { PortalLink } from "./PortalLink";

export function WorkspaceBanner({
  label,
  title,
  children,
  visual,
}: {
  label: string;
  title: string;
  children: ReactNode;
  visual: ReactNode;
}) {
  return (
    <div className={s.banner}>
      <div className={s.copy}>
        <span>{label}</span>
        {label !== "Dashboard" && (
          <PortalLink href="/dashboard" className={s.back}>
            ← Dashboard
          </PortalLink>
        )}
        <h1>{title}</h1>
        {children}
      </div>
      <div className={s.orbit}>{visual}</div>
    </div>
  );
}

export function ProgressOrbit({ value }: { value: number }) {
  return (
    <div
      className={s.ring}
      role="progressbar"
      aria-label="Tasks completed"
      aria-valuenow={value}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="54" />
        <circle
          key={value}
          cx="60"
          cy="60"
          r="54"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - value}
        />
      </svg>
      <strong>{value}%</strong>
      <small>Complete</small>
    </div>
  );
}
