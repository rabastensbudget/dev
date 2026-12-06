
-- Policies
DROP POLICY IF EXISTS "Allow authenticated uploads to project-images" ON "storage"."objects";
CREATE POLICY "Allow authenticated uploads to project-images" ON "storage"."objects"
  AS PERMISSIVE
  FOR INSERT
  TO authenticated
  WITH CHECK ((bucket_id = 'project-images'::text));
