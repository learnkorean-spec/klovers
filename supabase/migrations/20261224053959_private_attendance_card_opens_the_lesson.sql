-- The dashboard card lists lessons whose question went out (telegram_asked_at).
-- When the question goes to Re instead of the student, stamp it too, or her card
-- would open empty.
create or replace function public.fn_ask_admin_private_attendance()
 returns integer
 language plpgsql
 security definer
 set search_path to 'pg_catalog', 'public'
as $function$
declare v_n integer;
begin
  with due as (
    select s.id, s.student_id, ts.full_name, s.session_date
      from public.student_class_sessions s
      join public.teacher_students ts on ts.id = s.student_id and ts.status = 'active'
      left join public.teacher_student_classes c on c.id = s.class_id
     where s.outcome = 'scheduled'
       and s.student_confirmed_at is null
       and s.student_declined_at is null
       and s.session_date >= current_date - 7
       and ((s.session_date + s.start_time) at time zone coalesce(c.timezone, 'Asia/Kuala_Lumpur'))
           + make_interval(mins => coalesce(c.duration_minutes, 60)) <= now() - interval '3 hours'
       and not exists (
         select 1 from public.admin_notifications n
          where n.type in ('attendance_claim', 'attendance_claim_negative')
            and n.related_user_id = s.student_id
            and n.created_at >= s.session_date - 1
            and n.message like '%on ' || to_char(s.session_date, 'DD Mon') || '%')
  ), stamped as (
    update public.student_class_sessions s
       set telegram_asked_at = now()
      from due where s.id = due.id and s.telegram_asked_at is null
  )
  insert into public.admin_notifications (message, category, type, read, related_user_id)
  select format('%s has not answered about the lesson on %s. Confirm it only if they came: nothing is charged before you do.',
                full_name, to_char(session_date, 'DD Mon')),
         'update', 'attendance_claim', false, student_id
    from due;
  get diagnostics v_n = row_count;
  return v_n;
end;
$function$;
