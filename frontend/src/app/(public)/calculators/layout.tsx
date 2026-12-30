import type { ReactNode } from "react";
import theme from "@/components/ToolHero.module.css";

export default function CalculatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className={theme.sky}>{children}</div>;
}
