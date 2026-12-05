import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { PortalThemeProvider } from "@/theme/ThemeProvider";

export const metadata: Metadata = {
  title: "MyPortal",
  description: "A simple account portal.",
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
            <AuthProvider>{children}</AuthProvider>
          </PortalThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
