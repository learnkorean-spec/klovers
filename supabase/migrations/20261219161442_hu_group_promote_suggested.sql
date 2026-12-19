-- Buda Hungarian groups: replace an empty regular class with a filled student
-- class, on Re's click only (Re, 20 Dec 2026).
--   * A regular ('core') class counts as empty for 4 weeks when it is at least
--     28 days old, no seat was reserved in it in the last 28 days, and it has no
--     seat that is reserved, asked to pay, paid or active now.
--   * A student ('suggested') class counts as filled when it is live or has
--     reached min_to_run seats.
--   * admin_hu_swap_hints() lists every (empty regular, filled student) pair for
--     the admin hint; admin_hu_promote_suggested() re-checks both and then, in
--     one step, retires the empty class and makes the student class regular
--     (kind 'core', no expiry). Nothing runs automatically.
-- No new column: the check uses hu_group_slots.created_at and hu_group_seats.

CREATE OR REPLACE FUNCTION public.hu_slot_empty_4_weeks(_slot uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.hu_group_slots s
     where s.id = _slot and s.is_active and s.kind = 'core'
       and s.created_at <= now() - interval '28 days'
       and not exists (select 1 from public.hu_group_seats q
                        where q.slot_id = s.id
                          and (q.created_at > now() - interval '28 days'
                               or q.status in ('reserved','payment_due','paid','active'))))
$function$;

CREATE OR REPLACE FUNCTION public.hu_slot_filled(_slot uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.hu_group_slots s
     where s.id = _slot and s.is_active
       and (s.status = 'live'
            or (select count(*) from public.hu_group_seats q
                 where q.slot_id = s.id and q.status in ('reserved','payment_due','paid','active')) >= s.min_to_run))
$function$;

REVOKE ALL ON FUNCTION public.hu_slot_empty_4_weeks(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.hu_slot_filled(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_hu_swap_hints()
 RETURNS TABLE(empty_slot uuid, empty_day integer, empty_time text,
               suggested_slot uuid, suggested_day integer, suggested_time text,
               suggested_taken integer, suggested_status text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  return query
    select e.id, e.day_of_week, to_char(e.start_time, 'HH24:MI'),
           g.id, g.day_of_week, to_char(g.start_time, 'HH24:MI'),
           (select count(*)::int from public.hu_group_seats q
             where q.slot_id = g.id and q.status in ('reserved','payment_due','paid','active')),
           g.status
      from public.hu_group_slots e
      cross join public.hu_group_slots g
     where e.kind = 'core' and public.hu_slot_empty_4_weeks(e.id)
       and g.kind = 'suggested' and public.hu_slot_filled(g.id)
     order by e.created_at, e.day_of_week, e.start_time, g.created_at;
end $function$;

CREATE OR REPLACE FUNCTION public.admin_hu_promote_suggested(_empty uuid, _suggested uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  -- Lock both classes so a seat cannot slip in between the check and the swap.
  perform 1 from public.hu_group_slots where id in (_empty, _suggested) order by id for update;
  if not exists (select 1 from public.hu_group_slots where id = _suggested and kind = 'suggested' and is_active) then
    raise exception 'not_a_student_class';
  end if;
  if not public.hu_slot_empty_4_weeks(_empty) then raise exception 'class_not_empty_4_weeks'; end if;
  if not public.hu_slot_filled(_suggested) then raise exception 'student_class_not_filled'; end if;

  update public.hu_group_slots set is_active = false, status = 'closed' where id = _empty;
  update public.hu_group_slots
     set kind = 'core', expires_at = null,
         name = regexp_replace(name, '\s*\(student time\)$', '')
   where id = _suggested;
  return 'promoted';
end $function$;

REVOKE ALL ON FUNCTION public.admin_hu_swap_hints() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_hu_promote_suggested(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_hu_swap_hints() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_hu_promote_suggested(uuid, uuid) TO authenticated;
