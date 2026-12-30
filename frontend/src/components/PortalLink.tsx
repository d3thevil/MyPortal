"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

export function PortalLink({
  prefetch = false,
  ...props
}: ComponentProps<typeof Link>) {
  return <Link {...props} prefetch={prefetch} />;
}
