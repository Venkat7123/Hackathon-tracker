import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { AuthForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Sign up · Hackathon Tracker" };

export default function SignupPage() {
  return (
    <AuthShell
      mode="signup"
      footer={
        <>
          Your team already has an account?{" "}
          <Link href="/login" className="font-semibold text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">
            Sign in with it
          </Link>
        </>
      }
    >
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
