
-- Functions
CREATE OR REPLACE FUNCTION public.delete_orphan_project_images(p_min_age interval DEFAULT '5 days'::interval)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_base_url    text;
    v_service_key text;
    v_orphan      record;
    v_count       integer := 0;
begin
    select decrypted_secret into v_base_url
    from vault.decrypted_secrets where name = 'project_url';

    select decrypted_secret into v_service_key
    from vault.decrypted_secrets where name = 'service_role_key';

    if v_base_url is null or v_service_key is null then
        raise exception
            'vault secrets project_url and service_role_key must be set (see header)';
    end if;

    for v_orphan in
        select o.name
        from storage.objects o
        where o.bucket_id = 'project-images'
          and o.name like 'project-%'  -- only uploaded project images, never shared assets
          and o.created_at < now() - p_min_age
          and o.name not in (
              -- object name referenced by each project (part after "project-images/")
              select regexp_replace(e.image_url, '^.*/project-images/', '')
              from public.projects e
              where e.image_url like '%/project-images/%'
          )
    loop
        perform net.http_delete(
            url     => v_base_url || '/storage/v1/object/project-images/' || v_orphan.name,
            -- apikey header authorizes both the new sb_secret_ keys and legacy JWTs;
            -- Bearer alone is parsed as a JWT and rejects the new key format
            headers => jsonb_build_object(
                'apikey',        v_service_key,
                'Authorization', 'Bearer ' || v_service_key
            )
        );
        v_count := v_count + 1;
    end loop;

    return v_count;
end;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$begin
  insert into public.profiles (id, first_name, last_name, role, email)
  values (
    new.id,
    new.raw_user_meta_data ->> 'display_first_name',
    new.raw_user_meta_data ->> 'display_last_name',
    0,
    new.email
  )
  on conflict (id) do nothing;

  return new;
end;$function$;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$;

