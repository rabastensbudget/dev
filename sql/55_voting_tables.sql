-- Anonymous voting tables (zero personal data: no IP, no identity, no fine timestamp)
-- Re-runnable, executed right after 50_tables.sql by sbdb.py.
-- Writes should go exclusively through the Supabase Edge Function (service_role).

-- Hashed participation codes distributed physically (flyers, magazine, mairie).
-- Only the salted SHA-256 hash is stored; never the plaintext code or recipient.
CREATE TABLE IF NOT EXISTS "public"."vote_codes" ();
ALTER TABLE "public"."vote_codes" ADD COLUMN IF NOT EXISTS "code_hash" text NOT NULL;
ALTER TABLE "public"."vote_codes" ADD COLUMN IF NOT EXISTS "campaign_id" uuid NOT NULL;
ALTER TABLE "public"."vote_codes" ADD COLUMN IF NOT EXISTS "batch_label" text;
ALTER TABLE "public"."vote_codes" ADD COLUMN IF NOT EXISTS "is_revoked" boolean DEFAULT false NOT NULL;
ALTER TABLE "public"."vote_codes" ADD COLUMN IF NOT EXISTS "created_date" date DEFAULT CURRENT_DATE NOT NULL;
ALTER TABLE "public"."vote_codes"
    ALTER COLUMN "code_hash" DROP DEFAULT,
    ALTER COLUMN "code_hash" SET NOT NULL,
    ALTER COLUMN "campaign_id" DROP DEFAULT,
    ALTER COLUMN "campaign_id" SET NOT NULL,
    ALTER COLUMN "batch_label" DROP DEFAULT,
    ALTER COLUMN "batch_label" DROP NOT NULL,
    ALTER COLUMN "is_revoked" SET DEFAULT false,
    ALTER COLUMN "is_revoked" SET NOT NULL,
    ALTER COLUMN "created_date" SET DEFAULT CURRENT_DATE,
    ALTER COLUMN "created_date" SET NOT NULL;

-- One modifiable ballot per (campaign_id, voter_hash).
-- Upserting with the same voter_hash updates the selection until campaigns.ends_at.
-- vote_mode: 'code' (certified via vote_codes) or 'open' (indicative via random token).
CREATE TABLE IF NOT EXISTS "public"."votes" ();
ALTER TABLE "public"."votes" ADD COLUMN IF NOT EXISTS "campaign_id" uuid NOT NULL;
ALTER TABLE "public"."votes" ADD COLUMN IF NOT EXISTS "voter_hash" text NOT NULL;
ALTER TABLE "public"."votes" ADD COLUMN IF NOT EXISTS "vote_mode" text DEFAULT 'code'::text NOT NULL;
ALTER TABLE "public"."votes" ADD COLUMN IF NOT EXISTS "project_ids" uuid[] NOT NULL;
ALTER TABLE "public"."votes" ADD COLUMN IF NOT EXISTS "total_cost" integer NOT NULL;
ALTER TABLE "public"."votes" ADD COLUMN IF NOT EXISTS "updated_date" date DEFAULT CURRENT_DATE NOT NULL;
ALTER TABLE "public"."votes"
    ALTER COLUMN "campaign_id" DROP DEFAULT,
    ALTER COLUMN "campaign_id" SET NOT NULL,
    ALTER COLUMN "voter_hash" DROP DEFAULT,
    ALTER COLUMN "voter_hash" SET NOT NULL,
    ALTER COLUMN "vote_mode" SET DEFAULT 'code'::text,
    ALTER COLUMN "vote_mode" SET NOT NULL,
    ALTER COLUMN "project_ids" DROP DEFAULT,
    ALTER COLUMN "project_ids" SET NOT NULL,
    ALTER COLUMN "total_cost" DROP DEFAULT,
    ALTER COLUMN "total_cost" SET NOT NULL,
    ALTER COLUMN "updated_date" SET DEFAULT CURRENT_DATE,
    ALTER COLUMN "updated_date" SET NOT NULL;
