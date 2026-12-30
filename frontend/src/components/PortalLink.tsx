"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

export function PortalLink({
  prefetch,
  ...props
}: ComponentProps<typeof Link>) {
  const pathname = usePathname();
  // The home menu, carousels and footer expose most routes before a click.
  const defaultPrefetch = pathname === "/" ? false : undefined;
  return (
    <Link
      {...props}
      prefetch={prefetch === undefined ? defaultPrefetch : prefetch}
    />
  );
}
