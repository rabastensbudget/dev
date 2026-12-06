-- Tables (re-runnable: creates missing tables/columns, syncs defaults and NOT NULL;
--         never drops, renames or retypes columns)

CREATE TABLE IF NOT EXISTS "public"."campaigns" ();
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "year" smallint NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "slug" text NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "title" text NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "description" text;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "budget_min" integer DEFAULT 300000 NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "budget_max" integer DEFAULT 500000 NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "overrun_margin_pct" smallint DEFAULT 10 NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "starts_at" timestamp with time zone;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "ends_at" timestamp with time zone;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "is_active" boolean DEFAULT false NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "results_public" boolean DEFAULT false NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL;
ALTER TABLE "public"."campaigns" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone DEFAULT now() NOT NULL;
ALTER TABLE "public"."campaigns"
    ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
    ALTER COLUMN "id" SET NOT NULL,
    ALTER COLUMN "year" DROP DEFAULT,
    ALTER COLUMN "year" SET NOT NULL,
    ALTER COLUMN "slug" DROP DEFAULT,
    ALTER COLUMN "slug" SET NOT NULL,
    ALTER COLUMN "title" DROP DEFAULT,
    ALTER COLUMN "title" SET NOT NULL,
    ALTER COLUMN "description" DROP DEFAULT,
    ALTER COLUMN "description" DROP NOT NULL,
    ALTER COLUMN "budget_min" SET DEFAULT 300000,
    ALTER COLUMN "budget_min" SET NOT NULL,
    ALTER COLUMN "budget_max" SET DEFAULT 500000,
    ALTER COLUMN "budget_max" SET NOT NULL,
    ALTER COLUMN "overrun_margin_pct" SET DEFAULT 10,
    ALTER COLUMN "overrun_margin_pct" SET NOT NULL,
    ALTER COLUMN "starts_at" DROP DEFAULT,
    ALTER COLUMN "starts_at" DROP NOT NULL,
    ALTER COLUMN "ends_at" DROP DEFAULT,
    ALTER COLUMN "ends_at" DROP NOT NULL,
    ALTER COLUMN "is_active" SET DEFAULT false,
    ALTER COLUMN "is_active" SET NOT NULL,
    ALTER COLUMN "results_public" SET DEFAULT false,
    ALTER COLUMN "results_public" SET NOT NULL,
    ALTER COLUMN "created_at" SET DEFAULT now(),
    ALTER COLUMN "created_at" SET NOT NULL,
    ALTER COLUMN "updated_at" SET DEFAULT now(),
    ALTER COLUMN "updated_at" SET NOT NULL;

CREATE TABLE IF NOT EXISTS "public"."categories" ();
ALTER TABLE "public"."categories" ADD COLUMN IF NOT EXISTS "id" smallint NOT NULL;
ALTER TABLE "public"."categories" ADD COLUMN IF NOT EXISTS "slug" text NOT NULL;
ALTER TABLE "public"."categories" ADD COLUMN IF NOT EXISTS "label" text NOT NULL;
ALTER TABLE "public"."categories" ADD COLUMN IF NOT EXISTS "icon" text;
ALTER TABLE "public"."categories" ADD COLUMN IF NOT EXISTS "color" text;
ALTER TABLE "public"."categories" ADD COLUMN IF NOT EXISTS "display_order" smallint DEFAULT 0 NOT NULL;
ALTER TABLE "public"."categories"
    ALTER COLUMN "id" DROP DEFAULT,
    ALTER COLUMN "id" SET NOT NULL,
    ALTER COLUMN "slug" DROP DEFAULT,
    ALTER COLUMN "slug" SET NOT NULL,
    ALTER COLUMN "label" DROP DEFAULT,
    ALTER COLUMN "label" SET NOT NULL,
    ALTER COLUMN "icon" DROP DEFAULT,
    ALTER COLUMN "icon" DROP NOT NULL,
    ALTER COLUMN "color" DROP DEFAULT,
    ALTER COLUMN "color" DROP NOT NULL,
    ALTER COLUMN "display_order" SET DEFAULT 0,
    ALTER COLUMN "display_order" SET NOT NULL;

