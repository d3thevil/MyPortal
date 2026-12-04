import type { Metadata } from "next";
import { SessionPanel } from "@/components/SessionPanel";

export const metadata: Metadata = { title: "Dashboard | MyPortal" };

export default function DashboardPage() {
  return <SessionPanel />;
}
