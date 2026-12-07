"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export async function signOut() {
  try {
    await fetch("/api/session", { method: "DELETE" });
  } finally {
    // Full reload on purpose: drops every cached view from the signed-in session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }
}

/** Signed-in account initial; opens a small menu with Account and Sign out. */
export function AccountMenu({ me }: { me: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper py-1 pl-1 pr-3 text-[15px] font-medium hover:border-ink/40"
      >
        <span aria-hidden className="grid size-7 place-items-center rounded-full bg-ink font-display text-[14px] font-bold uppercase text-paper">
          {me ? me[0] : "·"}
        </span>
        <span className="max-w-[12ch] truncate">{me ?? "Account"}</span>
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 text-slate">
          <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-rule bg-paper py-1 shadow-[0_8px_24px_rgba(29,35,64,0.12)]">
          {me && <p className="border-b border-rule px-4 pb-2 pt-1.5 text-[13px] text-slate">Signed in as <span className="font-semibold text-ink">{me}</span></p>}
          <Link role="menuitem" href="/account" className="block px-4 py-2 text-[15px] hover:bg-chalk" onClick={() => setOpen(false)}>
            Account and password
          </Link>
          <button role="menuitem" type="button" onClick={signOut} className="block w-full px-4 py-2 text-left text-[15px] hover:bg-chalk">
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
