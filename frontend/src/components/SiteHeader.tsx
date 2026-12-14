"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import LoginOutlined from "@mui/icons-material/LoginOutlined";
import PersonAddOutlined from "@mui/icons-material/PersonAddOutlined";
import { useEffect, useRef, useState } from "react";
import styles from "./SiteHeader.module.css";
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
  const path = usePathname();
  const weather = path === "/weather";
  return (
    <AppBar
      component="header"
      position="static"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: 1,
        borderColor: "divider",
        position: { xs: "sticky", sm: "static" },
        zIndex: { xs: "appBar", sm: "auto" },
        top: 0,
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 0.5, sm: 1 },
            py: { xs: 1, sm: 1.25 },
          }}
        >
          <Button
            component={Link}
            href="/"
            startIcon={<DashboardOutlined />}
            sx={{
              fontSize: { xs: "1.05rem", sm: "1.15rem" },
              fontWeight: 800,
              px: { xs: 0, sm: 1 },
              mr: { xs: "auto", sm: 0 },
              "@media(max-width:350px)": {
                "& .MuiButton-startIcon": { display: "none" },
              },
            }}
          >
            MyPortal
          </Button>
          <Button
            component={Link}
            href="/weather"
            aria-label="Weather"
            startIcon={<WbSunnyOutlined />}
            aria-current={weather ? "page" : undefined}
            sx={{
              mr: { sm: "auto" },
              bgcolor: {
                xs: weather ? "primary.main" : "action.hover",
                sm: weather ? "action.selected" : "transparent",
              },
              "@media(max-width:599.95px)": {
                minWidth: 44,
                px: 1.3,
                borderRadius: "24px",
                color: weather ? "primary.contrastText" : "primary.main",
                "&:hover": {
                  bgcolor: weather ? "primary.main" : "action.selected",
                },
                "& .MuiButton-startIcon": {
                  ml: 0,
                  mr: 0.75,
                  color: weather ? "inherit" : "#dc9020",
                },
              },
              "@media(max-width:369px)": { "& .MuiButton-startIcon": { m: 0 } },
            }}
          >
            <span className={styles.weatherText}>Weather</span>
          </Button>
          <Stack
            component="nav"
            aria-label="Main navigation"
            direction="row"
            spacing={0.5}
            sx={{
              alignItems: "center",
              justifyContent: "flex-end",
              "& > span > button": { minWidth: 44, minHeight: 44 },
            }}
          >
            <ThemeToggle />
            <MobileMenu
              key={path}
              path={path}
              signedIn={state.status === "authenticated"}
            />
            <Stack
              direction="row"
              spacing={0.5}
              sx={{ display: { xs: "none", sm: "flex" } }}
            >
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
        </Stack>
      </Container>
    </AppBar>
  );
}

function MobileMenu({ path, signedIn }: { path: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (e.target instanceof Node && !root.current?.contains(e.target))
        setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    const wide = window.matchMedia("(min-width:600px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const links = [
    { href: "/", label: "Home", Icon: HomeOutlined },
    { href: "/weather", label: "Weather", Icon: WbSunnyOutlined },
    ...(signedIn
      ? [{ href: "/dashboard", label: "Dashboard", Icon: DashboardOutlined }]
      : [
          { href: "/login", label: "Sign In", Icon: LoginOutlined },
          { href: "/signup", label: "Sign Up", Icon: PersonAddOutlined },
        ]),
  ];
  return (
    <div className={styles.mobile} ref={root}>
      <button
        type="button"
        ref={trigger}
        className={styles.trigger}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-links"
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>
      <div className={styles.panel} id="mobile-links" hidden={!open}>
        {links.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            <Icon fontSize="small" />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
