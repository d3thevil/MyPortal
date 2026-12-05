"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import ContrastOutlined from "@mui/icons-material/ContrastOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { authError } from "@/services/auth";
import { PortalLink } from "./PortalLink";

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { state, refresh, signOut } = useAuth();
  const { mode, setMode } = useColorScheme();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (state.status === "guest" && !pending) router.replace("/login");
  }, [state.status, pending, router]);

  async function logout() {
    setAnchor(null);
    setPending(true);
    setError("");
    try {
      await signOut();
      router.replace("/");
    } catch (failure) {
      setError(authError(failure));
      setPending(false);
    }
  }

  if (state.status !== "authenticated") {
    return (
      <Stack
        component="main"
        spacing={2}
        sx={{ p: 4, mx: "auto", maxWidth: 640 }}
      >
        {state.status === "error" ? (
          <>
            <Alert severity="error">Could not check your session.</Alert>
            <Button onClick={() => void refresh()}>Try again</Button>
          </>
        ) : (
          <Box role="status">
            <Typography>
              {pending ? "Signing out…" : "Checking your session…"}
            </Typography>
            <Skeleton height={64} />
            <Skeleton height={100} />
          </Box>
        )}
      </Stack>
    );
  }

  function navigation(compact: boolean) {
    return (
      <Stack
        component="nav"
        aria-label="Workspace navigation"
        spacing={2}
        sx={{ p: 2, color: "#fff" }}
      >
        <Button
          component={PortalLink}
          href="/"
          aria-label="MyPortal home"
          color="inherit"
          sx={{
            minWidth: 0,
            px: 1,
            gap: 1,
            justifyContent: compact ? "center" : "flex-start",
          }}
        >
          <DashboardOutlined />
          {!compact && "MyPortal"}
        </Button>
        {!compact && (
          <Typography variant="overline" sx={{ px: 1, color: "#c6d4ed" }}>
            Workspace
          </Typography>
        )}
        {(
          [
            ["/dashboard", "Dashboard", DashboardOutlined],
            ["/profile", "My Profile", PersonOutlined],
            ["/settings", "Settings", SettingsOutlined],
            ["/tasks", "My Tasks", ChecklistOutlined],
          ] as const
        ).map(([href, label, Icon]) => (
          <Tooltip key={href} title={compact ? label : ""} placement="right">
            <Button
              component={PortalLink}
              href={href}
              aria-label={label}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setDrawer(false)}
              color="inherit"
              sx={{
                minWidth: 0,
                px: 1,
                gap: 1,
                justifyContent: compact ? "center" : "flex-start",
                bgcolor: pathname === href ? "#2a4268" : undefined,
              }}
            >
              <Icon fontSize="small" />
              {!compact && label}
            </Button>
          </Tooltip>
        ))}
      </Stack>
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh" }}>
      <Box
        component="aside"
        id="desktop-navigation"
        sx={{
          display: { xs: "none", md: "block" },
          width: collapsed ? 76 : 232,
          flexShrink: 0,
          bgcolor: "#152238",
        }}
      >
        {navigation(collapsed)}
      </Box>
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        sx={{ display: { md: "none" } }}
        slotProps={{ paper: { sx: { width: 248, bgcolor: "#152238" } } }}
      >
        {navigation(false)}
      </Drawer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack
          component="header"
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            px: { xs: 2, md: 3 },
            minHeight: 64,
            bgcolor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <IconButton
            aria-label="Open navigation"
            onClick={() => setDrawer(true)}
            sx={{ display: { md: "none" } }}
          >
            <MenuOutlined />
          </IconButton>
          <IconButton
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-controls="desktop-navigation"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
            sx={{ display: { xs: "none", md: "inline-flex" } }}
          >
            <MenuOutlined />
          </IconButton>
          <Typography sx={{ flex: 1, fontWeight: 700 }}>
            MyPortal workspace
          </Typography>
          <Tooltip
            title={
              mode === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            <span>
              <IconButton
                aria-label={
                  mode === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                disabled={mode === undefined}
                onClick={() => setMode(mode === "dark" ? "light" : "dark")}
              >
                <ContrastOutlined />
              </IconButton>
            </span>
          </Tooltip>
          <IconButton
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={Boolean(anchor)}
            aria-controls={anchor ? "workspace-account-menu" : undefined}
            onClick={(event) => setAnchor(event.currentTarget)}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              {Array.from(state.user.name)[0]?.toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
            slotProps={{
              list: {
                id: "workspace-account-menu",
                "aria-label": "Account actions",
              },
            }}
          >
            <MenuItem onClick={() => void logout()} disabled={pending}>
              <LogoutOutlined fontSize="small" sx={{ mr: 1 }} />
              Sign out
            </MenuItem>
          </Menu>
        </Stack>
        <Box
          component="main"
          sx={{ px: { xs: 2, sm: 4 }, py: 4, maxWidth: 1200, mx: "auto" }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box key={state.user.id}>{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}
