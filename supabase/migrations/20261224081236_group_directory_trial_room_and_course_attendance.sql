-- Approved by Re, 24 Dec 2026. Step 1: safe ways to read what the pages need,
-- and attendance of English, Arabic and Hungarian groups that counts only after
-- she confirms it. Nothing is taken away here (step 2 does that, after deploy).

-- Group list with a head count, no room and no names, for signed-in people only.
-- A student may read only her own membership, so counting in the browser showed
-- every group as empty.
create or replace function public.group_directory()
 returns table(id uuid, name text, package_id uuid, capacity integer, min_to_run integer, is_active boolean, start_date date, active_members integer)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select g.id, g.name, g.package_id, g.capacity, g.min_to_run, g.is_active, g.start_date,
         (select count(*)::int from public.pkg_group_members m where m.group_id = g.id and m.member_status = 'active')
    from public.pkg_groups g
   where (select auth.uid()) is not null
$function$;
revoke all on function public.group_directory() from public;
grant execute on function public.group_directory() to anon, authenticated, service_role;

-- The room of one trial booking, for the holder of its private link.
create or replace function public.trial_room_by_token(p_token uuid)
 returns text
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select coalesce(s.meeting_url, b.meeting_url)
    from public.trial_bookings b
    left join public.trial_slots s on s.trial_date = b.trial_date and s.start_time = b.start_time and s.is_active
   where b.confirmation_token = p_token and b.status <> 'cancelled'
   limit 1
$function$;
revoke all on function public.trial_room_by_token(uuid) from public;
grant execute on function public.trial_room_by_token(uuid) to anon, authenticated, service_role;

create table if not exists public.hu_group_attendance (
  seat_id uuid not null references public.hu_group_seats(id) on delete cascade,
  class_date date not null,
  status text not null check (status in ('present', 'absent')),
  confirmed_at timestamptz not null default now(),
  primary key (seat_id, class_date)
);
alter table public.hu_group_attendance enable row level security;
create policy "Admins manage hu_group_attendance" on public.hu_group_attendance for all to authenticated
  using (public.has_role((select auth.uid()), 'admin'::app_role))
  with check (public.has_role((select auth.uid()), 'admin'::app_role));

create or replace function public.fn_group_classes_attended(_ref uuid, _kind text)
 returns integer
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select case when _kind = 'enrollment' then
    (select count(*)::int from pkg_group_members m
       join pkg_group_sessions s on s.group_id = m.group_id and s.session_date >= m.joined_at::date
       join pkg_attendance a on a.session_id = s.id and a.user_id = m.user_id
      where m.enrollment_id = _ref and a.admin_approved and a.status = 'present')
  else
    (select count(*)::int from hu_group_attendance x where x.seat_id = _ref and x.status = 'present')
  end
$function$;

-- Three hours after a class of a live group, Re gets one card for it.
create or replace function public.fn_ask_admin_course_group_attendance()
 returns integer
 language plpgsql
 security definer
 set search_path to 'pg_catalog', 'public'
as $function$
declare v_n integer;
begin
  insert into public.admin_notifications (message, category, type, read)
  select format('%s group %s, class on %s: confirm who came (%s waiting) in Today. Nothing is counted before you do.',
                initcap(g.course_language), g.name, to_char(d, 'DD Mon'), count(*)),
         'update', 'course_group_attendance', false
    from public.hu_group_slots g
    join public.hu_group_seats q on q.slot_id = g.id and q.status in ('payment_due', 'paid', 'active', 'reserved')
   cross join lateral generate_series(current_date - 7, current_date, interval '1 day') d
   where g.status = 'live' and g.is_active and g.start_date is not null
     and d::date >= greatest(g.start_date, q.created_at::date)
     and extract(dow from d)::int = g.day_of_week
     and ((d::date + g.start_time) at time zone g.timezone) + make_interval(mins => g.duration_min) <= now() - interval '3 hours'
     and not exists (select 1 from public.hu_group_attendance x where x.seat_id = q.id and x.class_date = d::date)
     and not exists (select 1 from public.admin_notifications n
                      where n.type = 'course_group_attendance' and n.created_at >= d::date
                        and n.message like '%' || g.name || ', class on ' || to_char(d, 'DD Mon') || ':%')
   group by g.id, g.course_language, g.name, d;
  get diagnostics v_n = row_count;
  return v_n;
end;
$function$;
revoke all on function public.fn_ask_admin_course_group_attendance() from public, anon, authenticated;
grant execute on function public.fn_ask_admin_course_group_attendance() to service_role;
select cron.schedule('course-group-attendance-ask-admin', '44 * * * *', $$set statement_timeout = '60s'; select public.fn_ask_admin_course_group_attendance();$$);
