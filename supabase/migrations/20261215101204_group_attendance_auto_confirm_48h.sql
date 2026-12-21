-- Re, 15 Dec 2026: a student has 48 hours to answer the attendance question;
-- with no objection the class is confirmed and billed (the existing
-- trg_pkg_attendance_approval does the billing when admin_approved turns true).
-- Applies only to questions asked from the cut-off below onward.
ALTER TABLE public.pkg_attendance ADD COLUMN IF NOT EXISTS objected_at timestamptz;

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
        format('%s says they attended the group class (%s) on %s (via Telegram). It is confirmed automatically 48 hours after the question unless you act first.',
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

CREATE OR REPLACE FUNCTION public.auto_confirm_group_attendance()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  v_n integer;
begin
  with due as (
    select a.session_id, a.user_id
      from public.pkg_attendance a
      join public.telegram_group_attendance_ask_log l
        on l.session_id = a.session_id and l.user_id = a.user_id
     where a.admin_approved is not true
       and a.objected_at is null
       and coalesce(a.status, '') <> 'excused'
       and l.asked_at >= timestamptz '2026-12-15 11:00:00+00'
       and l.asked_at <= now() - interval '48 hours'
     for update of a skip locked
  ), done as (
    update public.pkg_attendance a
       set status = 'present', admin_approved = true
      from due
     where a.session_id = due.session_id and a.user_id = due.user_id
    returning 1
  )
  select count(*) into v_n from done;

  if v_n > 0 then
    insert into public.admin_notifications (message, category, type, read)
    values (format('%s group class(es) were confirmed and billed automatically (48 hours passed with no objection).', v_n),
            'update', 'attendance_auto_confirmed', false);
  end if;
  return v_n;
end;
$function$;
REVOKE ALL ON FUNCTION public.auto_confirm_group_attendance() FROM public, anon, authenticated;

SELECT cron.schedule('group-attendance-auto-confirm-hourly', '40 * * * *',
  $$set statement_timeout = '60s'; select public.auto_confirm_group_attendance();$$);
