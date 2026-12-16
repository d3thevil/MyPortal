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
    <Container component="main" maxWidth="sm" sx={{ py: { xs: 4, sm: 8 } }}>
      <Card sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
        <Stack spacing={3}>
          <Stack spacing={1.25}>
            <Avatar sx={{ bgcolor: "var(--portal-mint)", color: "#153533" }}>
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
            <Link component={PortalLink} href={signup ? "/login" : "/signup"}>
              {signup ? "Sign In" : "Sign Up"}
            </Link>
          </Typography>
        </Stack>
      </Card>
    </Container>
  );
}
