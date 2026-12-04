"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import AppBar from "@mui/material/AppBar";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { PortalLink as Link } from "./PortalLink";
import { useAuth } from "@/context/AuthContext";

export function SiteHeader() {
  const { state } = useAuth();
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
            sx={{ fontSize: "1.15rem" }}
          >
            MyPortal
          </Button>
          <Stack
            component="nav"
            aria-label="Main navigation"
            direction="row"
            spacing={0.5}
          >
            <Button component={Link} href="/" color="inherit">
              Home
            </Button>
            {state.status === "authenticated" ? (
              <Button component={Link} href="/dashboard" variant="contained">
                Dashboard
              </Button>
            ) : (
              state.status !== "loading" && (
                <>
                  <Button component={Link} href="/login">
                    Sign In
                  </Button>
                  <Button component={Link} href="/signup" variant="contained">
                    Sign Up
                  </Button>
                </>
              )
            )}
          </Stack>
        </Stack>
      </Container>
    </AppBar>
  );
}
