import type { Metadata } from "next";
import { SessionPanel } from "@/components/SessionPanel";

export const metadata: Metadata = { title: "Dashboard | MyPortal" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string | string[] }>;
}) {
  const { registered } = await searchParams;
  return <SessionPanel registered={registered === "1"} />;
}
