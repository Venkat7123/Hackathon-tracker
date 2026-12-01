"use client";

import type { TrackStatus } from "@/lib/tracking";

export const STATUS_LABEL: Record<TrackStatus, string> = {
  interested: "Interested",
  registered: "Registered",
  submitted: "Submitted",
  "not-going": "Not going",
};

type Props = {
  id: string;
  name: string;
  value: TrackStatus | undefined;
  onChange: (s: TrackStatus | null) => void;
};

/** Native select: fully accessible and good on mobile; styled to sit beside the Register button. */
export function StatusPicker({ id, name, value, onChange }: Props) {
  return (
    <label className="relative flex-1">
      <span className="sr-only">Track {name}</span>
      <select
        id={`track-${id}`}
        value={value ?? ""}
        onChange={(e) => onChange((e.target.value || null) as TrackStatus | null)}
        className="w-full cursor-pointer appearance-none rounded-lg border border-ink/15 bg-paper py-2.5 pl-4 pr-9 text-[15px] font-medium text-ink hover:border-ink/40"
      >
        <option value="">{value ? "Stop tracking" : "Track"}</option>
        {(Object.keys(STATUS_LABEL) as TrackStatus[]).map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-3.5 top-1/2 size-3 -translate-y-1/2 text-slate">
        <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
