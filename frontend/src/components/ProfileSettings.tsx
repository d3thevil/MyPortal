"use client";

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { authError, changePassword, updateProfile } from "@/services/auth";

import { WorkspaceBanner } from "./WorkspaceBanner";
import { MyOrders } from "./MyOrders";
import s from "./Workspace.module.css";
import ui from "./ProfileSettings.module.css";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import EventOutlined from "@mui/icons-material/EventOutlined";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
export function ProfileSettings({ names }: { names: Record<string, string> }) {
  const { state, refresh } = useAuth();
  const [dialog, setDialog] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  if (state.status !== "authenticated") return null;
  const { user } = state;

  async function run(
    action: () => Promise<void>,
    message: string,
    reload = true,
  ) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await action();
      if (reload) await refresh();
      setDialog(false);
      setNotice(message);
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setPending(false);
    }
  }

  function openDialog() {
    setError("");
    setDialog(true);
  }

  function closeDialog() {
    if (pending) return;
    setDialog(false);
    setError("");
  }

  return (
    <Stack spacing={3}>
      <WorkspaceBanner
        label="Account settings"
        title="My Profile"
        visual={
          <span aria-hidden="true">
            {user.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((word) => Array.from(word)[0])
              .join("")
              .toUpperCase()}
          </span>
        }
      >
        <p className={ui.identity}>
          {user.name}
          <span>{user.role === "admin" ? "Administrator" : "User"}</span>
        </p>
        <Button
          className={s.action}
          href="#my-orders"
          startIcon={<ReceiptLongOutlined />}
        >
          My orders
        </Button>
      </WorkspaceBanner>
      {!dialog && error && <Alert severity="error">{error}</Alert>}
      <div className={ui.settings}>
        <section className={s.panel}>
          <Stack spacing={2}>
            <Typography component="h2" variant="h6">
              <PersonOutlined />
              Account information
            </Typography>
            <dl className={ui.details}>
              <div>
                <dt>
                  <EmailOutlined fontSize="small" />
                  Email address
                </dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>
                  <EventOutlined fontSize="small" />
                  Member since
                </dt>
                <dd>
                  {new Date(user.createdAt).toLocaleDateString(undefined, {
                    dateStyle: "long",
                  })}
                </dd>
              </div>
            </dl>
            <Stack
              key={user.name}
              component="form"
              className={ui.nameForm}
              onSubmit={(event) => {
                event.preventDefault();
                const name = String(
                  new FormData(event.currentTarget).get("name") ?? "",
                ).trim();
                if (!name) {
                  setError("Enter your full name.");
                  return;
                }
                void run(() => updateProfile(name), "Profile updated.");
              }}
            >
              <TextField
                name="name"
                label="Full name"
                defaultValue={user.name}
                required
                autoComplete="name"
                slotProps={{ htmlInput: { maxLength: 100 } }}
              />
              <Button type="submit" variant="contained" loading={pending}>
                Save name
              </Button>
            </Stack>
          </Stack>
        </section>
        <section className={`${s.panel} ${ui.security}`}>
          <Stack spacing={2}>
            <Typography component="h2" variant="h6">
              <LockOutlined />
              Security
            </Typography>
            <div className={ui.password}>
              <strong>Password</strong>
              <Typography color="text.secondary">
                Changing your password signs you out on other devices.
              </Typography>
            </div>
          </Stack>
          <Button variant="outlined" disabled={pending} onClick={openDialog}>
            Change password
          </Button>
        </section>
      </div>
      <MyOrders key={user.id} names={names} />
      <Dialog
        slotProps={{ paper: { className: s.dialog } }}
        open={dialog}
        onClose={closeDialog}
        aria-labelledby="profile-dialog-title"
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="profile-dialog-title">Change password</DialogTitle>
        <Stack
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            const current = String(values.get("currentPassword") ?? "");
            const password = String(values.get("password") ?? "");
            const confirmation = String(values.get("confirmPassword") ?? "");
            if (password !== confirmation || password === current) {
              setError(
                "New passwords must match and differ from the current password.",
              );
              return;
            }
            void run(
              () => changePassword(current, password, confirmation),
              "Password changed. Other sessions were signed out.",
              false,
            );
          }}
        >
          <DialogContent>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <Typography color="text.secondary">
                Changing your password signs you out of other sessions.
              </Typography>
              <TextField
                name="currentPassword"
                label="Current password"
                type="password"
                autoComplete="current-password"
                required
                slotProps={{ htmlInput: { maxLength: 128 } }}
              />
              <TextField
                name="password"
                label="New password"
                type="password"
                autoComplete="new-password"
                required
                helperText="Use 8–128 characters."
                slotProps={{ htmlInput: { minLength: 8, maxLength: 128 } }}
              />
              <TextField
                name="confirmPassword"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                required
                slotProps={{ htmlInput: { minLength: 8, maxLength: 128 } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" loading={pending}>
              Change password
            </Button>
          </DialogActions>
        </Stack>
      </Dialog>
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={5000}
        onClose={() => setNotice("")}
      >
        <Alert severity="success" onClose={() => setNotice("")}>
          {notice}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
