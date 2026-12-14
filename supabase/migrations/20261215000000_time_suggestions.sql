-- "None of these times suit me": a student suggests a time from Re's free hours.
-- Free = not busy in her Google Calendar (copied into calendar_busy, times only,
-- no titles) and not taken by a class on the site. Re confirms every request.

create table if not exists public.calendar_busy (
  start_at timestamptz not null,
  end_at   timestamptz not null check (end_at > start_at)
);
create index if not exists calendar_busy_start_idx on public.calendar_busy (start_at);

create table if not exists public.calendar_busy_sync (
  id           boolean primary key default true check (id),
  synced_at    timestamptz not null,
  synced_until timestamptz not null
);

create table if not exists public.time_suggestions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid,
  name         text not null,
  contact      text not null,
  source       text not null,
  starts_at    timestamptz not null,
  duration_min integer not null default 60,
  timezone     text not null,
  country      text not null,
  note         text,
  status       text not null default 'pending' check (status in ('pending','confirmed','declined')),
  created_at   timestamptz not null default now(),
  resolved_at  timestamptz
);

alter table public.calendar_busy enable row level security;
alter table public.calendar_busy_sync enable row level security;
alter table public.time_suggestions enable row level security;
revoke all on public.calendar_busy, public.calendar_busy_sync from anon, authenticated;
revoke insert, update, delete on public.time_suggestions from anon, authenticated;
drop policy if exists "admin or own" on public.time_suggestions;
create policy "admin or own" on public.time_suggestions for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role((select auth.uid()), 'admin'::app_role));

-- Replaces the busy copy in one go. Run by the sync job with database access only.
create or replace function public.replace_calendar_busy(_busy jsonb, _until timestamptz)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare _n integer;
begin
  delete from public.calendar_busy where true;
  insert into public.calendar_busy (start_at, end_at)
  select (b->>0)::timestamptz, (b->>1)::timestamptz from jsonb_array_elements(_busy) b;
  get diagnostics _n = row_count;
  insert into public.calendar_busy_sync (id, synced_at, synced_until) values (true, now(), _until)
  on conflict (id) do update set synced_at = now(), synced_until = excluded.synced_until;
  return _n;
end $$;
revoke all on function public.replace_calendar_busy(jsonb, timestamptz) from public, anon, authenticated;

-- Free one-hour starts, 2 to 21 days ahead, inside teaching hours (12:00 to 02:00
-- Kuala Lumpur). Returns nothing if the calendar copy is older than 3 days.
create or replace function public.get_free_times()
returns setof timestamptz language sql stable security definer set search_path to 'public' as $$
  with slot as (
    select t, t + interval '1 hour' as t_end
      from public.calendar_busy_sync s,
           generate_series(date_trunc('hour', now() + interval '48 hours') + interval '1 hour',
                           least(now() + interval '21 days', s.synced_until - interval '1 hour'),
                           interval '1 hour') t
     where s.synced_at > now() - interval '72 hours'
       and (extract(hour from t at time zone 'Asia/Kuala_Lumpur') >= 12
            or extract(hour from t at time zone 'Asia/Kuala_Lumpur') < 2)
  ),
  weekly as (
    select c.weekday::int as weekday, c.start_time, c.duration_minutes as mins, c.timezone,
           c.effective_from, c.effective_to
      from public.teacher_student_classes c
    union all
    select p.day_of_week, p.start_time, p.duration_min, p.timezone, null::date, null::date
      from public.schedule_packages p
     where exists (select 1 from public.pkg_groups g join public.pkg_group_members m on m.group_id = g.id
                    where g.package_id = p.id and g.is_active and m.member_status = 'active')
  ),
  dated as (
    select (ts.trial_date + ts.start_time::time) at time zone ts.timezone as a, ts.duration_min as mins
      from public.trial_slots ts where ts.is_active and ts.trial_date is not null
    union all
    select (p.slot_date + p.start_time::time) at time zone p.timezone, p.duration_min
      from public.personal_trial_slots p where p.is_active
    union all
    select s.starts_at, s.duration_min from public.time_suggestions s where s.status = 'confirmed'
  )
  select slot.t from slot
   where not exists (select 1 from public.calendar_busy b where b.start_at < slot.t_end and b.end_at > slot.t)
     and not exists (select 1 from dated d
                      where d.a < slot.t_end and d.a + make_interval(mins => coalesce(d.mins, 60)) > slot.t)
     and not exists (
       select 1 from weekly w
        cross join lateral (select (slot.t at time zone w.timezone)::date + o as day from (values (-1),(0),(1)) v(o)) d
        where extract(dow from d.day) = w.weekday
          and (w.effective_from is null or d.day >= w.effective_from)
          and (w.effective_to is null or d.day <= w.effective_to)
          and (d.day + w.start_time) at time zone w.timezone < slot.t_end
          and (d.day + w.start_time) at time zone w.timezone + make_interval(mins => coalesce(w.mins, 60)) > slot.t)
   order by 1
$$;
revoke all on function public.get_free_times() from public;
grant execute on function public.get_free_times() to anon, authenticated;

create or replace function public.suggest_class_time(
  _starts_at timestamptz, _timezone text, _country text,
  _name text, _contact text, _source text, _note text default null)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare _id uuid; _n text := left(btrim(coalesce(_name,'')), 80); _c text := left(btrim(coalesce(_contact,'')), 120);
begin
  if length(_n) < 2 or length(_c) < 5 then raise exception 'missing_details'; end if;
  if not exists (select 1 from pg_timezone_names where name = _timezone) then raise exception 'bad_timezone'; end if;
  if not exists (select 1 from public.get_free_times() f where f = _starts_at) then raise exception 'time_taken'; end if;
  if (select count(*) from public.time_suggestions
       where status = 'pending' and (lower(contact) = lower(_c) or (auth.uid() is not null and user_id = auth.uid()))) >= 3
     or (select count(*) from public.time_suggestions where created_at > now() - interval '1 day') >= 40 then
    raise exception 'too_many';
  end if;
  insert into public.time_suggestions (user_id, name, contact, source, starts_at, timezone, country, note)
  values (auth.uid(), _n, _c, left(coalesce(_source,'site'), 40), _starts_at, _timezone,
          left(coalesce(_country,''), 60), nullif(left(btrim(coalesce(_note,'')), 500), ''))
  returning id into _id;
  insert into public.admin_notifications (message, type, related_user_id)
  values (_n || ' suggests a class time: '
            || to_char(_starts_at at time zone 'Asia/Kuala_Lumpur', 'Dy DD Mon HH24:MI') || ' your time ('
            || to_char(_starts_at at time zone _timezone, 'Dy HH24:MI') || ' in ' || _timezone || ', '
            || left(coalesce(_country,''), 60) || ')',
          'time_suggestion', _id);
  return _id;
end $$;
revoke all on function public.suggest_class_time(timestamptz, text, text, text, text, text, text) from public;
grant execute on function public.suggest_class_time(timestamptz, text, text, text, text, text, text) to anon, authenticated;

create or replace function public.admin_resolve_time_suggestion(_id uuid, _confirm boolean)
returns text language plpgsql security definer set search_path to 'public' as $$
declare _status text;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  update public.time_suggestions
     set status = case when _confirm then 'confirmed' else 'declined' end, resolved_at = now()
   where id = _id and status = 'pending'
  returning status into _status;
  return coalesce(_status, 'already_resolved');
end $$;
revoke all on function public.admin_resolve_time_suggestion(uuid, boolean) from public, anon;
grant execute on function public.admin_resolve_time_suggestion(uuid, boolean) to authenticated;
