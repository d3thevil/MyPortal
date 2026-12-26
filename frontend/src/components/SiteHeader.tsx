"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import WalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import LoginOutlined from "@mui/icons-material/LoginOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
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
import { useAuth } from "@/context/AuthContext";

export function SiteHeader() {
  const path = usePathname();
  return (
    <AppBar
      component="header"
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: path === "/dashboard" ? 0 : 1,
        ...(path === "/dashboard" && {
          backgroundColor: "#090d25",
          color: "#d2c4ff",
        }),
        borderColor: "divider",
        zIndex: "appBar",
        top: 0,
      }}
    >
      <Container>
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
    { href: "/pdf-tools", label: "PDF Tools", Icon: DescriptionOutlined },
    ...(user
      ? [
          { href: "/dashboard", label: "Dashboard", Icon: DashboardOutlined },
          { href: "/expenses", label: "Expense Tracker", Icon: WalletOutlined },
          { href: "/shop", label: "Shop", Icon: ShoppingBagOutlined },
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
        <span className={styles.icon} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {open ? "Close" : "Menu"}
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
            aria-current={
              path === href
                ? "page"
                : href === "/pdf-tools" && path.startsWith("/pdf-tools/")
                  ? "location"
                  : undefined
            }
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
