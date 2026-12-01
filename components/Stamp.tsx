import type { TrackStatus } from "@/lib/tracking";
import { STATUS_LABEL } from "./StatusPicker";

const TONE: Record<TrackStatus, string> = {
  interested: "text-saffron-deep",
  registered: "text-stamp",
  submitted: "text-leaf",
  "not-going": "text-slate",
};

/** Ink stamp pressed onto the pass when the user tracks it. key forces the animation to replay on change. */
export function Stamp({ status }: { status: TrackStatus }) {
  return (
    <div
      key={status}
      aria-hidden
      className={`stamp pointer-events-none absolute right-4 top-4 rounded-md border-[2.5px] border-current p-[3px] sm:right-6 sm:top-5 ${TONE[status]}`}
    >
      <div className="rounded-[3px] border border-current px-2.5 py-1 font-display text-[15px] font-extrabold uppercase tracking-[0.08em] [font-variation-settings:'wdth'_80]">
        {STATUS_LABEL[status]}
      </div>
    </div>
  );
}
