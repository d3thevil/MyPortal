import Alert from "@mui/material/Alert";
import Card from "@mui/material/Card";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AuthForm } from "./AuthForm";
import { PortalLink } from "./PortalLink";

export function AuthPage({
  mode,
  registered,
}: {
  mode: "signup" | "login";
  registered?: boolean;
}) {
  const signup = mode === "signup";

  return (
    <Container component="main" maxWidth="xs" sx={{ py: { xs: 4, sm: 7 } }}>
      <Card sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Stack spacing={3}>
          <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
            {signup ? "Create your account" : "Sign in to MyPortal"}
          </Typography>
          {registered && (
            <Alert severity="success">Account created successfully.</Alert>
          )}
          <AuthForm mode={mode} />
          <Typography variant="body2" color="text.secondary">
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
