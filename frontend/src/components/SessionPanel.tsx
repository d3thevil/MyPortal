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

export function SessionPanel() {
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
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <Card sx={{ p: 4 }}>
        <Stack spacing={2}>
          <Typography component="h1" variant="h4">
            Dashboard
          </Typography>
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
              <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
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
              <Stack component="dl" spacing={2} sx={{ m: 0 }}>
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
                  <Box key={label}>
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
              </Stack>
              <Button
                variant="contained"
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
