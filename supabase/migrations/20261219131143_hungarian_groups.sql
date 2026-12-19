-- Hungarian group classes, same idea as the Korean groups: the student picks a
-- weekly class and reserves a seat; when 3 seats are taken the bot asks all of
-- them to pay (48 hours); Re confirms each payment; one click makes the group
-- live (max 8). Kept apart from schedule_packages / pkg_groups on purpose: those
-- are tied to Korean levels in ~37 files.
--
-- Also: get_free_times() (read from the live database 2026-12-19, every clause
-- kept) now treats these weekly classes as busy, so "Suggest a time" never offers
-- the same hour.

create table if not exists public.hu_group_slots (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  day_of_week   integer not null check (day_of_week between 0 and 6),
  start_time    time not null,
  timezone      text not null default 'Africa/Cairo',
  duration_min  integer not null default 45,
  capacity      integer not null default 8 check (capacity >= 1),
  min_to_run    integer not null default 3 check (min_to_run >= 1),
  is_active     boolean not null default true,
  status        text not null default 'forming' check (status in ('forming','live','closed')),
  meeting_url   text,
  telegram_invite_url text,
  start_date    date,
  created_at    timestamptz not null default now()
);

create table if not exists public.hu_group_seats (
  id               uuid primary key default gen_random_uuid(),
  slot_id          uuid not null references public.hu_group_slots(id) on delete cascade,
  user_id          uuid,
  name             text not null,
  contact          text not null,
  country          text,
  timezone         text,
  link_code        text not null unique default left(replace(gen_random_uuid()::text, '-', ''), 20),
  chat_id          bigint,
  tg_user_id       bigint,
  tg_username      text,
  linked_at        timestamptz,
  status           text not null default 'reserved'
                     check (status in ('reserved','payment_due','paid','active','released')),
  pay_requested_at timestamptz,
  pay_due_at       timestamptz,
  paid_at          timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists hu_group_seats_slot_idx on public.hu_group_seats (slot_id, status);
create index if not exists hu_group_seats_chat_idx on public.hu_group_seats (chat_id);

alter table public.hu_group_slots enable row level security;
alter table public.hu_group_seats enable row level security;
revoke all on public.hu_group_slots, public.hu_group_seats from anon, authenticated;
grant select on public.hu_group_slots, public.hu_group_seats to authenticated;
drop policy if exists "admin reads hu slots" on public.hu_group_slots;
create policy "admin reads hu slots" on public.hu_group_slots for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::app_role));
drop policy if exists "admin reads hu seats" on public.hu_group_seats;
create policy "admin reads hu seats" on public.hu_group_seats for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::app_role));

insert into public.hu_group_slots (name, day_of_week, start_time)
select v.n, v.d, v.t::time from (values
  ('Hungarian Monday evening', 1, '19:00'),
  ('Hungarian Wednesday morning', 3, '11:00')
) v(n, d, t)
where not exists (select 1 from public.hu_group_slots);

-- What the public page shows: each class and how many seats are taken.
create or replace function public.hu_group_overview()
returns table (id uuid, name text, day_of_week int, start_time text, timezone text,
               duration_min int, capacity int, min_to_run int, status text, taken int)
language sql stable security definer set search_path to 'public' as $$
  select s.id, s.name, s.day_of_week, to_char(s.start_time, 'HH24:MI'), s.timezone,
         s.duration_min, s.capacity, s.min_to_run, s.status,
         (select count(*)::int from public.hu_group_seats q
           where q.slot_id = s.id and q.status in ('reserved','payment_due','paid','active'))
    from public.hu_group_slots s
   where s.is_active
   order by s.day_of_week, s.start_time
$$;
revoke all on function public.hu_group_overview() from public;
grant execute on function public.hu_group_overview() to anon, authenticated;

