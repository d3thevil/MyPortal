"use client";

import { Alert, Stack } from "@mui/material";
import { useAuth } from "@/context/AuthContext";
import { DashboardPanel } from "./DashboardPanel";

export function SessionPanel({ registered }: { registered: boolean }) {
  const { state } = useAuth();
  if (state.status !== "authenticated") return null;
  const { user } = state;

  return (
    <Stack spacing={3}>
      {registered && (
        <Alert severity="success">Account created successfully.</Alert>
      )}
      <DashboardPanel key={user.email} name={user.name} />
    </Stack>
  );
}
