import Container from "@mui/material/Container";
import theme from "@/components/ToolHero.module.css";
import type { ReactNode } from "react";

export default function PdfToolsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={theme.sky}>
      <Container component="main" sx={{ py: 4 }}>
        {children}
      </Container>
    </div>
  );
}
