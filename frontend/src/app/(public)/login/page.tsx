import type { Metadata } from "next";
import { AuthPage } from "@/components/AuthPage";

export const metadata: Metadata = { title: "Sign In | MyPortal" };

export default function LoginPage() {
  return <AuthPage mode="login" />;
}
