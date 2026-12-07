"use client";

import { useState, type FormEvent } from "react";
import { safeNext } from "@/lib/auth/session";

export const inputCls =
  "mt-1.5 w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-[15px] placeholder:text-slate/70 hover:border-ink/30";
export const primaryBtn =
  "w-full rounded-lg bg-saffron px-4 py-2.5 text-[15px] font-semibold text-ink transition-colors hover:bg-[#ff8f26] active:bg-[#f06f00] disabled:opacity-60";

/** Sign in (POST /api/session) or sign up (POST /api/account); both set the session cookie on success. */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signup = mode === "signup";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = form.get("name");
    const password = form.get("password");
    if (signup && password !== form.get("confirm")) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(signup ? "/api/account" : "/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signup ? { name, password } : { username: name, password }),
      });
      if (res.ok) {
        window.location.assign(safeNext(new URLSearchParams(window.location.search).get("next")));
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? (signup ? "Couldn't create the account. Try again." : "Couldn't sign in. Try again."));
    } catch {
      setError("Can't reach the server. Check your connection.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-4">
      <label className="block text-[14px] font-medium">
        {signup ? "Your name or team name" : "Name or team name"}
        <input
          name="name"
          required
          minLength={2}
          maxLength={24}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={signup ? "e.g. venkat or code-crew" : undefined}
          className={inputCls}
        />
      </label>
      <label className="block text-[14px] font-medium">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={signup ? 8 : undefined}
          autoComplete={signup ? "new-password" : "current-password"}
          placeholder={signup ? "At least 8 characters" : undefined}
          className={inputCls}
        />
      </label>
      {signup && (
        <label className="block text-[14px] font-medium">
          Password again
          <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
        </label>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-signal-tint px-3 py-2 text-[14px] font-medium text-signal">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={primaryBtn}>
        {busy ? (signup ? "Creating…" : "Signing in…") : signup ? "Create account" : "Sign in"}
      </button>
      <p className="text-[13px] text-slate">
        {signup
          ? "To share one list with friends, sign up with a team name and give them the name and password."
          : "You stay signed in on this device until you sign out."}
      </p>
    </form>
  );
}
