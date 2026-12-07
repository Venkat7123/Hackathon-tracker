"use client";

import type { Hackathon } from "@/lib/schema";
import type { Badge } from "@/lib/deadline";
import { daysUntil } from "@/lib/deadline";
import type { TeamEntry, TrackStatus } from "@/lib/tracking";
import { formatDate, formatFee, formatRange, placeOf, sourceOf, timeAgo } from "./format";
import { StatusPicker, STATUS_LABEL } from "./StatusPicker";
import { Stamp } from "./Stamp";

type Props = {
  h: Hackathon;
  badges: Badge[];
  today: string;
  status: TrackStatus | undefined;
  /** when the status was set */
  entry?: TeamEntry;
  onStatus: (s: TrackStatus | null) => void;
  archived?: boolean;
};

type Tone = "urgent" | "soon" | "calm" | "muted";

function deadlineInfo(h: Hackathon, today: string, archived: boolean): { tone: Tone; main: string; side: string | null } {
  if (archived) return { tone: "muted", main: "Registration closed", side: null };
  if (!h.registrationDeadline) return { tone: "muted", main: "No deadline listed", side: null };
  const d = daysUntil(h.registrationDeadline, today);
  if (d < 0) return { tone: "muted", main: "Registration closed", side: null };
  if (d === 0) return { tone: "urgent", main: "Registration closes today", side: "Last day" };
  return {
    tone: d <= 3 ? "urgent" : d <= 7 ? "soon" : "calm",
    main: `Register by ${formatDate(h.registrationDeadline, today)}`,
    side: `${d} ${d === 1 ? "day" : "days"} left`,
  };
}

const TONE: Record<Tone, string> = {
  urgent: "bg-signal-tint text-signal",
  soon: "bg-saffron-tint text-saffron-deep",
  calm: "bg-chalk text-ink",
  muted: "bg-chalk text-slate",
};

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="mt-[3px] size-4 shrink-0 text-slate">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const PIN = "M10 17.5s5.5-4.6 5.5-9a5.5 5.5 0 1 0-11 0c0 4.4 5.5 9 5.5 9Zm0-7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z";
// entry-ticket outline with notches; used for the fee so the ₹ sign appears only once (in the amount)
const TICKET = "M3.5 6.5A1.5 1.5 0 0 1 5 5h10a1.5 1.5 0 0 1 1.5 1.5v1.75a1.75 1.75 0 0 0 0 3.5v1.75A1.5 1.5 0 0 1 15 15H5a1.5 1.5 0 0 1-1.5-1.5v-1.75a1.75 1.75 0 0 0 0-3.5V6.5ZM12 5.5v9";
const CAL ="M4 6.5A1.5 1.5 0 0 1 5.5 5h9A1.5 1.5 0 0 1 16 6.5v8a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 14.5v-8ZM4 9h12M7.5 3.5v3M12.5 3.5v3";

export function EventCard({ h, badges, today, status, entry, onStatus, archived = false }: Props) {
  const where = placeOf(h);
  const when = formatRange(h.startDate, h.endDate, today);
  const dl = deadlineInfo(h, today, archived);
  const fee = formatFee(h.fee);
  const src = sourceOf(h);
  const fresh = badges.find((b) => b.kind === "new" || b.kind === "updated");

  return (
    <article
      aria-labelledby={`${h.id}-title`}
      className={`relative flex h-full flex-col rounded-2xl border bg-paper p-5 ${archived ? "border-rule/70" : "border-rule"}`}
    >
      {fresh && (
        <p className="mb-2 w-fit rounded-full bg-stamp-tint px-2.5 py-0.5 text-[12px] font-semibold text-stamp">{fresh.label}</p>
      )}

      <h3
        id={`${h.id}-title`}
        className={`font-display text-[1.375rem] font-bold leading-[1.12] tracking-[-0.01em] [font-variation-settings:'wdth'_92,'opsz'_32] ${
          status ? "pr-24" : ""
        } ${archived ? "text-slate" : ""}`}
      >
        {h.name}
      </h3>

      <ul className="tabular mt-3 space-y-1.5 text-[15px] leading-snug">
        <li className="flex gap-2">
          <Icon d={PIN} />
          <span className="sr-only">Where: </span>
          <span className="min-w-0">{where ?? "Venue not announced"}</span>
        </li>
        <li className="flex flex-wrap gap-x-6 gap-y-1.5">
          <span className="flex gap-2">
            <Icon d={CAL} />
            <span className="sr-only">Event dates: </span>
            <span>{when ?? "Dates not announced"}</span>
          </span>
          <span className="flex gap-2">
            <Icon d={TICKET} />
            <span className="sr-only">Entry fee: </span>
            <span className={fee.free ? "font-semibold text-leaf" : h.fee.amount === null ? "text-slate" : undefined}>
              {fee.free ? "Free entry" : h.fee.amount === null ? "Fee not announced" : fee.text}
            </span>
          </span>
        </li>
      </ul>

      {h.themes.length > 0 && (
        <div className="mt-4">
          <p className="text-[13px] text-slate">Tracks</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {h.themes.map((t) => (
              <li key={t} className="rounded-md border border-rule px-2 py-0.5 text-[13px]">
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-auto pt-4">
        <p className="mb-2 text-[13px] text-slate">
          Found on{" "}
          <a href={src.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">
            {src.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {src.alsoChecked && <span> · details also checked on {src.alsoChecked}</span>}
        </p>
        <p className={`tabular flex items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-[14px] font-semibold ${TONE[dl.tone]}`}>
          <span>{dl.main}</span>
          {dl.side && <span className="shrink-0 font-display text-[1.05rem] font-extrabold [font-variation-settings:'wdth'_85]">{dl.side}</span>}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-3">
        {!archived && (
          <a
            href={h.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-lg bg-saffron px-4 py-2 text-center text-[15px] font-semibold text-ink transition-colors hover:bg-[#ff8f26] active:bg-[#f06f00]"
          >
            Register<span className="sr-only"> for {h.name} (opens the organiser&apos;s site)</span>
          </a>
        )}
        <StatusPicker id={h.id} name={h.name} value={status} onChange={onStatus} />
      </div>

      {status && entry && timeAgo(entry.at) && (
        <p className="tabular mt-2 text-[12px] text-slate">
          Marked {STATUS_LABEL[status]} {timeAgo(entry.at)}
        </p>
      )}

      {status && <Stamp status={status} />}
    </article>
  );
}
