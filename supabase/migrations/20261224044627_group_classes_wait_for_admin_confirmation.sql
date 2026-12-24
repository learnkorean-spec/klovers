-- Re, 24 Dec 2026: "no one is charged until I confirm on dashboard".
-- Replaces the 48 hour automatic confirmation of group classes (15 Dec 2026).
select cron.unschedule('group-attendance-auto-confirm-hourly');
drop function if exists public.auto_confirm_group_attendance();

-- A group class nobody answered about used to be confirmed by the timer, so it
-- never reached Re. Now it comes to her as a card, once per student and class.
create or replace function public.fn_ask_admin_group_attendance()
 returns integer
 language plpgsql
 security definer
 set search_path to 'pg_catalog', 'public'
as $function$
declare v_n integer;
begin
  insert into public.admin_notifications (message, category, type, read, related_user_id)
  select format('%s has not answered about the group class (%s) on %s. Confirm it only if they came: nothing is charged before you do.',
                coalesce(nullif(btrim(p.name), ''), 'A student'), g.name, to_char(s.session_date, 'DD Mon')),
         'update', 'attendance_claim', false, a.user_id
    from public.pkg_attendance a
    join public.pkg_group_sessions s on s.id = a.session_id
    join public.pkg_groups g on g.id = s.group_id and g.is_active
    join public.schedule_packages sp on sp.id = g.package_id
    join public.pkg_group_members m on m.group_id = g.id and m.user_id = a.user_id and m.member_status = 'active'
    join public.profiles p on p.user_id = a.user_id
   where a.admin_approved is not true
     and a.objected_at is null
     and s.session_date >= current_date - 7
     and ((s.session_date + sp.start_time) at time zone coalesce(sp.timezone, 'Africa/Cairo'))
         + make_interval(mins => coalesce(sp.duration_min, 60)) <= now() - interval '3 hours'
     and not exists (
       select 1 from public.admin_notifications n
        where n.type in ('attendance_claim', 'attendance_claim_negative')
          and n.related_user_id = a.user_id
          and n.created_at >= s.session_date
          and n.message like '%on ' || to_char(s.session_date, 'DD Mon') || '%');
  get diagnostics v_n = row_count;
  return v_n;
end;
$function$;
revoke all on function public.fn_ask_admin_group_attendance() from public, anon, authenticated;
grant execute on function public.fn_ask_admin_group_attendance() to service_role;
select cron.schedule('group-attendance-ask-admin', '40 * * * *', $$set statement_timeout = '60s'; select public.fn_ask_admin_group_attendance();$$);

CREATE OR REPLACE FUNCTION public.telegram_confirm_group_session(p_session_id uuid, p_user_id uuid, p_attended boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  v_name       text;
  v_date       date;
  v_group_name text;
  v_changed    boolean;
begin
  select s.session_date, g.name
    into v_date, v_group_name
    from public.pkg_group_sessions s
    join public.pkg_groups g on g.id = s.group_id
   where s.id = p_session_id;

  if v_date is null then
    raise exception 'session_not_found' using errcode = '42704';
  end if;

  select coalesce(nullif(btrim(p.name), ''), '') into v_name
    from public.profiles p where p.user_id = p_user_id;

  if p_attended then
    with upsert as (
      insert into public.pkg_attendance (session_id, user_id, status, admin_approved)
      values (p_session_id, p_user_id, 'present', false)
      on conflict (session_id, user_id) do update
        set status = 'present', objected_at = null
        where public.pkg_attendance.admin_approved is not true
      returning 1
    )
    select exists(select 1 from upsert) into v_changed;

    if v_changed then
      insert into public.admin_notifications (message, category, type, read, related_user_id)
      values (
        format('%s says they attended the group class (%s) on %s (via Telegram). Nothing is charged until you confirm it.',
               coalesce(nullif(v_name, ''), 'A student'), coalesce(v_group_name, 'group'), to_char(v_date, 'DD Mon')),
        'update', 'attendance_claim', false, p_user_id
      );
    end if;
  else
    insert into public.pkg_attendance (session_id, user_id, status, admin_approved, objected_at)
    values (p_session_id, p_user_id, 'absent', false, now())
    on conflict (session_id, user_id) do update
      set status = 'absent', objected_at = now()
      where public.pkg_attendance.admin_approved is not true;

    insert into public.admin_notifications (message, category, type, read, related_user_id)
    values (
      format('%s says they did NOT attend the group class (%s) on %s (via Telegram). Not charged automatically, please check.',
             coalesce(nullif(v_name, ''), 'A student'), coalesce(v_group_name, 'group'), to_char(v_date, 'DD Mon')),
      'update', 'attendance_claim_negative', false, p_user_id
    );
  end if;
end;
$function$;
