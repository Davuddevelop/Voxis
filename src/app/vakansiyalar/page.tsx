import { ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/hr/AutoRefresh";
import { Logo } from "@/components/Logo";
import { listPublicJobs } from "@/lib/db";
import { toPublicJob, type PublicJob } from "@/lib/public-job";

export const metadata: Metadata = { title: "Vakansiyalar — Voxis", description: "Açıq vakansiyalar. Birini seçin və səslə müraciət edin: CV lazım deyil." };

// The applicant's front door. It re-reads the list every 4 s, so a job HR publishes on the other screen shows up here by
// itself; nobody has to share a link or scan a code first.
// Data loading lives outside the component: "Yeni" depends on the current time, and a component itself must stay pure.
// null = the database could not be reached (shown as a message, never as a crash).
async function loadJobs(): Promise<PublicJob[] | null> {
  const rows = await listPublicJobs().catch(() => null);
  if (rows === null) return null;
  const now = Date.now();
  return rows.map((row) => toPublicJob(row, now)).filter((job): job is PublicJob => job !== null);
}

export default async function VacanciesPage() {
  const jobs = await loadJobs();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col bg-page px-4 pb-10 text-text sm:px-6 lg:px-8">
      <AutoRefresh everyMs={4000} />
      <header className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-semibold"><Logo size={28} decorative />Voxis</Link>
        <span className="flex items-center gap-2 text-xs text-muted"><span aria-hidden className="size-2 animate-pulse rounded-full bg-success" />Canlı</span>
      </header>

      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Vakansiyalar</h1>
      <p className="mt-2 max-w-xl text-base text-muted">Birini seçin və suallara səslə cavab verin. CV lazım deyil, təxminən 2 dəqiqə.</p>

      {jobs === null ? (
        <Notice title="Bağlantı yoxdur" text="Vakansiyaları indi yükləyə bilmədik. Səhifə özü yenidən cəhd edəcək." />
      ) : jobs.length === 0 ? (
        <Notice title="Hazırda açıq vakansiya yoxdur" text="Yeni vakansiya dərc olunan kimi burada görünəcək." />
      ) : (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="P-01-list">
          {jobs.map((job) => (
            <li key={job.slug} className={job.isNew ? "new-row rounded-2xl" : ""}>
              <Link href={`/v/${job.slug}`} data-testid="P-01-job" className="group flex h-full min-h-44 flex-col rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-xl font-semibold leading-snug">{job.title}</span>
                  {job.isNew && <span className="shrink-0 rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary">Yeni</span>}
                </span>
                {(job.company || job.location) && (
                  <span className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
                    {job.location && <MapPin aria-hidden className="size-4 shrink-0" />}
                    {[job.company, job.location].filter(Boolean).join(" · ")}
                  </span>
                )}
                {job.description && <span className="mt-3 text-sm leading-6 text-muted">{job.description}</span>}
                <span className="mt-auto flex items-center gap-2 pt-4 text-base font-medium text-primary">
                  Səslə müraciət et <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-8 rounded-2xl border border-border bg-background p-8 text-center" data-testid="P-01-empty">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-muted">{text}</p>
    </div>
  );
}
