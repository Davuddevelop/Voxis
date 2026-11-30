-- The public vacancy list ("Vakansiyalar"): what an applicant may see of every ACTIVE job.
-- Deliberately a whitelist: criteria, priorities, questions and application counts never leave the database through
-- here, because the candidate must never see what they are scored on. Still demands the server secret, like every
-- app_* function, so the database itself is never open to the browser.
create or replace function public.app_public_jobs(p_secret text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public.app_check(p_secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'slug', j.slug, 'title', j.title, 'company', j.company, 'location', j.location,
      'description', j.description, 'status', j.status, 'created_at', j.created_at
    ) order by j.created_at desc)
    from public.jobs j
    where j.status = 'active'), '[]'::jsonb);
end $$;
