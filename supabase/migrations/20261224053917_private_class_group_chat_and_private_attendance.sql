-- Re, 24 Dec 2026: "all linked same for all students". My students (private
-- classes) follow the same rule as the group classes: the reminder with the
-- Meet link is one message in the class's Telegram group, the attendance
-- question goes to the student's private chat only.

-- The class's Telegram group. telegram_links.chat_id is her own chat with the
-- bot; keeping both in that one column meant linking one erased the other.
alter table public.teacher_students add column if not exists telegram_group_chat_id bigint;
comment on column public.teacher_students.telegram_group_chat_id is
  'Telegram group of this student''s class (negative id). Students taught together share it. Her own chat with the bot is telegram_links.chat_id.';

update public.teacher_students t set telegram_group_chat_id = l.chat_id
  from public.telegram_links l
 where l.teacher_student_id = t.id and l.chat_id < 0 and t.telegram_group_chat_id is null;

-- Linked privately already, so their group was no longer on record.
update public.teacher_students set telegram_group_chat_id = -5345177752
 where id in ('da44e251-e28c-44be-b600-2720fa951f59', '4970ae47-04ad-4459-9198-74cfe80c00cb');
update public.teacher_students set telegram_group_chat_id = -1005924572866
 where id = '37d1b92a-24b5-4c0a-8f3a-17330d23c3fd';

create or replace function public.telegram_class_reminder_candidates()
 returns table(session_id uuid, teacher_student_id uuid, full_name text, chat_id bigint, meeting_url text, session_date date, start_time time without time zone, timezone text)
 language sql
 stable
 set search_path to 'public'
as $function$
  select
    s.id,
    s.student_id,
    ts.full_name,
    coalesce(gc.chat_id, tl.chat_id),
    ts.meeting_url,
    s.session_date,
    s.start_time,
    coalesce(c.timezone, 'Asia/Kuala_Lumpur')
  from public.student_class_sessions s
  join public.teacher_students ts on ts.id = s.student_id
  left join public.telegram_links tl on tl.teacher_student_id = s.student_id
  -- Her class's group, unless the bot is known to be out of it.
  left join public.telegram_chats gc on gc.chat_id = ts.telegram_group_chat_id
                                    and coalesce(gc.bot_status, '') not in ('left', 'kicked', 'unreachable')
  left join public.teacher_student_classes c on c.id = s.class_id
  where s.outcome = 'scheduled'
    and s.telegram_reminder_sent_at is null
    and coalesce(gc.chat_id, tl.chat_id) is not null
    and coalesce(btrim(ts.meeting_url), '') <> ''
    and (
      (s.session_date::timestamp + s.start_time)
        at time zone coalesce(c.timezone, 'Asia/Kuala_Lumpur')
    ) > now()
    and (
      (s.session_date::timestamp + s.start_time)
        at time zone coalesce(c.timezone, 'Asia/Kuala_Lumpur')
    ) <= now() + interval '15 minutes';
$function$;

-- Same as before, private chats only (a group chat id is negative).
create or replace function public.telegram_attendance_ask_candidates()
 returns table(session_id uuid, teacher_student_id uuid, full_name text, chat_id bigint)
 language sql
 stable
 set search_path to 'public'
as $function$
  select
    s.id,
    s.student_id,
    ts.full_name,
    tl.chat_id
  from public.student_class_sessions s
  join public.teacher_students ts on ts.id = s.student_id
  join public.telegram_links tl on tl.teacher_student_id = s.student_id
  left join public.teacher_student_classes c on c.id = s.class_id
  where s.outcome = 'scheduled'
    and s.telegram_asked_at is null
    and tl.chat_id > 0
    and (
      ((s.session_date::timestamp + s.start_time)
        at time zone coalesce(c.timezone, 'Asia/Kuala_Lumpur'))
        + make_interval(mins => coalesce(c.duration_minutes, 60))
    ) <= now()
    and (
      ((s.session_date::timestamp + s.start_time)
        at time zone coalesce(c.timezone, 'Asia/Kuala_Lumpur'))
        + make_interval(mins => coalesce(c.duration_minutes, 60))
    ) >= now() - interval '30 hours';
$function$;

-- The private twin of fn_ask_admin_group_attendance: 3 hours after a class
-- nobody answered about, Re gets one card. It only asks; nothing is counted.
-- (Body replaced by 20261224053959.)
create or replace function public.fn_ask_admin_private_attendance()
 returns integer
 language plpgsql
 security definer
 set search_path to 'pg_catalog', 'public'
as $function$
begin
  return 0;
end;
$function$;
revoke all on function public.fn_ask_admin_private_attendance() from public, anon, authenticated;
grant execute on function public.fn_ask_admin_private_attendance() to service_role;

select cron.schedule('private-attendance-ask-admin', '42 * * * *',
  $cron$set statement_timeout = '60s'; select public.fn_ask_admin_private_attendance();$cron$);
