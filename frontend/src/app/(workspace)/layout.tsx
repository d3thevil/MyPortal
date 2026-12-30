import type { ReactNode } from "react";
import { WorkspaceLayout } from "@/components/WorkspaceLayout";
import theme from "@/components/ToolHero.module.css";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={theme.sky}>
      <WorkspaceLayout>{children}</WorkspaceLayout>
    </div>
  );
}
