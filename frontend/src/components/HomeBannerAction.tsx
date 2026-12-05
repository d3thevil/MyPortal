"use client";

import ArrowForward from "@mui/icons-material/ArrowForward";
import Button from "@mui/material/Button";
import { useAuth } from "@/context/AuthContext";
import { PortalLink } from "./PortalLink";

export function HomeBannerAction() {
  const { state } = useAuth();
  const signedIn = state.status === "authenticated";

  return (
    <Button
      component={PortalLink}
      href={signedIn ? "/dashboard" : "/signup"}
      variant="contained"
      size="large"
      endIcon={<ArrowForward />}
      sx={{
        bgcolor: "white",
        color: "#322157",
        "&:hover": { bgcolor: "#eee9ff" },
      }}
    >
      {signedIn ? "Go to Dashboard" : "Get Started"}
    </Button>
  );
}
