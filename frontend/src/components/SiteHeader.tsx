"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import LoginOutlined from "@mui/icons-material/LoginOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import { Alert, Avatar, Snackbar } from "@mui/material";
import { authError } from "@/services/auth";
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
  const path = usePathname();
  const weather = path === "/weather";
  return (
    <AppBar
      component="header"
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: 1,
        borderColor: "divider",
        zIndex: "appBar",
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
              mr: "auto",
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
              bgcolor: weather ? "primary.main" : "action.hover",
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
            <NavigationMenu key={path} path={path} />
          </Stack>
        </Stack>
      </Container>
    </AppBar>
  );
}

function NavigationMenu({ path }: { path: string }) {
  const { state, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const user = state.status === "authenticated" ? state.user : null;
  const [error, setError] = useState("");
  async function logout() {
    setError("");
    setSigningOut(true);
    try {
      await signOut();
      setOpen(false);
      trigger.current?.focus();
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setSigningOut(false);
    }
  }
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
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const links = [
    { href: "/", label: "Home", Icon: HomeOutlined },
    { href: "/weather", label: "Weather", Icon: WbSunnyOutlined },
    ...(user
      ? [
          { href: "/dashboard", label: "Dashboard", Icon: DashboardOutlined },
          { href: "/tasks", label: "My Tasks", Icon: ChecklistOutlined },
          { href: "/profile", label: "My Profile", Icon: PersonOutlined },
        ]
      : [
          { href: "/login", label: "Sign In", Icon: LoginOutlined },
          { href: "/signup", label: "Sign Up", Icon: PersonAddOutlined },
        ]),
  ];
  return (
    <div className={styles.menu} ref={root}>
      <button
        type="button"
        ref={trigger}
        className={styles.trigger}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="portal-links"
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>
      <div className={styles.panel} id="portal-links" hidden={!open}>
        {user && (
          <div className={styles.identity}>
            <Avatar
              aria-hidden="true"
              sx={{
                width: 32,
                height: 32,
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              {Array.from(user.name)[0]?.toUpperCase()}
            </Avatar>
            {user.name}
          </div>
        )}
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
        {user && (
          <button
            type="button"
            className={styles.logout}
            disabled={signingOut}
            onClick={() => void logout()}
          >
            <LogoutOutlined fontSize="small" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        )}
      </div>
      <Snackbar open={!!error} onClose={() => setError("")}>
        <Alert severity="error" onClose={() => setError("")}>
          {error}
        </Alert>
      </Snackbar>
    </div>
  );
}