CREATE TABLE IF NOT EXISTS "public"."projects" ();
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "campaign_id" uuid NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "code" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "title" text NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "summary" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "description" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "category" smallint[] NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "cost_annual" integer NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "cost_total" integer;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "duration_years" smallint DEFAULT 1 NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "is_recurring" boolean DEFAULT false NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "cost_details" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "subsidy_info" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "subsidy_rate_max" smallint;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "location" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "image_url" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "vigilance_notes" text;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'draft'::text NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "display_order" smallint DEFAULT 0 NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "is_test" boolean DEFAULT false NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone DEFAULT now() NOT NULL;
ALTER TABLE "public"."projects" ADD COLUMN IF NOT EXISTS "created_by" uuid;
ALTER TABLE "public"."projects"
    ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
    ALTER COLUMN "id" SET NOT NULL,
    ALTER COLUMN "campaign_id" DROP DEFAULT,
    ALTER COLUMN "campaign_id" SET NOT NULL,
    ALTER COLUMN "code" DROP DEFAULT,
    ALTER COLUMN "code" DROP NOT NULL,
    ALTER COLUMN "title" DROP DEFAULT,
    ALTER COLUMN "title" SET NOT NULL,
    ALTER COLUMN "summary" DROP DEFAULT,
    ALTER COLUMN "summary" DROP NOT NULL,
    ALTER COLUMN "description" DROP DEFAULT,
    ALTER COLUMN "description" DROP NOT NULL,
    ALTER COLUMN "category" DROP DEFAULT,
    ALTER COLUMN "category" SET NOT NULL,
    ALTER COLUMN "cost_annual" DROP DEFAULT,
    ALTER COLUMN "cost_annual" SET NOT NULL,
    ALTER COLUMN "cost_total" DROP DEFAULT,
    ALTER COLUMN "cost_total" DROP NOT NULL,
    ALTER COLUMN "duration_years" SET DEFAULT 1,
    ALTER COLUMN "duration_years" SET NOT NULL,
    ALTER COLUMN "is_recurring" SET DEFAULT false,
    ALTER COLUMN "is_recurring" SET NOT NULL,
    ALTER COLUMN "cost_details" DROP DEFAULT,
    ALTER COLUMN "cost_details" DROP NOT NULL,
    ALTER COLUMN "subsidy_info" DROP DEFAULT,
    ALTER COLUMN "subsidy_info" DROP NOT NULL,
    ALTER COLUMN "subsidy_rate_max" DROP DEFAULT,
    ALTER COLUMN "subsidy_rate_max" DROP NOT NULL,
    ALTER COLUMN "location" DROP DEFAULT,
    ALTER COLUMN "location" DROP NOT NULL,
    ALTER COLUMN "image_url" DROP DEFAULT,
    ALTER COLUMN "image_url" DROP NOT NULL,
    ALTER COLUMN "vigilance_notes" DROP DEFAULT,
    ALTER COLUMN "vigilance_notes" DROP NOT NULL,
    ALTER COLUMN "status" SET DEFAULT 'draft'::text,
    ALTER COLUMN "status" SET NOT NULL,
    ALTER COLUMN "display_order" SET DEFAULT 0,
    ALTER COLUMN "display_order" SET NOT NULL,
    ALTER COLUMN "is_test" SET DEFAULT false,
    ALTER COLUMN "is_test" SET NOT NULL,
    ALTER COLUMN "created_at" SET DEFAULT now(),
    ALTER COLUMN "created_at" SET NOT NULL,
    ALTER COLUMN "updated_at" SET DEFAULT now(),
    ALTER COLUMN "updated_at" SET NOT NULL,
    ALTER COLUMN "created_by" DROP DEFAULT,
    ALTER COLUMN "created_by" DROP NOT NULL;

CREATE TABLE IF NOT EXISTS "public"."profiles" ();
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "id" uuid DEFAULT gen_random_uuid() NOT NULL;
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "first_name" text NOT NULL;
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "last_name" text NOT NULL;
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "role" smallint[] NOT NULL;
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL;
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "email" character varying NOT NULL;
ALTER TABLE "public"."profiles" ADD COLUMN IF NOT EXISTS "label" text NOT NULL;
ALTER TABLE "public"."profiles"
    ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
    ALTER COLUMN "id" SET NOT NULL,
    ALTER COLUMN "first_name" DROP DEFAULT,
    ALTER COLUMN "first_name" SET NOT NULL,
    ALTER COLUMN "last_name" DROP DEFAULT,
    ALTER COLUMN "last_name" SET NOT NULL,
    ALTER COLUMN "role" DROP DEFAULT,
    ALTER COLUMN "role" SET NOT NULL,
    ALTER COLUMN "created_at" SET DEFAULT now(),
    ALTER COLUMN "created_at" SET NOT NULL,
    ALTER COLUMN "email" DROP DEFAULT,
    ALTER COLUMN "email" SET NOT NULL,
    ALTER COLUMN "email" DROP NOT NULL,
    ALTER COLUMN "label" DROP DEFAULT,
    ALTER COLUMN "label" DROP NOT NULL;
