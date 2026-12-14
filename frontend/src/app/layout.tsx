import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { SiteHeader } from "@/components/SiteHeader";
import { PortalThemeProvider } from "@/theme/ThemeProvider";

export const metadata: Metadata = {
  title: "MyPortal",
  description:
    "Check hourly and seven-day weather forecasts, organize tasks, set deadlines, and track your progress with MyPortal.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <InitColorSchemeScript
          attribute="class"
          defaultMode="light"
          modeStorageKey="myportal-mode"
        />
        <AppRouterCacheProvider>
          <PortalThemeProvider>
            <AuthProvider>
              <SiteHeader />
              {children}
            </AuthProvider>
          </PortalThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
