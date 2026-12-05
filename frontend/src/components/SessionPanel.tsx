"use client";

import { Alert, Box, Card, Stack, Typography } from "@mui/material";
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
      <Stack spacing={1}>
        <Typography variant="overline" color="primary.main">
          Dashboard
        </Typography>
        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 750, overflowWrap: "anywhere" }}
        >
          Welcome, {user.name}
        </Typography>
        <Typography color="text.secondary">
          Here’s an overview of your tasks and account.
        </Typography>
      </Stack>
      <TaskOverview key={user.email} />
      <Card sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography component="h2" variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
          Account details
        </Typography>
        <Box
          component="dl"
          sx={{
            m: 0,
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "repeat(3, minmax(0, 1fr))",
            },
          }}
        >
          {[
            ["Full name", user.name],
            ["Email address", user.email],
            [
              "Account created",
              new Date(user.createdAt).toLocaleDateString(undefined, {
                dateStyle: "long",
              }),
            ],
          ].map(([label, value]) => (
            <Box
              key={label}
              sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}
            >
              <Typography component="dt" sx={{ fontWeight: 600 }}>
                {label}
              </Typography>
              <Typography
                component="dd"
                color="text.secondary"
                sx={{ m: 0, overflowWrap: "anywhere" }}
              >
                {value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Card>
    </Stack>
  );
}
