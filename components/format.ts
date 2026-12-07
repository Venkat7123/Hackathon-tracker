import type { Hackathon } from "@/lib/schema";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

/** "12 Dec", "12 Dec 2027" when not the current year */
export function formatDate(iso: string, today: string): string {
  const { y, m, d } = parts(iso);
  const thisYear = parts(today).y;
  return `${d} ${MONTHS[m - 1]}${y !== thisYear ? ` ${y}` : ""}`;
}

/** "12–13 Dec", "30 Jan – 2 Feb", "14 Dec" */
export function formatRange(start: string | null, end: string | null, today: string): string | null {
  if (!start && !end) return null;
  if (!start || !end || start === end) return formatDate((start ?? end)!, today);
  const s = parts(start);
  const e = parts(end);
  const thisYear = parts(today).y;
  const yearSuffix = e.y !== thisYear ? ` ${e.y}` : "";
  if (s.y === e.y && s.m === e.m) return `${s.d}–${e.d} ${MONTHS[e.m - 1]}${yearSuffix}`;
  if (s.y === e.y) return `${s.d} ${MONTHS[s.m - 1]} – ${e.d} ${MONTHS[e.m - 1]}${yearSuffix}`;
  return `${formatDate(start, today)} – ${formatDate(end, "0000-01-01")}`;
}

const inr = new Intl.NumberFormat("en-IN");

export function formatFee(fee: Hackathon["fee"]): { text: string; free: boolean } {
  if (fee.amount === null) return { text: fee.notes ?? "Not announced", free: false };
  if (fee.amount === 0) return { text: "Free", free: true };
  const per = fee.perTeam === true ? " per team" : fee.perTeam === false ? " per person" : "";
  return { text: `₹${inr.format(fee.amount)}${per}`, free: false };
}

export const MODE_LABEL: Record<Hackathon["mode"], string> = {
  offline: "In person",
  hybrid: "Hybrid",
  online: "Online",
};

export const TYPE_LABEL: Record<Hackathon["type"], string> = {
  hackathon: "Hackathon",
  ideathon: "Ideathon",
  "coding-contest": "Coding contest",
  "design-sprint": "Design sprint",
};

export function placeOf(h: Hackathon): string | null {
  if (h.mode === "online") return "Online";
  const where = [h.city, h.state !== "Tamil Nadu" ? h.state : null].filter(Boolean).join(", ") || h.state;
  if (!h.venue) return where || null;
  // Venue text often already names the city ("Shiv Nadar University, Chennai"): don't repeat it.
  const venueHasCity = h.city ? h.venue.toLowerCase().includes(h.city.toLowerCase()) : false;
  if (venueHasCity) return h.state && h.state !== "Tamil Nadu" && !h.venue.includes(h.state) ? `${h.venue}, ${h.state}` : h.venue;
  return [where, h.venue].filter(Boolean).join(", ");
}

/** Latest lastVerified date in the data: "when were event details last checked". */
export function latestCheck(list: { lastVerified: string }[]): string {
  return list.reduce((max, h) => (h.lastVerified > max ? h.lastVerified : max), "1970-01-01");
}

/** Platforms we search. `host` is the platform's domain, used to pick the right link. */
const PLATFORMS: Record<string, { name: string; host: string }> = {
  unstop: { name: "Unstop", host: "unstop.com" },
  devfolio: { name: "Devfolio", host: "devfolio.co" },
  devpost: { name: "Devpost", host: "devpost.com" },
  hackerearth: { name: "HackerEarth", host: "hackerearth.com" },
  hack2skill: { name: "Hack2skill", host: "hack2skill.com" },
  mlh: { name: "MLH", host: "mlh.io" },
  reskill: { name: "Reskill", host: "reskill.com" },
  gdg: { name: "GDG Community", host: "gdg.community.dev" },
};

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

function onHost(url: string, host: string): boolean {
  const h = hostOf(url);
  return h !== null && (h === host || h.endsWith(`.${host}`));
}

/**
 * Where the event was found, for the "Found on …" line.
 * label: platform name (Unstop, Devfolio…) or, for organiser sites, the site's domain.
 * href:  the page on that platform. `alsoChecked` names another site whose page filled in details.
 */
export function sourceOf(h: Pick<Hackathon, "source" | "sourceUrl" | "registrationUrl">): {
  label: string;
  href: string;
  alsoChecked: string | null;
} {
  const p = PLATFORMS[h.source.toLowerCase()];
  if (p) {
    if (onHost(h.sourceUrl, p.host)) return { label: p.name, href: h.sourceUrl, alsoChecked: null };
    if (onHost(h.registrationUrl, p.host)) return { label: p.name, href: h.registrationUrl, alsoChecked: hostOf(h.sourceUrl) };
    return { label: p.name, href: h.sourceUrl, alsoChecked: null };
  }
  return { label: hostOf(h.sourceUrl) ?? h.source, href: h.sourceUrl, alsoChecked: null };
}

/** "just now", "5m ago", "3h ago", "2d ago", or a date like "4 Dec" after a week. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const mins = Math.floor((now - t) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}
