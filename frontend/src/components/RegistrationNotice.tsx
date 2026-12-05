"use client";

import Alert from "@mui/material/Alert";
import { useSearchParams } from "next/navigation";

export function RegistrationNotice() {
  const registered = useSearchParams().getAll("registered");
  if (registered.length !== 1 || registered[0] !== "1") return null;

  return <Alert severity="success">Account created successfully.</Alert>;
}
