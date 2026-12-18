"use client";
import {
  Alert,
  Button,
  Container,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { state, refresh } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (state.status === "guest") router.replace("/login");
  }, [state.status, router]);
  if (state.status !== "authenticated")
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
          <div role="status">
            <Typography>Checking your session…</Typography>
            <Skeleton height={64} />
            <Skeleton height={100} />
          </div>
        )}
      </Stack>
    );
  return (
    <Container
      component="main"
      key={state.user.id}
      maxWidth="lg"
      sx={{ py: { xs: 2, sm: 4 } }}
    >
      {children}
    </Container>
  );
}
