export const TRACK_STATUSES = ["interested", "registered", "submitted", "not-going"] as const;
export type TrackStatus = (typeof TRACK_STATUSES)[number];

export function isTrackStatus(v: unknown): v is TrackStatus {
  return typeof v === "string" && (TRACK_STATUSES as readonly string[]).includes(v);
}

/** Team status of one event, as sent to the browser. */
export type TeamEntry = { status: TrackStatus; by: string; at: string };
