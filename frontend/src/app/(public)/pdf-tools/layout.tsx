import Container from "@mui/material/Container";
import type { ReactNode } from "react";

export default function PdfToolsLayout({ children }: { children: ReactNode }) {
  return (
    <Container component="main" sx={{ py: 4 }}>
      {children}
    </Container>
  );
}
