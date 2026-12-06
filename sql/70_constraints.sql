
-- Constraints
DO $$ BEGIN
    ALTER TABLE ONLY "public"."campaigns" ADD CONSTRAINT "campaigns_pkey" PRIMARY KEY (id);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."campaigns" ADD CONSTRAINT "campaigns_slug_key" UNIQUE (slug);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."campaigns" ADD CONSTRAINT "campaigns_budget_check" CHECK (budget_max >= budget_min AND budget_min >= 0 AND overrun_margin_pct BETWEEN 0 AND 100);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."categories" ADD CONSTRAINT "categories_pkey" PRIMARY KEY (id);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."categories" ADD CONSTRAINT "categories_slug_key" UNIQUE (slug);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."profiles" ADD CONSTRAINT "profiles_pkey" PRIMARY KEY (id);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."projects" ADD CONSTRAINT "projects_pkey" PRIMARY KEY (id);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."projects" ADD CONSTRAINT "projects_status_check" CHECK (status IN ('draft', 'published', 'archived'));
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."projects" ADD CONSTRAINT "projects_cost_check" CHECK (cost_annual >= 0 AND (cost_total IS NULL OR cost_total >= 0) AND duration_years >= 1 AND (subsidy_rate_max IS NULL OR subsidy_rate_max BETWEEN 0 AND 100));
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."vote_codes" ADD CONSTRAINT "vote_codes_pkey" PRIMARY KEY (campaign_id, code_hash);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."votes" ADD CONSTRAINT "votes_pkey" PRIMARY KEY (campaign_id, voter_hash);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."votes" ADD CONSTRAINT "votes_mode_check" CHECK (vote_mode IN ('code', 'open'));
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."votes" ADD CONSTRAINT "votes_total_cost_check" CHECK (total_cost >= 0);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."profiles" ADD CONSTRAINT "profiles_email_key" UNIQUE (email);
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON UPDATE CASCADE ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."projects" ADD CONSTRAINT "projects_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES public.campaigns(id) ON UPDATE CASCADE ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."projects" ADD CONSTRAINT "projects_created_by_fkey" FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."vote_codes" ADD CONSTRAINT "vote_codes_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES public.campaigns(id) ON UPDATE CASCADE ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
DO $$ BEGIN
    ALTER TABLE ONLY "public"."votes" ADD CONSTRAINT "votes_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES public.campaigns(id) ON UPDATE CASCADE ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; WHEN duplicate_table THEN null;
END $$;
