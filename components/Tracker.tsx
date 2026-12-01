"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { ChangelogEntry, Hackathon } from "@/lib/schema";
import { getBadges, todayIST } from "@/lib/deadline";
import { applyFilters, EMPTY_FILTERS, type Filters } from "@/lib/filters";
import { getTier, isArchived, sortHackathons, type Tier } from "@/lib/sort";
import { useTracking } from "@/lib/tracking";
import { FilterPanel } from "./FilterPanel";
import { formatDate } from "./format";
import { Pass } from "./Pass";

type View = "open" | "mine" | "archived";

type Props = {
  hackathons: Hackathon[];
  changelog: ChangelogEntry[];
  isMock: boolean;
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
const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

function countActive(f: Filters) {
  return (f.query.trim() ? 1 : 0) + f.modes.length + f.types.length + (f.fee !== "any" ? 1 : 0) + f.states.length + (f.deadlineWithinDays !== null ? 1 : 0);
}

export function Tracker({ hackathons, changelog, isMock, dataDate, page }: Props) {
  // Server render uses the data date; the browser switches to the real IST date after hydration.
  const today = useSyncExternalStore(noopSubscribe, () => todayIST(), () => dataDate);
  const { statuses, setStatus, ready } = useTracking();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  // "My list" is addressable as /#mine so the archive page can link back to it.
  const hashMine = useSyncExternalStore(subscribeHash, () => window.location.hash === "#mine", () => false);
  const [chosen, setView] = useState<View | null>(null);
  const view: View = page === "archived" ? "archived" : (chosen ?? (hashMine ? "mine" : "open"));
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const active = useMemo(() => hackathons.filter((h) => !isArchived(h, today)), [hackathons, today]);
  const archived = useMemo(
    () => hackathons.filter((h) => isArchived(h, today)).sort((a, b) => (b.endDate ?? "").localeCompare(a.endDate ?? "")),
    [hackathons, today],
  );
  const trackedCount = ready ? hackathons.filter((h) => statuses[h.id]).length : 0;
  const states = useMemo(() => [...new Set(hackathons.map((h) => h.state).filter((s): s is string => !!s))].sort(), [hackathons]);

  const base = view === "archived" ? archived : view === "mine" ? hackathons.filter((h) => statuses[h.id]) : active;
  const shown = applyFilters(base, filters, today);
  const activeCount = countActive(filters);

  const groups = useMemo(() => {
    const live = sortHackathons(shown.filter((h) => !isArchived(h, today)));
    return TIERS.map((t) => ({ ...t, items: live.filter((h) => getTier(h) === t.tier) }));
  }, [shown, today]);
  const pastInMine = view === "mine" ? shown.filter((h) => isArchived(h, today)) : [];

  const renderPass = (h: Hackathon, isPast: boolean) => (
    <li key={h.id}>
      <Pass
        h={h}
        today={today}
        badges={getBadges(h, changelog, today)}
        status={ready ? statuses[h.id] : undefined}
        onStatus={(s) => setStatus(h.id, s)}
        archived={isPast}
      />
    </li>
  );

  const navItem = (key: View, label: string, count: number) => {
    const current = view === key;
    const cls = `inline-flex items-baseline gap-1.5 rounded-full px-3.5 py-1.5 text-[15px] font-medium transition-colors ${
      current ? "bg-ink text-paper" : "text-ink hover:bg-ink/[0.06]"
    }`;
    const inner = (
      <>
        {label}
        <span className={`tabular text-[13px] ${current ? "text-paper/70" : "text-slate"}`}>{count}</span>
      </>
    );
    if (key === "archived") {
      return page === "archived" ? (
        <span className={cls} aria-current="page">{inner}</span>
      ) : (
        <Link href="/archived" className={cls}>{inner}</Link>
      );
    }
    if (page === "archived") {
      return (
        <Link href={key === "mine" ? "/#mine" : "/"} className={cls}>
          {inner}
        </Link>
      );
    }
    return (
      <button
        type="button"
        aria-pressed={current}
        className={cls}
        onClick={() => {
          setView(key);
          history.replaceState(null, "", key === "mine" ? "#mine" : location.pathname);
        }}
      >
        {inner}
      </button>
    );
  };

  const filterPanel = (
    <FilterPanel filters={filters} onChange={setFilters} states={states} activeCount={activeCount - (filters.query.trim() ? 1 : 0)} onClear={() => setFilters({ ...EMPTY_FILTERS, query: filters.query })} />
  );

  const nothing = view === "mine" && trackedCount === 0;

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 sm:px-6 lg:px-8">
      {isMock && (
        <p className="mt-3 rounded-lg bg-saffron-tint px-4 py-2 text-[14px] text-saffron-deep">
          You are looking at sample events for the design review. None of these are real yet.
        </p>
      )}

      <header className="pt-8 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <Link href="/" className="inline-block">
              <h1 className="font-display text-[2.6rem] font-extrabold leading-[0.95] tracking-[-0.025em] [font-variation-settings:'wdth'_85,'opsz'_96] sm:text-[3.4rem]">
                Hackathon Tracker
              </h1>
            </Link>
            <p className="mt-2 max-w-[52ch] text-[16px] text-slate">
              Hackathons, ideathons and coding contests across India. Tamil Nadu first, then online, then the rest of the country.
            </p>
          </div>
          <nav aria-label="Lists" className="flex flex-wrap gap-1">
            {navItem("open", "Open", active.length)}
            {navItem("mine", "My list", trackedCount)}
            {navItem("archived", "Archive", archived.length)}
          </nav>
        </div>

        <div className="mt-7 flex gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search events</span>
            <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate">
              <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              placeholder="Search by name, college, city or theme"
              className="w-full min-w-0 rounded-xl border border-rule bg-paper py-3.5 pl-12 pr-4 text-[16px] placeholder:text-slate/80 hover:border-ink/30"
            />
          </label>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="rounded-xl border border-rule bg-paper px-4 text-[15px] font-medium lg:hidden"
            aria-haspopup="dialog"
          >
            Filters{activeCount - (filters.query.trim() ? 1 : 0) > 0 ? ` (${activeCount - (filters.query.trim() ? 1 : 0)})` : ""}
          </button>
        </div>
        <p className="tabular mt-2.5 text-[13px] text-slate">Event details last checked {formatDate(dataDate, today)}.</p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-6">{filterPanel}</div>
        </aside>

        <main>
          {nothing ? (
            <Empty
              title="Your list is empty"
              body="Use Track on any event to save it here with a status like Interested or Registered. Your list stays in this browser."
              action={{ label: "See open events", onClick: () => setView("open") }}
            />
          ) : shown.length === 0 ? (
            <Empty
              title="Nothing matches these filters"
              body={`Clear the filters to see all ${base.length} ${view === "archived" ? "past" : "open"} events.`}
              action={{ label: "Clear filters", onClick: () => setFilters(EMPTY_FILTERS) }}
            />
          ) : view === "archived" ? (
            <section aria-labelledby="past-title">
              <SectionHead id="past-title" title="Past and closed events" note="Kept for reference. Registration is over for all of these." count={shown.length} />
              <ul className="mt-5 space-y-5">{shown.map((h) => renderPass(h, true))}</ul>
            </section>
          ) : (
            <div className="space-y-14">
              {groups.map((g) =>
                g.items.length === 0 ? null : (
                  <section key={g.tier} aria-labelledby={`tier-${g.tier}`}>
                    <SectionHead id={`tier-${g.tier}`} title={g.title} note={g.note} count={g.items.length} marker={{ n: g.tier, cls: g.marker }} />
                    <ul className="mt-5 space-y-5">{g.items.map((h) => renderPass(h, false))}</ul>
                  </section>
                ),
              )}
              {pastInMine.length > 0 && (
                <section aria-labelledby="mine-past">
                  <SectionHead id="mine-past" title="Already over" note="Events on your list that have closed or ended." count={pastInMine.length} />
                  <ul className="mt-5 space-y-5">{pastInMine.map((h) => renderPass(h, true))}</ul>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" aria-label="Close filters" className="sheet-backdrop absolute inset-0" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-paper px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-5">
            {filterPanel}
            <button type="button" onClick={() => setSheetOpen(false)} className="mt-6 w-full rounded-lg bg-ink py-3 text-[15px] font-semibold text-paper">
              Show {shown.length} events
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionHead({ id, title, note, count, marker }: { id: string; title: string; note: string; count: number; marker?: { n: number; cls: string } }) {
  return (
    <div className="flex items-start gap-3.5 border-b border-ink/80 pb-3">
      {marker && (
        <span aria-hidden className={`tabular mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg font-display text-[1.2rem] font-extrabold ${marker.cls}`}>
          {marker.n}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 id={id} className="font-display text-[1.95rem] font-bold leading-[1.05] tracking-[-0.015em] [font-variation-settings:'wdth'_90,'opsz'_60]">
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

function Empty({ title, body, action }: { title: string; body: string; action: { label: string; onClick: () => void } }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-rule px-6 py-14 text-center">
      <h2 className="font-display text-[1.6rem] font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-[46ch] text-[15px] text-slate">{body}</p>
      <button type="button" onClick={action.onClick} className="mt-5 rounded-lg bg-ink px-5 py-2.5 text-[15px] font-semibold text-paper">
        {action.label}
      </button>
    </div>
  );
}
