import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { AuthForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Sign in · Hackathon Tracker" };

export default function LoginPage() {
  return (
    <AuthShell
      mode="login"
      footer={
        <>
          New here?{" "}
          <Link href="/signup" className="font-semibold text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">
            Create an account
          </Link>
        </>
      }
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}
