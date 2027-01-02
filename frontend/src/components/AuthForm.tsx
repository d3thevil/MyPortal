"use client";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useEffect, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { authError, registerAccount, requestSignupCode } from "@/services/auth";
import { useAuth } from "@/context/AuthContext";

function PasswordField({
  name,
  label,
  isNew,
  error,
}: {
  name: string;
  label: string;
  isNew: boolean;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      id={name}
      name={name}
      label={label}
      type={visible ? "text" : "password"}
      autoComplete={isNew ? "new-password" : "current-password"}
      required
      error={Boolean(error)}
      helperText={
        error ??
        (isNew && name === "password"
          ? "Use at least 8 characters."
          : undefined)
      }
      slotProps={{
        htmlInput: isNew ? { minLength: 8, maxLength: 128 } : undefined,
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlined fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                type="button"
                edge="end"
                aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

type Field = "name" | "email" | "password" | "confirmPassword";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const signup = mode === "signup";
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const router = useRouter();
  const { signIn } = useAuth();
  const [destination, setDestination] = useState("");
  const [editing, setEditing] = useState(false);
  const verifying = Boolean(destination) && !editing;
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    if (!seconds) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  async function sendCode(email: string) {
    setSending(true);
    setFailure("");
    try {
      await requestSignupCode(email);
      setDestination(email);
      setEditing(false);
      setCode("");
      setSeconds(60);
    } catch (error) {
      setFailure(authError(error));
    } finally {
      setSending(false);
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || sending) return;
    setFailure("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const nextErrors: Partial<Record<Field, string>> = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirmation = String(data.get("confirmPassword") ?? "");

    if (signup && (!name || name.length > 100))
      nextErrors.name = "Enter a name of 1–100 characters.";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";
    else if (signup && (password.length < 8 || password.length > 128))
      nextErrors.password = "Use a password of 8–128 characters.";
    if (signup && !confirmation)
      nextErrors.confirmPassword = "Confirm your password.";
    else if (signup && confirmation !== password)
      nextErrors.confirmPassword = "Passwords do not match.";

    const firstError = Object.keys(nextErrors)[0];
    setErrors(nextErrors);
    if (firstError) {
      const input = form.elements.namedItem(firstError);
      if (input instanceof HTMLInputElement) input.focus();
      return;
    }
    if (signup && !verifying) {
      if (destination.toLowerCase() === email.toLowerCase()) {
        setEditing(false);
        return;
      }
      return sendCode(email);
    }
    if (signup && code.length !== 6) {
      setFailure("Enter the six-digit verification code.");
      return;
    }
    const accountEmail = destination || email;
    setPending(true);
    try {
      if (signup) {
        await registerAccount({
          name,
          email: accountEmail,
          code,
          password,
          confirmPassword: confirmation,
        });
      }
      try {
        await signIn(accountEmail, password);
      } catch (error) {
        if (!signup) throw error;
        form.reset();
        router.replace("/login?registered=1");
        return;
      }
      form.reset();
      router.replace(signup ? "/dashboard?registered=1" : "/dashboard");
    } catch (error) {
      setFailure(authError(error));
      setPending(false);
    }
  }

  return (
    <Stack
      component="form"
      method="post"
      noValidate
      onSubmit={handleSubmit}
      onChange={() => {
        setFailure("");
      }}
      aria-busy={pending || sending}
      spacing={2.5}
    >
      <Stack
        spacing={2.5}
        sx={{ display: verifying ? "none" : "flex" }}
        inert={sending || undefined}
      >
        {signup && (
          <TextField
            id="name"
            name="name"
            label="Full name"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlined fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
            autoComplete="name"
            required
            error={Boolean(errors.name)}
            helperText={errors.name}
          />
        )}
        <TextField
          id="email"
          name="email"
          label="Email address"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <EmailOutlined fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          type="email"
          autoComplete="email"
          required
          error={Boolean(errors.email)}
          helperText={errors.email}
        />
        <PasswordField
          name="password"
          label="Password"
          isNew={signup}
          error={errors.password}
        />
        {signup && (
          <PasswordField
            name="confirmPassword"
            label="Confirm password"
            isNew
            error={errors.confirmPassword}
          />
        )}
      </Stack>
      {verifying && (
        <>
          <Alert
            severity="info"
            role="status"
            sx={{ overflowWrap: "anywhere" }}
          >
            Enter the code sent to <strong>{destination}</strong>. It expires in
            5 minutes. You have 5 attempts.
          </Alert>
          <TextField
            autoFocus
            required
            label="6-digit verification code"
            autoComplete="one-time-code"
            value={code}
            disabled={pending || sending}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 6 } }}
          />
        </>
      )}
      {failure && <Alert severity="error">{failure}</Alert>}
      <Button
        type="submit"
        variant="contained"
        size="large"
        loading={pending || (sending && !verifying)}
        disabled={sending || (verifying && code.length !== 6)}
        endIcon={<ArrowForwardRounded />}
      >
        {verifying
          ? "Verify & create account"
          : editing
            ? "Continue"
            : signup
              ? "Send verification code"
              : "Sign In"}
      </Button>
      {verifying && (
        <Stack
          direction="row"
          sx={{ justifyContent: "space-between", flexWrap: "wrap" }}
        >
          <Button
            type="button"
            disabled={pending || sending}
            onClick={() => {
              setEditing(true);
              setCode("");
              setFailure("");
            }}
          >
            Edit details
          </Button>
          <Button
            type="button"
            loading={sending}
            disabled={pending || seconds > 0}
            onClick={() => void sendCode(destination)}
          >
            {seconds ? `Resend in ${seconds}s` : "Resend code"}
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
