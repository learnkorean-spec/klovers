-- Buda Hungarian groups: a student's suggested time becomes a third, temporary
-- group class (Re, 19 Dec 2026). Rules:
--   * the two regular classes stay; at most ONE student-suggested class is open
--   * when Re confirms a 'hu_group' suggestion, the class is created and the
--     student gets seat 1 in it
--   * a suggested class that has not reached min_to_run in 14 days is closed by
--     the hu-group-followups job (students are offered a regular class or private)
--   * the class closest to filling is listed first
--   * Re can retire any class that has no seats (admin_hu_retire_slot)
-- Also: personal trials and Hungarian group suggestions are 45 minutes, not 60.

alter table public.hu_group_slots
  add column if not exists kind text not null default 'core' check (kind in ('core', 'suggested')),
  add column if not exists expires_at timestamptz,
  add column if not exists origin_suggestion uuid references public.time_suggestions(id) on delete set null;

alter table public.time_suggestions
  add column if not exists hu_seat_id uuid references public.hu_group_seats(id) on delete set null;

-- Existing personal trial suggestions were stored as 60 minutes by mistake.
update public.time_suggestions set duration_min = 45
 where source like 'personal_trial_%' and duration_min = 60;

CREATE OR REPLACE FUNCTION public.suggest_class_time(_starts_at timestamp with time zone, _timezone text, _country text, _name text, _contact text, _source text, _note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _id uuid; _n text := left(btrim(coalesce(_name,'')), 80); _c text := left(btrim(coalesce(_contact,'')), 120);
        _src text := left(coalesce(_source,'site'), 40);
begin
  if length(_n) < 2 or length(_c) < 5 then raise exception 'missing_details'; end if;
  if not exists (select 1 from pg_timezone_names where name = _timezone) then raise exception 'bad_timezone'; end if;
  if not exists (select 1 from public.get_free_times() f where f = _starts_at) then raise exception 'time_taken'; end if;
  if _src = 'hu_group' and exists (select 1 from public.hu_group_slots
                                    where kind = 'suggested' and is_active and status = 'forming') then
    raise exception 'suggested_class_open';
  end if;
  if (select count(*) from public.time_suggestions where status = 'pending' and (lower(contact) = lower(_c) or (auth.uid() is not null and user_id = auth.uid()))) >= 8
     or (select count(*) from public.time_suggestions where created_at > now() - interval '1 day') >= 40 then
    raise exception 'too_many';
  end if;
  insert into public.time_suggestions (user_id, name, contact, source, starts_at, duration_min, timezone, country, note)
  values (auth.uid(), _n, _c, _src, _starts_at,
          case when _src like 'personal_trial_%' or _src = 'hu_group' then 45 else 60 end,
          _timezone, left(coalesce(_country,''), 60), nullif(left(btrim(coalesce(_note,'')), 500), ''))
  returning id into _id;
  insert into public.admin_notifications (message, type, related_user_id)
  values (_n || case when _src = 'hu_group' then ' suggests a NEW Hungarian group time: ' else ' suggests a class time: ' end
          || to_char(_starts_at at time zone 'Asia/Kuala_Lumpur', 'Dy DD Mon HH24:MI') || ' your time ('
          || to_char(_starts_at at time zone _timezone, 'Dy HH24:MI') || ' in ' || _timezone || ', ' || left(coalesce(_country,''), 60) || ')', 'time_suggestion', _id);
  return _id;
end $function$;

CREATE OR REPLACE FUNCTION public.admin_resolve_time_suggestion(_id uuid, _confirm boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _status text; _row public.time_suggestions%rowtype; _local timestamp; _slot uuid; _seat uuid;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  select * into _row from public.time_suggestions where id = _id for update;
  if not found or _row.status <> 'pending' then return 'already_resolved'; end if;

  if _confirm and _row.source = 'hu_group' then
    if exists (select 1 from public.hu_group_slots where kind = 'suggested' and is_active and status = 'forming') then
      raise exception 'suggested_class_open';
    end if;
    _local := _row.starts_at at time zone 'Africa/Cairo';
    insert into public.hu_group_slots (name, day_of_week, start_time, timezone, duration_min, capacity, min_to_run,
                                       kind, expires_at, origin_suggestion, start_date)
    values ('Hungarian ' || trim(to_char(_local, 'Day')) || ' ' || to_char(_local, 'HH24:MI') || ' (student time)',
            extract(dow from _local)::int, _local::time, 'Africa/Cairo', 45, 8, 3,
            'suggested', now() + interval '14 days', _row.id, _local::date)
    returning id into _slot;
    insert into public.hu_group_seats (slot_id, user_id, name, contact, country, timezone)
    values (_slot, _row.user_id, _row.name, _row.contact, _row.country, _row.timezone)
    returning id into _seat;
    update public.time_suggestions set hu_seat_id = _seat where id = _id;
  end if;

  update public.time_suggestions set status = case when _confirm then 'confirmed' else 'declined' end, resolved_at = now()
   where id = _id and status = 'pending' returning status into _status;
  return coalesce(_status, 'already_resolved');
end $function$;

DROP FUNCTION IF EXISTS public.hu_group_overview();
CREATE FUNCTION public.hu_group_overview()
 RETURNS TABLE(id uuid, name text, day_of_week integer, start_time text, timezone text, duration_min integer, capacity integer, min_to_run integer, status text, taken integer, kind text, expires_at timestamptz)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with s as (
    select s.*, (select count(*)::int from public.hu_group_seats q
                  where q.slot_id = s.id and q.status in ('reserved','payment_due','paid','active')) as n
      from public.hu_group_slots s
     where s.is_active
  )
  select s.id, s.name, s.day_of_week, to_char(s.start_time, 'HH24:MI'), s.timezone,
         s.duration_min, s.capacity, s.min_to_run, s.status, s.n, s.kind, s.expires_at
    from s
   -- Closest to starting first: forming classes that already have someone.
   order by case when s.status = 'forming' and s.n > 0 and s.n < s.min_to_run then 0 else 1 end,
            case when s.status = 'forming' and s.n > 0 then s.min_to_run - s.n else 99 end,
            s.day_of_week, s.start_time
$function$;
grant execute on function public.hu_group_overview() to anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_hu_retire_slot(_slot uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  if exists (select 1 from public.hu_group_seats where slot_id = _slot and status in ('reserved','payment_due','paid','active')) then
    raise exception 'class_has_students';
  end if;
  update public.hu_group_slots set is_active = false, status = 'closed' where id = _slot;
  return 'retired';
end $function$;
revoke execute on function public.admin_hu_retire_slot(uuid) from public, anon;
grant execute on function public.admin_hu_retire_slot(uuid) to authenticated, service_role;
