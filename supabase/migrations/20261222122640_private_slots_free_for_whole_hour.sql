-- Private enrollment times: an option must be free for the whole hour.
-- Before this, only the start instant was checked, with the 30-minute trial
-- duration, and trials and Google Calendar were ignored, so a student could
-- pick a time that overlapped another class (found on the first full booking
-- test, 22 Dec 2026).
create or replace function public.fn_private_slot_options(p_limit integer default 50)
returns table(day_of_week integer, day_name text, start_time text, timezone text, group_demand_count integer, is_recommended boolean)
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare
  v_step int := coalesce((select slot_minutes from public.trial_settings where id = 1), 30);
  v_dur  constant int := 60; -- private classes are one hour (trial_settings is the trial length)
  v_tz   text := 'Africa/Cairo';
begin
  return query
  with days as (
    select g::date as d from generate_series(current_date - 1, current_date + 36, interval '1 day') g
  ),
  rules as (
    select r.weekday, r.start_time, r.end_time, r.timezone
      from public.teacher_availability_rules r
     where r.kind = 'available'
       and (r.effective_from is null or r.effective_from <= current_date)
       and (r.effective_to   is null or r.effective_to   >= current_date)
  ),
  dated as (
    select r.*, (current_date + ((r.weekday - extract(dow from current_date)::int + 7) % 7)) as d
      from rules r
  ),
  bounds as (
    select ((d.d + d.start_time) at time zone d.timezone at time zone v_tz) as lo,
           ((d.d + d.end_time)   at time zone d.timezone at time zone v_tz) as hi
      from dated d
  ),
  candidates as (
    select extract(dow from g)::int as c_dow, to_char(g, 'HH24:MI') as c_start, min(g) as c_instant
      from bounds b
      cross join lateral generate_series(b.lo, b.hi - make_interval(mins => v_dur), make_interval(mins => v_step)) g
     group by 1, 2
  ),
  -- Everything that repeats every week.
  weekly as (
    select r.weekday::int as weekday, r.start_time,
           (extract(epoch from (r.end_time - r.start_time)) / 60)::int as mins,
           r.timezone, r.effective_from, r.effective_to
      from public.teacher_availability_rules r
     where r.kind = 'blocked' and r.end_time > r.start_time
    union all
    select c.weekday::int, c.start_time, coalesce(c.duration_minutes, 60), c.timezone, c.effective_from, c.effective_to
      from public.teacher_student_classes c
    union all
    select p.day_of_week::int, p.start_time, coalesce(p.duration_min, 60), p.timezone, null::date, null::date
      from public.schedule_packages p
     where p.is_active
       and exists (select 1 from public.pkg_groups g join public.pkg_group_members m on m.group_id = g.id
                    where g.package_id = p.id and g.is_active and m.member_status = 'active')
    union all
    select h.day_of_week::int, h.start_time, coalesce(h.duration_min, 60), h.timezone, null::date, null::date
      from public.hu_group_slots h where h.is_active
    union all
    select t.day_of_week::int, t.start_time::time, coalesce(t.duration_min, 30), t.timezone, null::date, null::date
      from public.trial_slots t where t.is_active and t.day_of_week is not null
  ),
  weekly_busy as (
    select (dd.d + w.start_time) at time zone w.timezone as a,
           (dd.d + w.start_time) at time zone w.timezone + make_interval(mins => w.mins) as b
      from weekly w
      join days dd on extract(dow from dd.d)::int = w.weekday
       and (w.effective_from is null or dd.d >= w.effective_from)
       and (w.effective_to   is null or dd.d <= w.effective_to)
  ),
  -- Calendar events and one-off bookings. A single appointment must not take a
  -- weekly time away, so these count only when they clash in two weeks or more.
  oneoff_busy as (
    select cb.start_at as a, cb.end_at as b from public.calendar_busy cb
    union all
    select s.starts_at, s.starts_at + make_interval(mins => coalesce(s.duration_min, 60))
      from public.time_suggestions s where s.status = 'confirmed'
    union all
    select (p.slot_date + p.start_time::time) at time zone p.timezone,
           (p.slot_date + p.start_time::time) at time zone p.timezone + make_interval(mins => coalesce(p.duration_min, 30))
      from public.personal_trial_slots p where p.is_active
  ),
  occurrences as (
    select c.c_dow, c.c_start, k,
           (c.c_instant + make_interval(days => 7 * k)) at time zone v_tz as lo,
           (c.c_instant + make_interval(days => 7 * k)) at time zone v_tz + make_interval(mins => v_dur) as hi
      from candidates c cross join generate_series(0, 3) k
  ),
  locked as (
    select o.c_dow, o.c_start from occurrences o
     where exists (select 1 from weekly_busy w where w.a < o.hi and w.b > o.lo)
    union
    select o.c_dow, o.c_start from occurrences o
     where exists (select 1 from oneoff_busy x where x.a < o.hi and x.b > o.lo)
     group by o.c_dow, o.c_start
    having count(distinct o.k) >= 2
  ),
  demand as (
    select
      case lower(ms.day) when 'sunday' then 0 when 'monday' then 1 when 'tuesday' then 2
        when 'wednesday' then 3 when 'thursday' then 4 when 'friday' then 5 when 'saturday' then 6 end as d_dow,
      ms.time as d_start,
      sum(ms.current_count) as d_count
    from public.matching_slots ms
    where ms.status <> 'full'
    group by 1, 2
  )
  select
    c.c_dow,
    case c.c_dow
      when 0 then 'Sunday' when 1 then 'Monday' when 2 then 'Tuesday'
      when 3 then 'Wednesday' when 4 then 'Thursday' when 5 then 'Friday' when 6 then 'Saturday'
    end,
    c.c_start,
    v_tz,
    coalesce(d.d_count, 0)::int,
    (coalesce(d.d_count, 0) = 0)
  from candidates c
  left join demand d on d.d_dow = c.c_dow and d.d_start = c.c_start
  where not exists (select 1 from locked l where l.c_dow = c.c_dow and l.c_start = c.c_start)
  order by (coalesce(d.d_count, 0) = 0) desc, c.c_dow, c.c_start
  limit greatest(p_limit, 1);
end;
$function$;
