// What an applicant may see of a job on the public "Vakansiyalar" page. A whitelist, on purpose: the database function
// already returns only safe fields, and this is the second lock, so a future change to that function can never leak
// criteria or priorities to candidates (hard rule: the candidate never sees what they are scored on).

export const NEW_FOR_MS = 10 * 60_000; // a job counts as "Yeni" for its first 10 minutes
export const MAX_DESCRIPTION = 140; // the card shows a short teaser; the full text is on the job's own page

export type PublicJob = {
  slug: string;
  title: string;
  company: string;
  location: string;
  description: string; // at most MAX_DESCRIPTION characters; if it was cut, it ends with "…"
  createdAt: string; // ISO timestamp, as the database gave it
  isNew: boolean; // created less than NEW_FOR_MS before `now`
};

// Untrusted input: anything that is not a string counts as empty, so a wrong type can never reach the page.
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// slice(0, MAX - 1) leaves room for the "…" so the result is never longer than MAX_DESCRIPTION.
const shorten = (value: string) => (value.length <= MAX_DESCRIPTION ? value : `${value.slice(0, MAX_DESCRIPTION - 1).trimEnd()}…`);

/**
 * Turns one untrusted row from the database into a PublicJob, or null if it must not be shown.
 *
 * Rules (see public-job.test.ts):
 * - only the seven PublicJob fields come out; anything else on the row is dropped
 * - null when the row is not an object, when slug or title is missing/empty, or when status exists and is not "active"
 * - company / location / description: missing becomes ""
 * - description longer than MAX_DESCRIPTION: cut so the result is at most MAX_DESCRIPTION chars and ends with "…"
 * - isNew: now - createdAt < NEW_FOR_MS (exactly NEW_FOR_MS is NOT new); a createdAt that cannot be parsed is not new
 */
export function toPublicJob(row: unknown, now: number): PublicJob | null {
  if (typeof row !== "object" || row === null) return null;
  const r = row as Record<string, unknown>;

  const slug = text(r.slug);
  const title = text(r.title);
  if (!slug || !title) return null; // a card without a link or a name is useless
  if (r.status !== undefined && r.status !== "active") return null; // paused and closed jobs take no applications

  const createdAt = typeof r.created_at === "string" ? r.created_at : "";
  const age = now - Date.parse(createdAt); // NaN when the date cannot be read, and NaN < anything is false
  return {
    // Built field by field on purpose: copying the row (...r) would also copy criteria if they were ever on it.
    slug,
    title,
    company: text(r.company),
    location: text(r.location),
    description: shorten(text(r.description)),
    createdAt,
    isNew: age < NEW_FOR_MS,
  };
}
