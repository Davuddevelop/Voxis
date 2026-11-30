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
  void row;
  void now;
  throw new Error("toPublicJob: not written yet (this is your piece)");
}
