import type { Metadata } from "next";
import { Suspense } from "react";
import { SessionPanel } from "@/components/SessionPanel";

export const metadata: Metadata = { title: "Dashboard | MyPortal" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<p role="status">Loading dashboard…</p>}>
      <SessionPanel />
    </Suspense>
  );
}
