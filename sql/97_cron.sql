
-- Scheduled jobs (pg_cron)
SELECT cron.schedule('delete-orphan-project-images', '0 3 * * *', 'select public.delete_orphan_project_images();');
