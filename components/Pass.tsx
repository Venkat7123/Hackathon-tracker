"use client";

import type { Hackathon } from "@/lib/schema";
import type { Badge } from "@/lib/deadline";
import { daysUntil } from "@/lib/deadline";
import type { TrackStatus } from "@/lib/tracking";
import { formatDate, formatFee, formatRange, MODE_LABEL, placeOf, TYPE_LABEL } from "./format";
import { StatusPicker } from "./StatusPicker";
import { Stamp } from "./Stamp";

type Props = {
  h: Hackathon;
  badges: Badge[];
  today: string;
  status: TrackStatus | undefined;
  onStatus: (s: TrackStatus | null) => void;
  archived?: boolean;
};

type Urgency = "today" | "3d" | "7d" | "later" | "none" | "closed";

function countdown(h: Hackathon, today: string, archived: boolean) {
  if (archived) return { urgency: "closed" as Urgency, big: "Closed", small: h.endDate ? `Ended ${formatDate(h.endDate, today)}` : "Registration closed" };
  if (!h.registrationDeadline) {
    return {
      urgency: "none" as Urgency,
      big: null,
      small: h.startDate ? `No deadline listed. Starts ${formatDate(h.startDate, today)}` : "No deadline listed",
    };
  }
  const d = daysUntil(h.registrationDeadline, today);
  if (d < 0) return { urgency: "closed" as Urgency, big: "Closed", small: "Registration closed" };
  if (d === 0) return { urgency: "today" as Urgency, big: "Today", small: "last day to apply" };
  return {
    urgency: (d <= 3 ? "3d" : d <= 7 ? "7d" : "later") as Urgency,
    big: String(d),
    small: `${d === 1 ? "day" : "days"} left to apply, closes ${formatDate(h.registrationDeadline, today)}`,
  };
}

const STUB_TONE: Record<Urgency, string> = {
  today: "bg-signal-tint text-signal",
  "3d": "bg-signal-tint text-signal",
  "7d": "bg-saffron-tint text-saffron-deep",
  later: "bg-paper text-ink",
  none: "bg-paper text-slate",
  closed: "bg-chalk text-slate",
};

export function Pass({ h, badges, today, status, onStatus, archived = false }: Props) {
  const fee = formatFee(h.fee);
  const when = formatRange(h.startDate, h.endDate, today);
  const where = placeOf(h);
  const c = countdown(h, today, archived);
  const fresh = badges.filter((b) => b.kind === "new" || b.kind === "updated");

  const facts: [string, React.ReactNode][] = [];
  if (where) facts.push(["Where", where]);
  if (when) facts.push(["When", when]);
  facts.push([
    "Fee",
    <span key="fee" className={fee.free ? "font-semibold text-leaf" : undefined}>
      {fee.text}
      {fee.free || !h.fee.notes || h.fee.amount === null ? null : <span className="text-slate"> ({h.fee.notes})</span>}
    </span>,
  ]);
  if (h.teamSize) facts.push(["Team", h.teamSize]);
  if (h.prizes) facts.push(["Prizes", h.prizes]);
  if (h.eligibility) facts.push(["Who", h.eligibility]);

  return (
    <article className="pass" aria-labelledby={`${h.id}-title`}>
      <div className="relative min-w-0 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="rounded-full border border-rule px-2.5 py-0.5 font-medium">{MODE_LABEL[h.mode]}</span>
          <span className="rounded-full border border-rule px-2.5 py-0.5 text-slate">{TYPE_LABEL[h.type]}</span>
          {fresh.map((b) => (
            <span key={b.kind} className="rounded-full bg-stamp-tint px-2.5 py-0.5 font-semibold text-stamp">
              {b.label}
            </span>
          ))}
        </div>

        <h3
          id={`${h.id}-title`}
          className="mt-3 font-display text-[1.5625rem] font-bold leading-[1.1] tracking-[-0.01em] [font-variation-settings:'wdth'_92,'opsz'_36]"
        >
          {h.name}
        </h3>
        <p className="mt-1 text-[15px] text-slate">{h.organizer}</p>

        <dl className="tabular mt-4 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[15px] leading-snug">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-slate">{k}</dt>
              <dd className="min-w-0">{v}</dd>
            </div>
          ))}
        </dl>

        {h.themes.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Themes">
            {h.themes.map((t) => (
              <li key={t} className="rounded-md bg-chalk px-2 py-0.5 text-[13px] text-slate">
                {t}
              </li>
            ))}
          </ul>
        )}

        {status && <Stamp status={status} />}
      </div>

      <div className={`pass-stub flex flex-col gap-4 p-5 sm:p-6 ${STUB_TONE[c.urgency]}`}>
        <div className="flex items-baseline gap-3 sm:block">
          {c.big && (
            <p
              className={`tabular font-display font-extrabold leading-[0.85] tracking-[-0.03em] [font-variation-settings:'wdth'_75,'opsz'_96] ${
                c.big.length > 3 ? "text-[2.75rem]" : "text-[3.8rem]"
              }`}
            >
              {c.big}
            </p>
          )}
          <p className={`text-[14px] leading-snug ${c.big ? "sm:mt-2" : ""} ${c.urgency === "later" ? "text-slate" : ""}`}>{c.small}</p>
        </div>

        <div className="mt-auto flex items-center gap-2 sm:flex-col sm:items-stretch">
          {!archived && (
            <a
              href={h.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-lg bg-saffron px-4 py-2.5 text-center text-[15px] font-semibold text-ink transition-colors hover:bg-[#ff8f26] active:bg-[#f06f00]"
            >
              Register<span className="sr-only"> for {h.name} (opens the organiser&apos;s site)</span>
            </a>
          )}
          <StatusPicker id={h.id} name={h.name} value={status} onChange={onStatus} />
        </div>
        <p className="text-[12px] text-slate">
          Checked {formatDate(h.lastVerified, today)}.{" "}
          <a href={h.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-stamp">
            Source
          </a>
        </p>
      </div>
    </article>
  );
}
