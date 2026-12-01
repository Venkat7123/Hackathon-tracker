"use client";

import type { EventType, Mode } from "@/lib/schema";
import type { Filters } from "@/lib/filters";
import { MODE_LABEL, TYPE_LABEL } from "./format";

type Props = {
  filters: Filters;
  onChange: (f: Filters) => void;
  states: string[];
  activeCount: number;
  onClear: () => void;
  resultCount: number;
  onDone: () => void;
};

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

const DEADLINES: [string, number | null][] = [
  ["Any time", null],
  ["Today", 0],
  ["3 days", 3],
  ["7 days", 7],
  ["30 days", 30],
];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="float-left mb-2.5 w-full text-[14px] font-semibold">{title}</legend>
      <div className="clear-both flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

/** Toggle chip backed by a real checkbox/radio so keyboard and screen readers work. */
function Chip({ checked, onChange, children, type = "checkbox", name }: { checked: boolean; onChange: () => void; children: React.ReactNode; type?: "checkbox" | "radio"; name?: string }) {
  return (
    <label
      className={`cursor-pointer select-none rounded-full border px-3 py-1 text-[14px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-stamp ${
        checked ? "border-ink bg-ink text-paper" : "border-rule bg-paper text-ink hover:border-ink/40"
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

export function FilterPanel({ filters: f, onChange, states, activeCount, onClear, resultCount, onDone }: Props) {
  return (
    <div>
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-3">

      <Group title="Mode">
        {(Object.keys(MODE_LABEL) as Mode[]).map((m) => (
          <Chip key={m} checked={f.modes.includes(m)} onChange={() => onChange({ ...f, modes: toggle(f.modes, m) })}>
            {MODE_LABEL[m]}
          </Chip>
        ))}
      </Group>

      <Group title="Registration closes within">
        {DEADLINES.map(([label, v]) => (
          <Chip key={label} type="radio" name="deadline" checked={f.deadlineWithinDays === v} onChange={() => onChange({ ...f, deadlineWithinDays: v })}>
            {label}
          </Chip>
        ))}
      </Group>

      <Group title="Entry fee">
        {(["any", "free", "paid"] as const).map((v) => (
          <Chip key={v} type="radio" name="fee" checked={f.fee === v} onChange={() => onChange({ ...f, fee: v })}>
            {v === "any" ? "Any" : v === "free" ? "Free only" : "Paid"}
          </Chip>
        ))}
      </Group>

      <Group title="Type">
        {(Object.keys(TYPE_LABEL) as EventType[]).map((t) => (
          <Chip key={t} checked={f.types.includes(t)} onChange={() => onChange({ ...f, types: toggle(f.types, t) })}>
            {TYPE_LABEL[t]}
          </Chip>
        ))}
      </Group>

      {states.length > 0 && (
        <Group title="State">
          {states.map((s) => (
            <Chip key={s} checked={f.states.includes(s)} onChange={() => onChange({ ...f, states: toggle(f.states, s) })}>
              {s}
            </Chip>
          ))}
        </Group>
      )}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
        <p className="tabular text-[14px] text-slate">
          {resultCount} {resultCount === 1 ? "event matches" : "events match"}
        </p>
        <div className="flex items-center gap-4">
          {activeCount > 0 && (
            <button type="button" onClick={onClear} className="text-[14px] font-medium text-stamp underline underline-offset-2">
              Clear filters
            </button>
          )}
          <button type="button" onClick={onDone} className="rounded-lg bg-ink px-4 py-2 text-[14px] font-semibold text-paper">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
