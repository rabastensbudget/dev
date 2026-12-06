
-- Views (dropped and recreated; grants are reapplied in 98_grants)
DROP VIEW IF EXISTS "public"."campaign_results" CASCADE;
DROP VIEW IF EXISTS "public"."valid_projects" CASCADE;

CREATE VIEW "public"."valid_projects" WITH (security_invoker=on) AS
 SELECT p.*
   FROM public.projects p
   JOIN public.campaigns c ON c.id = p.campaign_id
  WHERE p.status = 'published'
    AND p.is_test = false
    AND c.is_active = true;

-- Aggregated vote counts per project (only exposed when campaign.results_public = true).
-- Intentionally omits security_invoker so anon can read aggregated counts while
-- direct SELECT on public.votes remains blocked by RLS.
CREATE VIEW "public"."campaign_results" AS
 SELECT
    v.campaign_id,
    v.vote_mode,
    pid AS project_id,
    count(*)::integer AS vote_count
   FROM public.votes v
   JOIN public.campaigns c ON c.id = v.campaign_id
   CROSS JOIN LATERAL unnest(v.project_ids) AS pid
  WHERE c.results_public = true
  GROUP BY v.campaign_id, v.vote_mode, pid;
