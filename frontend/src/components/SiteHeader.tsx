"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { PortalLink as Link } from "./PortalLink";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "@/context/AuthContext";

export function SiteHeader() {
  const { state } = useAuth();
  const weather = usePathname() === "/weather";
  return (
    <AppBar
      component="header"
      position="static"
      color="inherit"
      elevation={0}
      sx={{ borderBottom: 1, borderColor: "divider" }}
    >
      <Container maxWidth="lg">
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
            py: 1.25,
          }}
        >
          <Button
            component={Link}
            href="/"
            startIcon={<DashboardOutlined />}
            sx={{ fontSize: "1.15rem", fontWeight: 800, px: 1 }}
          >
            MyPortal
          </Button>
          <Button
            component={Link}
            href="/weather"
            startIcon={<WbSunnyOutlined />}
            aria-current={weather ? "page" : undefined}
            sx={{
              mr: { sm: "auto" },
              bgcolor: weather ? "action.selected" : undefined,
            }}
          >
            Weather
          </Button>
          <Stack
            component="nav"
            aria-label="Main navigation"
            direction="row"
            spacing={0.5}
            sx={{
              alignItems: "center",
              justifyContent: "flex-end",
              width: { xs: "100%", sm: "auto" },
            }}
          >
            <ThemeToggle />
            {state.status === "authenticated" ? (
              <Button component={Link} href="/dashboard" variant="contained">
                Dashboard
              </Button>
            ) : (
              <>
                <Button component={Link} href="/login">
                  Sign In
                </Button>
                <Button component={Link} href="/signup" variant="contained">
                  Sign Up
                </Button>
              </>
            )}
          </Stack>
        </Stack>
      </Container>
    </AppBar>
  );
}
