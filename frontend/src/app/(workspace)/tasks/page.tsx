import { TasksPanel } from "@/components/TasksPanel";
import { Suspense } from "react";

export const metadata = { title: "My Tasks | MyPortal" };

export default function TasksPage() {
  return (
    <Suspense fallback={<p role="status">Loading task planner…</p>}>
      <TasksPanel />
    </Suspense>
  );
}
