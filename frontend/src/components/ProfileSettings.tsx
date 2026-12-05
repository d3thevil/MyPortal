"use client";

import {
  Alert,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { authError, changePassword, updateProfile } from "@/services/auth";

export function ProfileSettings({
  section,
}: {
  section: "profile" | "settings";
}) {
  const { state, refresh } = useAuth();
  const { mode, setMode } = useColorScheme();
  const [dialog, setDialog] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  if (state.status !== "authenticated") return null;
  const { user } = state;
  const profile = section === "profile";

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
    <Stack spacing={3} sx={{ maxWidth: 760 }}>
      <Typography component="h1" variant="h4" sx={{ fontWeight: 750 }}>
        {profile ? "My Profile" : "Settings"}
      </Typography>
      {!dialog && error && <Alert severity="error">{error}</Alert>}
      <Card sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Typography component="h2" variant="h6">
            Account information
          </Typography>
          <Typography color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
            {user.email} · {user.role === "admin" ? "Administrator" : "User"}
          </Typography>
          <Typography color="text.secondary">
            Joined{" "}
            {new Date(user.createdAt).toLocaleDateString(undefined, {
              dateStyle: "long",
            })}
          </Typography>
          {profile ? (
            <Stack
              key={user.name}
              component="form"
              spacing={2}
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
              <Button
                type="submit"
                variant="contained"
                loading={pending}
                sx={{ alignSelf: "flex-start" }}
              >
                Save name
              </Button>
            </Stack>
          ) : (
            <Typography>{user.name}</Typography>
          )}
        </Stack>
      </Card>
      {!profile && (
        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
            <Typography component="h2" variant="h6">
              Appearance
            </Typography>
            <Typography color="text.secondary">
              Your preference is saved in this browser.
            </Typography>
            <ToggleButtonGroup
              exclusive
              value={mode ?? null}
              aria-label="Color theme"
              onChange={(_, value: unknown) => {
                if (value === "light" || value === "dark") setMode(value);
              }}
            >
              <ToggleButton value="light">Light</ToggleButton>
              <ToggleButton value="dark">Dark</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </Card>
      )}
      <Card sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
          <Typography component="h2" variant="h6">
            Security
          </Typography>
          <Button variant="outlined" disabled={pending} onClick={openDialog}>
            Change password
          </Button>
        </Stack>
      </Card>
      <Dialog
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
                helperText="Use 12–128 characters."
                slotProps={{ htmlInput: { minLength: 12, maxLength: 128 } }}
              />
              <TextField
                name="confirmPassword"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                required
                slotProps={{ htmlInput: { minLength: 12, maxLength: 128 } }}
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
