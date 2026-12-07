"use client";

import { useId, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { ChangelogEntry, Hackathon } from "@/lib/schema";
import { getBadges, todayIST } from "@/lib/deadline";
import { applyFilters, EMPTY_FILTERS, type Filters } from "@/lib/filters";
import { getTier, isArchived, sortHackathons, type Tier } from "@/lib/sort";
import { useTracking } from "@/lib/tracking";
import { AccountMenu } from "./AccountMenu";
import { FilterPanel } from "./FilterPanel";
import { formatDate } from "./format";
import { EventCard } from "./EventCard";

type Props = {
  hackathons: Hackathon[];
  changelog: ChangelogEntry[];
  /** latest lastVerified in the data; used as "today" for the server render */
  dataDate: string;
  page: "home" | "archived";
};

const TIERS: { tier: Tier; title: string; note: string; marker: string }[] = [
  { tier: 1, title: "In Tamil Nadu", note: "In person or hybrid, so you can be there.", marker: "bg-saffron text-ink" },
  { tier: 2, title: "Online, from anywhere", note: "Take part from your own campus or home.", marker: "bg-stamp text-paper" },
  { tier: 3, title: "Elsewhere in India", note: "In person or hybrid, in other states.", marker: "bg-slate text-paper" },
];

const noopSubscribe = () => () => {};

function countActive(f: Filters) {
  return (f.query.trim() ? 1 : 0) + f.modes.length + f.types.length + (f.fee !== "any" ? 1 : 0) + f.states.length + (f.deadlineWithinDays !== null ? 1 : 0);
}

export function Tracker({ hackathons, changelog, dataDate, page }: Props) {
  // Server render uses the data date; the browser switches to the real IST date after hydration.
  const today = useSyncExternalStore(noopSubscribe, () => todayIST(), () => dataDate);
  const { statuses, entries, me, error, setStatus, ready } = useTracking();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [onlyInterested, setOnlyInterested] = useState(false);
  const filtersId = useId();

  // "Not going" moves an event to the archive, even while its registration is still open.
  const skipped = (h: Hackathon) => ready && statuses[h.id] === "not-going";
  const active = hackathons.filter((h) => !isArchived(h, today) && !skipped(h));
  const notGoing = hackathons.filter((h) => !isArchived(h, today) && skipped(h));
  const past = hackathons.filter((h) => isArchived(h, today)).sort((a, b) => (b.endDate ?? "").localeCompare(a.endDate ?? ""));
  const states = useMemo(() => [...new Set(hackathons.map((h) => h.state).filter((s): s is string => !!s))].sort(), [hackathons]);

  const onArchive = page === "archived";
  const isInterested = (h: Hackathon) => ready && statuses[h.id] === "interested";
  const interestedCount = active.filter(isInterested).length;
  const showInterested = onlyInterested && !onArchive;
  const shownActive = sortHackathons(applyFilters(showInterested ? active.filter(isInterested) : active, filters, today));
  const shownNotGoing = sortHackathons(applyFilters(notGoing, filters, today));
  const shownPast = applyFilters(past, filters, today);
  const shownCount = onArchive ? shownNotGoing.length + shownPast.length : shownActive.length;
  const baseCount = onArchive ? notGoing.length + past.length : active.length;
  const activeCount = countActive(filters);
  const groups = TIERS.map((t) => ({ ...t, items: shownActive.filter((h) => getTier(h) === t.tier) }));

  const renderCard = (h: Hackathon, isPast: boolean) => (
    <li key={h.id}>
      <EventCard
        h={h}
        today={today}
        badges={getBadges(h, changelog, today)}
        status={ready ? statuses[h.id] : undefined}
        entry={ready ? entries[h.id] : undefined}
        onStatus={(s) => setStatus(h.id, s)}
        archived={isPast}
      />
    </li>
  );

  const navItem = (href: string, label: string, count: number, current: boolean) => (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex items-baseline gap-1.5 rounded-full px-3.5 py-1.5 text-[15px] font-medium transition-colors ${
        current ? "bg-ink text-paper" : "text-ink hover:bg-ink/[0.06]"
      }`}
    >
      {label}
      <span className={`tabular text-[13px] ${current ? "text-paper/70" : "text-slate"}`}>{count}</span>
    </Link>
  );

  const chipCount = activeCount - (filters.query.trim() ? 1 : 0);

  return (
    <div className="mx-auto max-w-[1440px] pb-20 pl-4 pr-6 sm:pl-8 sm:pr-12 lg:pl-12 lg:pr-20">
      <header className="pt-4 sm:pt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-0.5">
            <Link href="/" className="inline-block">
              <h1 className="font-display text-[1.75rem] font-extrabold leading-none tracking-[-0.02em] [font-variation-settings:'wdth'_85,'opsz'_72] sm:text-[2rem]">
                Hackathon Tracker
              </h1>
            </Link>
            <p className="text-[14px] text-slate">Across India. Tamil Nadu first, then online, then other states.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <nav aria-label="Lists" className="flex flex-wrap gap-1">
              {navItem("/", "Open", active.length, !onArchive)}
              {navItem("/archived", "Archive", notGoing.length + past.length, onArchive)}
            </nav>
            <AccountMenu me={me} />
          </div>
        </div>

        <div className="mt-3.5 flex gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search events</span>
            <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate">
              <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              placeholder="Search hackathons, colleges, cities, tracks"
              className="w-full min-w-0 rounded-xl border border-rule bg-paper py-2.5 pl-11 pr-4 text-[15px] placeholder:text-slate/80 hover:border-ink/30"
            />
          </label>
          {!onArchive && (
            <button
              type="button"
              onClick={() => setOnlyInterested((v) => !v)}
              aria-pressed={showInterested}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[15px] font-medium transition-colors sm:px-4 ${
                showInterested ? "border-saffron-deep bg-saffron-tint text-saffron-deep" : "border-rule bg-paper text-ink hover:border-ink/40"
              }`}
            >
              <svg aria-hidden viewBox="0 0 20 20" className="size-4">
                <path
                  d="M10 16.5s-6-3.6-6-8A3.5 3.5 0 0 1 10 6a3.5 3.5 0 0 1 6 2.5c0 4.4-6 8-6 8Z"
                  fill={showInterested ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="hidden sm:inline">Interested</span>
              <span className="tabular text-[13px] opacity-75">{interestedCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 text-[15px] font-medium transition-colors ${
              filtersOpen ? "border-ink bg-ink text-paper" : "border-rule bg-paper text-ink hover:border-ink/40"
            }`}
          >
            <svg aria-hidden viewBox="0 0 20 20" className="size-4">
              <path d="M3 5h14M6 10h8M8.5 15h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Filters
            {chipCount > 0 && (
              <span className={`tabular grid min-w-5 place-items-center rounded-full px-1.5 text-[12px] font-semibold ${filtersOpen ? "bg-saffron text-ink" : "bg-ink text-paper"}`}>
                {chipCount}
              </span>
            )}
          </button>
        </div>
        {filtersOpen && (
          <div id={filtersId} className="mt-3 rounded-2xl border border-rule bg-paper p-5 sm:p-6">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              states={states}
              activeCount={chipCount}
              onClear={() => setFilters({ ...EMPTY_FILTERS, query: filters.query })}
              resultCount={shownCount}
              onDone={() => setFiltersOpen(false)}
            />
          </div>
        )}
        <p className="tabular mt-2 text-[12px] text-slate">Event details last checked {formatDate(dataDate, today)}.</p>
        {error && (
          <p role="status" className="mt-2 rounded-lg bg-signal-tint px-3 py-2 text-[14px] font-medium text-signal">
            {error}
          </p>
        )}
      </header>

      <div className="mt-7">
        <main>
          {showInterested && interestedCount === 0 ? (
            <Empty
              title="No interested events yet"
              body="Choose Interested in Track on any event and it will show up here for everyone on this account."
              action={{ label: "Show all events", onClick: () => setOnlyInterested(false) }}
            />
          ) : shownCount === 0 ? (
            baseCount === 0 ? (
              <Empty
                title={onArchive ? "Nothing in the archive yet" : "No open events right now"}
                body={onArchive ? "Events you mark as Not going, and events whose registration has closed, show up here." : "Check back tomorrow. The list is updated every morning."}
              />
            ) : (
              <Empty
                title="Nothing matches these filters"
                body={`Clear the filters to see all ${baseCount} events.`}
                action={{ label: "Clear filters", onClick: () => setFilters(EMPTY_FILTERS) }}
              />
            )
          ) : onArchive ? (
            <div className="space-y-11">
              {shownNotGoing.length > 0 && (
                <section aria-labelledby="not-going">
                  <SectionHead id="not-going" title="Not going" note="Still open, but you chose to skip these. Change Track to bring one back." count={shownNotGoing.length} />
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{shownNotGoing.map((h) => renderCard(h, false))}</ul>
                </section>
              )}
              {shownPast.length > 0 && (
                <section aria-labelledby="past-title">
                  <SectionHead id="past-title" title="Past and closed" note="Registration is over for all of these." count={shownPast.length} />
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{shownPast.map((h) => renderCard(h, true))}</ul>
                </section>
              )}
            </div>
          ) : (
            <div className="space-y-11">
              {groups.map((g) =>
                g.items.length === 0 ? null : (
                  <section key={g.tier} aria-labelledby={`tier-${g.tier}`}>
                    <SectionHead id={`tier-${g.tier}`} title={g.title} note={g.note} count={g.items.length} marker={{ n: g.tier, cls: g.marker }} />
                    <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{g.items.map((h) => renderCard(h, false))}</ul>
                  </section>
                ),
              )}
            </div>
          )}
        </main>
      </div>

    </div>
  );
}

function SectionHead({ id, title, note, count, marker }: { id: string; title: string; note: string; count: number; marker?: { n: number; cls: string } }) {
  return (
    <div className="flex items-start gap-3.5 border-b border-ink/80 pb-3">
      {marker && (
        <span aria-hidden className={`tabular mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg font-display text-[1.05rem] font-extrabold ${marker.cls}`}>
          {marker.n}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 id={id} className="font-display text-[1.6rem] font-bold leading-[1.05] tracking-[-0.015em] [font-variation-settings:'wdth'_90,'opsz'_60]">
          {title}
        </h2>
        <p className="mt-1 text-[15px] text-slate">{note}</p>
      </div>
      <p className="tabular shrink-0 pt-2 text-[14px] text-slate">
        {count} {count === 1 ? "event" : "events"}
      </p>
    </div>
  );
}

function Empty({ title, body, action }: { title: string; body: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-rule px-6 py-14 text-center">
      <h2 className="font-display text-[1.6rem] font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-[46ch] text-[15px] text-slate">{body}</p>
      {action && (
        <button type="button" onClick={action.onClick} className="mt-5 rounded-lg bg-ink px-5 py-2.5 text-[15px] font-semibold text-paper">
          {action.label}
        </button>
      )}
    </div>
  );
}
