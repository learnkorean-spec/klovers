-- Groups of every language work the same (Re, 24 Dec 2026): a student can
-- suggest a new group time for English and Arabic too, a live group is reminded
-- before each class, and Re marks who came to a free trial.
--
-- time_suggestions.source: 'hu_group' stays Hungarian. English and Arabic use
-- 'hu_group_english_level_2' and 'hu_group_arabic_fusha_level_1'.

alter table public.personal_trial_bookings add column if not exists attended boolean;
alter table public.hu_group_slots add column if not exists reminded_on date;

create or replace function public.hu_group_price_label(_country text, _course text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $function$
  select case
    when coalesce(_course, 'hungarian') = 'hungarian' then public.hu_group_price_label(_country)
    when lower(trim(coalesce(_country, ''))) = 'egypt' or public.hu_group_price_label(_country) = '$32' then '$25'
    else public.hu_group_price_label(_country)
  end
$function$;

create or replace function public.suggest_class_time(_starts_at timestamp with time zone, _timezone text, _country text, _name text, _contact text, _source text, _note text DEFAULT NULL::text)
 returns uuid
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare _id uuid; _n text := left(btrim(coalesce(_name,'')), 80); _c text := left(btrim(coalesce(_contact,'')), 120);
        _src text := left(coalesce(_source,'site'), 40);
        _group boolean; _course text;
begin
  _group := _src ~ '^hu_group(_english_level_[1-5]|_arabic_(fusha|egyptian)_level_[1-5])?$';
  _course := case when _src like 'hu_group_english%' then 'english' when _src like 'hu_group_arabic%' then 'arabic' else 'hungarian' end;
  if length(_n) < 2 or length(_c) < 5 then raise exception 'missing_details'; end if;
  if not exists (select 1 from pg_timezone_names where name = _timezone) then raise exception 'bad_timezone'; end if;
  if not exists (select 1 from public.get_free_times() f where f = _starts_at) then raise exception 'time_taken'; end if;
  if _group and exists (select 1 from public.hu_group_slots
                         where kind = 'suggested' and is_active and status = 'forming' and course_language = _course) then
    raise exception 'suggested_class_open';
  end if;
  if (select count(*) from public.time_suggestions where status = 'pending' and (lower(contact) = lower(_c) or (auth.uid() is not null and user_id = auth.uid()))) >= 8
     or (select count(*) from public.time_suggestions where created_at > now() - interval '1 day') >= 40 then
    raise exception 'too_many';
  end if;
  insert into public.time_suggestions (user_id, name, contact, source, starts_at, duration_min, timezone, country, note)
  values (auth.uid(), _n, _c, _src, _starts_at,
          case when _src like 'personal_trial_%' then 30 when _group then 45 else 60 end,
          _timezone, left(coalesce(_country,''), 60), nullif(left(btrim(coalesce(_note,'')), 500), ''))
  returning id into _id;
  insert into public.admin_notifications (message, type, related_user_id)
  values (_n || case when _group then ' suggests a NEW ' || initcap(_course) || ' group time: ' else ' suggests a class time: ' end
          || to_char(_starts_at at time zone 'Asia/Kuala_Lumpur', 'Dy DD Mon HH24:MI') || ' your time ('
          || to_char(_starts_at at time zone _timezone, 'Dy HH24:MI') || ' in ' || _timezone || ', ' || left(coalesce(_country,''), 60) || ')', 'time_suggestion', _id);
  return _id;
end $function$;

create or replace function public.admin_resolve_time_suggestion(_id uuid, _confirm boolean)
 returns text
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare _status text; _row public.time_suggestions%rowtype; _local timestamp; _slot uuid; _seat uuid;
        _m text[]; _course text; _track text; _level text;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  select * into _row from public.time_suggestions where id = _id for update;
  if not found or _row.status <> 'pending' then return 'already_resolved'; end if;

  if _confirm and _row.source ~ '^hu_group(_english_level_[1-5]|_arabic_(fusha|egyptian)_level_[1-5])?$' then
    _m := regexp_match(_row.source, '^hu_group_(english|arabic)_(?:(fusha|egyptian)_)?(level_[1-5])$');
    _course := coalesce(_m[1], 'hungarian'); _track := _m[2]; _level := coalesce(_m[3], 'level_1');
    if exists (select 1 from public.hu_group_slots where kind = 'suggested' and is_active and status = 'forming' and course_language = _course) then
      raise exception 'suggested_class_open';
    end if;
    _local := _row.starts_at at time zone 'Africa/Cairo';
    insert into public.hu_group_slots (name, day_of_week, start_time, timezone, duration_min, capacity, min_to_run,
                                       kind, expires_at, origin_suggestion, start_date, course_language, track, level)
    values (initcap(_course) || case when _m is null then '' else coalesce(' ' || initcap(_track), '') || ' ' || initcap(replace(_level, '_', ' ')) end
            || ' ' || trim(to_char(_local, 'Day')) || ' ' || to_char(_local, 'HH24:MI') || ' (student time)',
            extract(dow from _local)::int, _local::time, 'Africa/Cairo', 45, 8, 3,
            'suggested', now() + interval '14 days', _row.id, _local::date, _course, _track, _level)
    returning id into _slot;
    insert into public.hu_group_seats (slot_id, user_id, name, contact, country, timezone, price_label)
    values (_slot, _row.user_id, _row.name, _row.contact, _row.country, _row.timezone,
            public.hu_group_price_label(_row.country, _course))
    returning id into _seat;
    update public.time_suggestions set hu_seat_id = _seat where id = _id;
  end if;

  update public.time_suggestions set status = case when _confirm then 'confirmed' else 'declined' end, resolved_at = now()
   where id = _id and status = 'pending' returning status into _status;
  return coalesce(_status, 'already_resolved');
end $function$;

-- A suggested class only replaces an empty one of its own language.
create or replace function public.admin_hu_swap_hints()
 returns table(empty_slot uuid, empty_day integer, empty_time text, suggested_slot uuid, suggested_day integer, suggested_time text, suggested_taken integer, suggested_status text)
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  return query
    select e.id, e.day_of_week, to_char(e.start_time, 'HH24:MI'),
           g.id, g.day_of_week, to_char(g.start_time, 'HH24:MI'),
           (select count(*)::int from public.hu_group_seats q
             where q.slot_id = g.id and q.status in ('reserved','payment_due','paid','active')),
           g.status
      from public.hu_group_slots e
      join public.hu_group_slots g on g.course_language = e.course_language
       and g.level is not distinct from e.level and g.track is not distinct from e.track
     where e.kind = 'core' and public.hu_slot_empty_4_weeks(e.id)
       and g.kind = 'suggested' and public.hu_slot_filled(g.id)
     order by e.created_at, e.day_of_week, e.start_time, g.created_at;
end $function$;
