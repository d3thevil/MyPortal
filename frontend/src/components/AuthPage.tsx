import { Suspense } from "react";
import PersonAddRounded from "@mui/icons-material/PersonAddRounded";
import ChecklistRounded from "@mui/icons-material/ChecklistRounded";
import LightModeRounded from "@mui/icons-material/LightModeRounded";
import DescriptionRounded from "@mui/icons-material/DescriptionRounded";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import styles from "./AuthPage.module.css";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AuthForm } from "./AuthForm";
import { AuthStage } from "./AuthStage";
import { PortalLink } from "./PortalLink";
import { RegistrationNotice } from "./RegistrationNotice";

export function AuthPage({ mode }: { mode: "signup" | "login" }) {
  const signup = mode === "signup";

  return (
    <main className={styles.page}>
      <AuthStage>
        <div className={styles.scene}>
          <div className={styles.orbit} />
          <div className={styles.platform} />
          <div className={styles.float}>
            <div className={styles.tile}>
              {signup ? (
                <PersonAddRounded />
              ) : (
                <>
                  <span className={styles.shackle} />
                  <span className={styles.keyhole} />
                </>
              )}
            </div>
          </div>
          <span className={styles.sun}>
            <LightModeRounded />
          </span>
          <span className={styles.tasks}>
            <ChecklistRounded />
          </span>
          <span className={styles.file}>
            <DescriptionRounded />
          </span>
        </div>
        <p>
          {signup ? "Your space." : "Your day."}{" "}
          <span>{signup ? "Your way." : "In sync."}</span>
        </p>
      </AuthStage>
      <div className={styles.panel}>
        <Stack spacing={3} className={styles.content}>
          <Stack spacing={1.25}>
            <div className={styles.brand}>
              <DashboardRounded fontSize="small" /> MyPortal
            </div>
            <h1>
              {signup ? "Create your account" : "Welcome back"}
              <span>.</span>
            </h1>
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
