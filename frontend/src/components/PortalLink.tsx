"use client";

import Link, { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import type { ComponentProps } from "react";

function NavigationProgress() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  const target = document.getElementById("portal-navigation-progress");
  return (
    target &&
    createPortal(<span role="progressbar" aria-label="Loading page" />, target)
  );
}

export function PortalLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props} prefetch={false}>
      {children}
      <NavigationProgress />
    </Link>
  );
}
