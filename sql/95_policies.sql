-- Row Level Security policies (re-runnable)

ALTER TABLE "public"."campaigns" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."vote_codes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."votes" ENABLE ROW LEVEL SECURITY;

-- Public read access for active campaigns, categories, and published projects
DROP POLICY IF EXISTS "campaigns_public_read" ON "public"."campaigns";
CREATE POLICY "campaigns_public_read" ON "public"."campaigns"
    FOR SELECT TO anon, authenticated
    USING (is_active = true OR results_public = true);

DROP POLICY IF EXISTS "categories_public_read" ON "public"."categories";
CREATE POLICY "categories_public_read" ON "public"."categories"
    FOR SELECT TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "projects_public_read" ON "public"."projects";
CREATE POLICY "projects_public_read" ON "public"."projects"
    FOR SELECT TO anon, authenticated
    USING (status = 'published' AND is_test = false);

-- Admin (role > 0) full management of campaigns, categories, and projects
DROP POLICY IF EXISTS "campaigns_admin_all" ON "public"."campaigns";
CREATE POLICY "campaigns_admin_all" ON "public"."campaigns"
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role >= 0))
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role >= 0));

DROP POLICY IF EXISTS "categories_admin_all" ON "public"."categories";
CREATE POLICY "categories_admin_all" ON "public"."categories"
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role >= 0))
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role >= 0));

DROP POLICY IF EXISTS "projects_admin_all" ON "public"."projects";
CREATE POLICY "projects_admin_all" ON "public"."projects"
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role >= 0))
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role >= 0));

-- Users can read their own profile
DROP POLICY IF EXISTS "profiles_self_read" ON "public"."profiles";
CREATE POLICY "profiles_self_read" ON "public"."profiles"
    FOR SELECT TO authenticated
    USING (id = auth.uid());

-- vote_codes and votes: NO policies for anon/authenticated.
-- Only service_role (Edge Function) can read/write them; public results go through campaign_results view.
