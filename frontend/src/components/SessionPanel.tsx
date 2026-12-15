"use client";

import { Alert, Stack } from "@mui/material";
import { useAuth } from "@/context/AuthContext";
import { TaskOverview } from "./TaskOverview";

export function SessionPanel({ registered }: { registered: boolean }) {
  const { state } = useAuth();
  if (state.status !== "authenticated") return null;
  const { user } = state;

  return (
    <Stack spacing={3}>
      {registered && (
        <Alert severity="success">Account created successfully.</Alert>
      )}
      <TaskOverview
        key={user.email}
        name={user.name}
        email={user.email}
        createdAt={user.createdAt}
      />
    </Stack>
  );
}
