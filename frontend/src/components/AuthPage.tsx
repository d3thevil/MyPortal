import { Suspense } from "react";
import LockOutlined from "@mui/icons-material/LockOutlined";
import Avatar from "@mui/material/Avatar";
import Card from "@mui/material/Card";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AuthForm } from "./AuthForm";
import { PortalLink } from "./PortalLink";
import { RegistrationNotice } from "./RegistrationNotice";

export function AuthPage({ mode }: { mode: "signup" | "login" }) {
  const signup = mode === "signup";

  return (
    <Container component="main" maxWidth="sm" sx={{ py: { xs: 2, sm: 8 } }}>
      <Card sx={{ p: { xs: 2.5, sm: 5 }, borderRadius: 3 }}>
        <Stack spacing={3}>
          <Stack spacing={1.25}>
            <Avatar sx={{ bgcolor: "#eee9ff", color: "primary.main" }}>
              <LockOutlined />
            </Avatar>
            <Typography component="h1" variant="h4" sx={{ fontWeight: 750 }}>
              {signup ? "Create your account" : "Welcome back"}
            </Typography>
            <Typography color="text.secondary">
              {signup
                ? "Enter your details to set up your MyPortal profile."
                : "Sign in with your email to open your dashboard."}
            </Typography>
          </Stack>
          {!signup && (
            <Suspense fallback={null}>
              <RegistrationNotice />
            </Suspense>
          )}
          <AuthForm mode={mode} />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ borderTop: 1, borderColor: "divider", pt: 2.5 }}
          >
            {signup ? "Already have an account? " : "New to MyPortal? "}
            <Link
              sx={{
                display: { xs: "inline-flex", sm: "inline" },
                alignItems: "center",
                minHeight: 44,
              }}
              component={PortalLink}
              href={signup ? "/login" : "/signup"}
            >
              {signup ? "Sign In" : "Sign Up"}
            </Link>
          </Typography>
        </Stack>
      </Card>
    </Container>
  );
}
