-- A paid group student whose class time has no open group was never seated and,
-- because matched_at was already set, was missing from the Matcher too. The
-- group is now opened for them; if seating still fails they show in the Matcher.
do $do$
declare _d text := pg_get_functiondef('public.admin_confirm_receipt(uuid)'::regprocedure); _n text; _m text;
begin
  _n := replace(_d, '        SELECT g.id, g.name INTO _group_id, _group_name
', '        IF NOT EXISTS (SELECT 1 FROM public.pkg_groups g WHERE g.package_id = _pkg_id AND g.is_active) THEN
          INSERT INTO public.pkg_groups (package_id, name, capacity)
          SELECT p.id,
                 CASE WHEN p.level = ''hangul'' THEN ''Hangul'' ELSE ''Level '' || regexp_replace(p.level, ''\D'', '''', ''g'') END
                   || '' · '' || trim(to_char(date ''2026-01-04'' + p.day_of_week, ''Day'')) || '' '' || to_char(p.start_time, ''HH24:MI'') || '' Cairo'',
                 coalesce(p.capacity, 8)
            FROM public.schedule_packages p WHERE p.id = _pkg_id;
        END IF;
        SELECT g.id, g.name INTO _group_id, _group_name
');
  if _n = _d then raise exception 'group creation not patched'; end if;
  _m := replace(_n, '    IF NOT _placed THEN
', '    IF NOT _placed THEN
      UPDATE public.enrollments SET matched_at = NULL WHERE id = _enrollment_id;
');
  if _m = _n then raise exception 'matcher queue not patched'; end if;
  execute _m;
end $do$;
