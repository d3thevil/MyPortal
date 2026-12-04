import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { AuthProvider } from "@/context/AuthContext";
import { PortalThemeProvider } from "@/theme/ThemeProvider";

export const metadata: Metadata = {
  title: "MyPortal",
  description: "A simple account portal.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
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
