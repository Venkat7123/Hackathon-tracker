import type { Metadata } from "next";
import Link from "next/link";
import { AccountPanel } from "@/components/AccountPanel";

export const metadata: Metadata = { title: "Account · Hackathon Tracker" };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-[560px] px-4 pb-20 pt-5 sm:px-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate hover:text-ink">
        <svg aria-hidden viewBox="0 0 20 20" className="size-4">
          <path d="M12 4.5 6.5 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to events
      </Link>
      <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-none tracking-[-0.02em] [font-variation-settings:'wdth'_85,'opsz'_72]">
        Account
      </h1>
      <AccountPanel />
    </div>
  );
}
