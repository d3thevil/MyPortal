"use client";

import {
  KeyNestIcon,
  ShopIcon,
  TaskIcon,
  WalletIcon,
  WeatherIcon,
  HomeIcon,
  LoginIcon,
  SignupIcon,
  PdfIcon,
  CodeIcon,
  CalculatorIcon,
  ProfileIcon,
} from "./FeatureIcons";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import { Alert, Avatar, Snackbar } from "@mui/material";
import { authError } from "@/services/auth";
import { useEffect, useRef, useState } from "react";
import styles from "./SiteHeader.module.css";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import { PortalBrand } from "./PortalBrand";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { PortalLink as Link } from "./PortalLink";
import { useAuth } from "@/context/AuthContext";

export function SiteHeader() {
  const path = usePathname();
  const pending = useRef<{ href: string; start: number } | null>(null);
  useEffect(() => {
    const navigation = pending.current;
    pending.current = null;
    if (!navigation || navigation.href !== path) return;
    // Browser-local route commit timing, not a measurement of API completion.
    const metric = `myportal:menu:${path}`;
    performance.clearMeasures(metric);
    performance.measure(metric, { start: navigation.start });
  }, [path]);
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
        background: "#13192f",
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
          <PortalBrand />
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
            <NavigationMenu
              key={path}
              path={path}
              onNavigate={(href) => {
                pending.current = { href, start: performance.now() };
              }}
            />
          </Stack>
        </Stack>
      </Container>
    </AppBar>
  );
}

function NavigationMenu({
  path,
  onNavigate,
}: {
  path: string;
  onNavigate: (href: string) => void;
}) {
  const [intent, setIntent] = useState("");
  const [canPrefetch, setCanPrefetch] = useState(false);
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
    { href: "/", label: "Home", Icon: HomeIcon },
    { href: "/weather", label: "Weather", Icon: WeatherIcon },
    { href: "/pdf-tools", label: "PDF Tools", Icon: PdfIcon },
    { href: "/developer-tools", label: "Developer Tools", Icon: CodeIcon },
    { href: "/calculators", label: "Calculator Hub", Icon: CalculatorIcon },
    ...(user
      ? [
          { href: "/dashboard", label: "Dashboard", Icon: TaskIcon },
          { href: "/expenses", label: "Expense Tracker", Icon: WalletIcon },
          { href: "/keynest", label: "KeyNest · Passwords", Icon: KeyNestIcon },
          { href: "/shop", label: "Shop", Icon: ShopIcon },
          { href: "/profile", label: "My Profile", Icon: ProfileIcon },
        ]
      : [
          { href: "/login", label: "Sign In", Icon: LoginIcon },
          { href: "/signup", label: "Sign Up", Icon: SignupIcon },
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
        onClick={() => {
          const network = (
            navigator as Navigator & {
              connection?: { saveData?: boolean; effectiveType?: string };
            }
          ).connection;
          setCanPrefetch(
            !network?.saveData && !network?.effectiveType?.includes("2g"),
          );
          setIntent("");
          setOpen((v) => !v);
        }}
      >
        <span className={styles.icon} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {open ? "Close" : "Menu"}
      </button>
      <div className={styles.panel} id="portal-links" inert={!open}>
        {!user && <div className={styles.heading}>Explore MyPortal</div>}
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
            <span className={styles.name} title={user.name}>
              {user.name}
            </span>
            <button
              type="button"
              className={styles.logout}
              disabled={signingOut}
              onClick={() => void logout()}
            >
              <LogoutOutlined fontSize="small" />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        )}
        {links.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onNavigate={() => onNavigate(href)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setIntent(href);
            }}
            onFocus={() => setIntent(href)}
            prefetch={
              open &&
              canPrefetch &&
              path !== href &&
              (intent === href ||
                ["/", "/weather", "/dashboard", "/login"].includes(href))
                ? null
                : false
            }
            aria-current={
              path === href
                ? "page"
                : ["/pdf-tools", "/calculators"].includes(href) &&
                    path.startsWith(`${href}/`)
                  ? "location"
                  : undefined
            }
            onClick={() => setOpen(false)}
          >
            <Icon fontSize="small" />
            {label}
          </Link>
        ))}
      </div>
      <Snackbar open={!!error} onClose={() => setError("")}>
        <Alert severity="error" onClose={() => setError("")}>
          {error}
        </Alert>
      </Snackbar>
    </div>
  );
}
