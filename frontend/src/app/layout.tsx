import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { SiteHeader } from "@/components/SiteHeader";
import { Ambience } from "@/components/Ambience";
import { PortalThemeProvider } from "@/theme/ThemeProvider";
import "./viewport.css";

export const metadata: Metadata = {
  title: "MyPortal",
  description:
    "Check hourly and seven-day weather forecasts, organize tasks, set deadlines, and track your progress with MyPortal.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <body style={{ isolation: "isolate" }}>
        <AppRouterCacheProvider>
          <PortalThemeProvider>
            <AuthProvider>
              <Ambience variant="canvas" />
              <SiteHeader />
              {children}
            </AuthProvider>
          </PortalThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