-- Reserve a seat (free). Returns the code for the one-tap Telegram link.
create or replace function public.hu_reserve_seat(
  _slot uuid, _name text, _contact text, _country text, _timezone text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  _n text := left(btrim(coalesce(_name,'')), 80);
  _c text := left(btrim(coalesce(_contact,'')), 120);
  _slot_row public.hu_group_slots%rowtype;
  _taken int; _code text; _seat uuid;
begin
  if length(_n) < 2 or length(_c) < 5 then raise exception 'missing_details'; end if;
  if _timezone is not null and not exists (select 1 from pg_timezone_names where name = _timezone) then
    raise exception 'bad_timezone';
  end if;
  select * into _slot_row from public.hu_group_slots where id = _slot and is_active for update;
  if not found then raise exception 'slot_not_found'; end if;
  select count(*) into _taken from public.hu_group_seats
   where slot_id = _slot and status in ('reserved','payment_due','paid','active');
  if _taken >= _slot_row.capacity then raise exception 'class_full'; end if;
  if exists (select 1 from public.hu_group_seats
              where slot_id = _slot and lower(contact) = lower(_c)
                and status in ('reserved','payment_due','paid','active')) then
    raise exception 'already_reserved';
  end if;
  if (select count(*) from public.hu_group_seats where created_at > now() - interval '1 day') >= 40 then
    raise exception 'too_many';
  end if;
  insert into public.hu_group_seats (slot_id, user_id, name, contact, country, timezone)
  values (_slot, auth.uid(), _n, _c, left(coalesce(_country,''), 60), _timezone)
  returning link_code, id into _code, _seat;
  insert into public.admin_notifications (message, type, related_user_id)
  values (_n || ' reserved a seat in "' || _slot_row.name || '" (' || (_taken + 1) || ' of ' || _slot_row.min_to_run || ' needed)',
          'hu_group_seat', _seat);
  return _code;
end $$;
revoke all on function public.hu_reserve_seat(uuid, text, text, text, text) from public;
grant execute on function public.hu_reserve_seat(uuid, text, text, text, text) to anon, authenticated;

create or replace function public.admin_hu_confirm_payment(_seat uuid)
returns text language plpgsql security definer set search_path to 'public' as $$
declare _s text;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  update public.hu_group_seats
     set status = case when (select g.status from public.hu_group_slots g where g.id = slot_id) = 'live'
                       then 'active' else 'paid' end,
         paid_at = now(), updated_at = now()
   where id = _seat and status in ('reserved','payment_due')
  returning status into _s;
  return coalesce(_s, 'already_resolved');
end $$;
revoke all on function public.admin_hu_confirm_payment(uuid) from public, anon;
grant execute on function public.admin_hu_confirm_payment(uuid) to authenticated;

create or replace function public.admin_hu_release_seat(_seat uuid)
returns text language plpgsql security definer set search_path to 'public' as $$
declare _s text;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  update public.hu_group_seats set status = 'released', updated_at = now()
   where id = _seat and status <> 'released' returning status into _s;
  return coalesce(_s, 'already_resolved');
end $$;
revoke all on function public.admin_hu_release_seat(uuid) from public, anon;
grant execute on function public.admin_hu_release_seat(uuid) to authenticated;

-- Go live: needs the class link; every paid seat becomes active. The bot sends
-- the links to those students (hu-group-followups picks up status 'live').
create or replace function public.admin_hu_go_live(
  _slot uuid, _meeting_url text, _telegram_invite_url text, _start_date date)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare _n integer;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  if coalesce(btrim(_meeting_url), '') = '' then raise exception 'meeting_url_required'; end if;
  if not exists (select 1 from public.hu_group_seats where slot_id = _slot and status = 'paid') then
    raise exception 'no_paid_seats';
  end if;
  update public.hu_group_slots
     set status = 'live', meeting_url = btrim(_meeting_url),
         telegram_invite_url = nullif(btrim(coalesce(_telegram_invite_url,'')), ''),
         start_date = _start_date
   where id = _slot;
  update public.hu_group_seats set status = 'active', updated_at = now()
   where slot_id = _slot and status = 'paid';
  get diagnostics _n = row_count;
  return _n;
end $$;
revoke all on function public.admin_hu_go_live(uuid, text, text, date) from public, anon;
grant execute on function public.admin_hu_go_live(uuid, text, text, date) to authenticated;

-- get_free_times: live definition plus the Hungarian weekly classes as busy.
create or replace function public.get_free_times()
 returns setof timestamp with time zone
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with slot as (
    select t, t + interval '1 hour' as t_end
      from public.calendar_busy_sync s,
           generate_series(date_trunc('hour', now() + interval '48 hours') + interval '1 hour',
                           least(now() + interval '21 days', s.synced_until - interval '1 hour'), interval '1 hour') t
     where s.synced_at > now() - interval '72 hours'
       and (extract(hour from t at time zone 'Asia/Kuala_Lumpur') >= 12 or extract(hour from t at time zone 'Asia/Kuala_Lumpur') < 2)
  ),
  weekly as (
    select c.weekday::int as weekday, c.start_time, c.duration_minutes as mins, c.timezone, c.effective_from, c.effective_to
      from public.teacher_student_classes c
    union all
    select p.day_of_week, p.start_time, p.duration_min, p.timezone, null::date, null::date
      from public.schedule_packages p
     where exists (select 1 from public.pkg_groups g join public.pkg_group_members m on m.group_id = g.id
                    where g.package_id = p.id and g.is_active and m.member_status = 'active')
    union all
    select h.day_of_week, h.start_time, h.duration_min, h.timezone, null::date, null::date
      from public.hu_group_slots h where h.is_active
  ),
  dated as (
    select (ts.trial_date + ts.start_time::time) at time zone ts.timezone as a, ts.duration_min as mins
      from public.trial_slots ts where ts.is_active and ts.trial_date is not null
    union all
    select (p.slot_date + p.start_time::time) at time zone p.timezone, p.duration_min from public.personal_trial_slots p where p.is_active
    union all
    select s.starts_at, s.duration_min from public.time_suggestions s where s.status = 'confirmed'
  )
  select slot.t from slot
   where not exists (select 1 from public.calendar_busy b where b.start_at < slot.t_end and b.end_at > slot.t)
     and not exists (select 1 from dated d where d.a < slot.t_end and d.a + make_interval(mins => coalesce(d.mins, 60)) > slot.t)
     and not exists (
       select 1 from weekly w
        cross join lateral (select (slot.t at time zone w.timezone)::date + o as day from (values (-1),(0),(1)) v(o)) d
        where extract(dow from d.day) = w.weekday
          and (w.effective_from is null or d.day >= w.effective_from)
          and (w.effective_to is null or d.day <= w.effective_to)
          and (d.day + w.start_time) at time zone w.timezone < slot.t_end
          and (d.day + w.start_time) at time zone w.timezone + make_interval(mins => coalesce(w.mins, 60)) > slot.t)
   order by 1
$function$;

-- The bot job: every 15 minutes (asks for payment at 3 seats, frees unpaid seats,
-- sends links to a live group). The function itself is deployed with the others.
create or replace function public.trigger_hu_group_followups()
returns void language plpgsql security definer set search_path to 'pg_catalog', 'public' as $$
begin
  perform app_private.invoke_edge('hu-group-followups', '{}'::jsonb, false, 60000);
end $$;
revoke all on function public.trigger_hu_group_followups() from public, anon, authenticated;

select cron.schedule('hu-group-followups', '*/15 * * * *',
  $$set statement_timeout = '90s'; select public.trigger_hu_group_followups();$$);
