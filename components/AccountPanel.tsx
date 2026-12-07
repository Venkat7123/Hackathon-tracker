"use client";

import { useState, type FormEvent } from "react";
import { useTracking } from "@/lib/tracking";
import { inputCls } from "./LoginForm";
import { signOut } from "./AccountMenu";

type Note = { tone: "ok" | "bad"; text: string } | null;

export function AccountPanel() {
  const { me } = useTracking();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const f = new FormData(formEl);
    if (f.get("next") !== f.get("confirm")) return setNote({ tone: "bad", text: "The new passwords don't match." });
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current: f.get("current"), next: f.get("next") }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        formEl.reset();
        setNote({ tone: "ok", text: "Password changed. Anyone else who uses this account needs the new one." });
      } else setNote({ tone: "bad", text: data.error ?? "Couldn't change the password." });
    } catch {
      setNote({ tone: "bad", text: "Can't reach the server. Check your connection." });
    }
    setBusy(false);
  }

  return (
    <div className="mt-6 space-y-5">
      <section className="rounded-2xl border border-rule bg-paper p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-display text-[17px] font-bold uppercase text-paper">
            {me ? me[0] : "·"}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] text-slate">Signed in as</p>
            <p className="truncate font-display text-[1.25rem] font-bold">{me ?? "…"}</p>
          </div>
        </div>
        <p className="mt-4 text-[15px] text-slate">
          Everyone who signs in as <span className="font-semibold text-ink">{me ?? "this account"}</span> sees and changes the same list. To share it with friends, give them the name and password.
        </p>
        <button type="button" onClick={signOut} className="mt-4 rounded-lg border border-rule px-4 py-2 text-[15px] font-medium hover:border-ink/40">
          Sign out of this device
        </button>
      </section>

      <section className="rounded-2xl border border-rule bg-paper p-5 sm:p-6">
        <h2 className="mb-3 font-display text-[1.25rem] font-bold">Change password</h2>
        <form onSubmit={onSubmit} className="space-y-3.5">
          <label className="block text-[14px] font-medium">
            Current password
            <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
          </label>
          <label className="block text-[14px] font-medium">
            New password
            <input name="next" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
          </label>
          <label className="block text-[14px] font-medium">
            New password again
            <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
          </label>
          {note && (
            <p
              role={note.tone === "bad" ? "alert" : "status"}
              className={`rounded-lg px-3 py-2 text-[14px] font-medium ${note.tone === "ok" ? "bg-leaf-tint text-leaf" : "bg-signal-tint text-signal"}`}
            >
              {note.text}
            </p>
          )}
          <button type="submit" disabled={busy} className="rounded-lg bg-ink px-4 py-2.5 text-[15px] font-semibold text-paper disabled:opacity-60">
            {busy ? "Saving…" : "Change password"}
          </button>
        </form>
      </section>
    </div>
  );
}
