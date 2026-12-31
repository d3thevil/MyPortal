"use client";

import { Stack } from "@mui/material";
import { RegistrationNotice } from "./RegistrationNotice";
import { useAuth } from "@/context/AuthContext";
import { DashboardPanel } from "./DashboardPanel";

export function SessionPanel() {
  const { state } = useAuth();
  if (state.status !== "authenticated") return null;
  const { user } = state;

  return (
    <Stack spacing={3}>
      <RegistrationNotice />
      <DashboardPanel key={user.email} name={user.name} />
    </Stack>
  );
}
