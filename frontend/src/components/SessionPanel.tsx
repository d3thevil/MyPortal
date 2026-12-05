"use client";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authError } from "@/services/auth";
import { useAuth } from "@/context/AuthContext";

export function SessionPanel({ registered }: { registered: boolean }) {
  const router = useRouter();
  const { state, refresh, signOut } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (state.status === "guest" && !pending) router.replace("/login");
  }, [state.status, pending, router]);

  async function handleLogout() {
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

  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Stack spacing={1} sx={{ mb: 3 }}>
        <Typography variant="overline" color="primary.main">
          My account
        </Typography>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 750 }}>
          Profile dashboard
        </Typography>
        <Typography color="text.secondary">
          View your account details and manage your session.
        </Typography>
      </Stack>
      <Card sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3 }}>
        <Stack spacing={3}>
          {error && <Alert severity="error">{error}</Alert>}
          {(state.status === "loading" || state.status === "guest") && (
            <CircularProgress aria-label="Checking session" />
          )}
          {state.status === "error" && (
            <>
              <Alert severity="error">Could not check your session.</Alert>
              <Button onClick={() => void refresh()}>Try again</Button>
            </>
          )}
          {state.status === "authenticated" && (
            <>
              {registered && (
                <Alert severity="success">Account created successfully.</Alert>
              )}
              <Stack
                direction="row"
                spacing={2}
                sx={{
                  alignItems: "center",
                  bgcolor: "#f0ebff",
                  p: 2,
                  borderRadius: 2,
                }}
              >
                <Avatar aria-hidden="true" sx={{ bgcolor: "primary.main" }}>
                  {Array.from(state.user.name)[0]?.toUpperCase()}
                </Avatar>
                <Typography
                  component="h2"
                  variant="h6"
                  sx={{ overflowWrap: "anywhere" }}
                >
                  Welcome, {state.user.name}
                </Typography>
              </Stack>
              <Box
                component="dl"
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 2,
                  m: 0,
                }}
              >
                {[
                  ["Full name", state.user.name],
                  ["Email address", state.user.email],
                  [
                    "Account created",
                    new Date(state.user.createdAt).toLocaleDateString(
                      undefined,
                      { dateStyle: "long" },
                    ),
                  ],
                ].map(([label, value]) => (
                  <Box
                    key={label}
                    sx={{
                      border: 1,
                      borderColor: "divider",
                      borderRadius: 2,
                      p: 2,
                    }}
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
              <Button
                variant="outlined"
                sx={{ alignSelf: "flex-start" }}
                loading={pending}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </>
          )}
        </Stack>
      </Card>
    </Container>
  );
}
