import type { ReactNode } from "react";
import Link from "next/link";

/** Shared frame for the sign-in and sign-up pages: brand, a two-tab switch, the form card. */
export function AuthShell({ mode, children, footer }: { mode: "login" | "signup"; children: ReactNode; footer: ReactNode }) {
  const tab = (href: string, label: string, current: boolean) => (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`flex-1 rounded-lg py-2 text-center text-[15px] font-semibold transition-colors ${
        current ? "bg-paper text-ink shadow-[0_1px_2px_rgba(29,35,64,0.12)]" : "text-slate hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center gap-3">
          <span aria-hidden className="grid size-10 place-items-center rounded-[10px] bg-saffron font-display text-[1.35rem] font-extrabold text-ink">
            H
          </span>
          <div>
            <h1 className="font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.02em] [font-variation-settings:'wdth'_85,'opsz'_72]">
              Hackathon Tracker
            </h1>
            <p className="mt-1 text-[14px] text-slate">Hackathons across India, Tamil Nadu first.</p>
          </div>
        </div>
        <div className="rounded-2xl border border-rule bg-paper p-6 sm:p-7">
          <nav aria-label="Account" className="flex gap-1 rounded-xl bg-chalk p-1">
            {tab("/login", "Sign in", mode === "login")}
            {tab("/signup", "Sign up", mode === "signup")}
          </nav>
          {children}
        </div>
        <div className="mt-4 text-center text-[14px] text-slate">{footer}</div>
      </div>
    </main>
  );
}
