import { Suspense } from "react";
import PersonAddRounded from "@mui/icons-material/PersonAddRounded";
import FingerprintRounded from "@mui/icons-material/FingerprintRounded";
import styles from "./AuthPage.module.css";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AuthForm } from "./AuthForm";
import { AuthStage } from "./AuthStage";
import theme from "./ToolHero.module.css";
import { PortalLink } from "./PortalLink";
import { RegistrationNotice } from "./RegistrationNotice";

export function AuthPage({ mode }: { mode: "signup" | "login" }) {
  const signup = mode === "signup";

  return (
    <main className={`${styles.page} ${theme.sky}`} data-mode={mode}>
      <AuthStage>
        <p>
          {signup ? "Your space." : "Your day."}{" "}
          <span>{signup ? "Your way." : "One portal."}</span>
        </p>
        <div className={styles.scene}>
          <div className={styles.orbit} />
          <div className={styles.float}>
            <div className={styles.back} />
            <div className={styles.middle} />
            <div className={styles.tile}>
              {signup ? <PersonAddRounded /> : <FingerprintRounded />}
              <div className={styles.lines}>
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
          <span />
          <span />
          <span />
        </div>
      </AuthStage>
      <div className={styles.panel}>
        <Stack spacing={3} className={styles.content}>
          <Stack spacing={1.25}>
            <h1>
              {signup ? "Create your " : "Welcome "}
              <span>{signup ? "account." : "back."}</span>
            </h1>
            <Typography color="text.secondary">
              {signup
                ? "Set up your MyPortal profile."
                : "Sign in to open your dashboard."}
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
            sx={{
              textAlign: "center",
              borderTop: 1,
              borderColor: "divider",
              pt: 2.5,
            }}
          >
            {signup ? "Already have an account? " : "New to MyPortal? "}
            <Link component={PortalLink} href={signup ? "/login" : "/signup"}>
              {signup ? "Sign In" : "Sign Up"}
            </Link>
          </Typography>
        </Stack>
      </div>
    </main>
  );
}
