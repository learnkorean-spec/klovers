-- The teacher now lives in Malaysia, so her own clock moves from Asia/Bangkok
-- (UTC+7) to Asia/Kuala_Lumpur (UTC+8). Neither zone has DST, so every class
-- keeps the exact same real-world moment: only the wall-clock label changes,
-- +1 hour. Students are not affected (reminders and attendance asks resolve
-- the instant through the class's own timezone).
--
-- Idempotent on purpose: every step selects on timezone = 'Asia/Bangkok', so a
-- second run finds nothing to move. This file was applied by hand to the live
-- database; running it again via apply-migrations is a no-op.
--
-- What moves:
--   1. Open-for-trials windows (teacher_availability_rules, kind = 'available')
--      are relabelled, keeping her working hours 14:00-23:00 on her own clock.
--      fn_teacher_timezone() reads its answer from these rows, so this goes
--      first. This is the one step that is not instant-preserving: the window
--      now opens and closes one hour earlier in real time.
--   2. Her current private classes (open-ended rows, timezone Bangkok): start
--      time +1h, timezone Kuala_Lumpur. The sync trigger rewrites each class's
--      linked "blocked" rule by itself.
--   3. Every session generated from those classes: date and time +1h (rolls the
--      date if it crosses midnight), so the generator, the confirm strip and
--      the Telegram sweeps keep matching sessions to their class.
--   4. The fallback zone in four functions, used only when a row has no zone.
--
-- What does not move: classes that already ended (effective_to set) stay
-- Asia/Bangkok with their sessions: their rows carry their own zone and are
-- still correct. schedule_packages, trial_slots and matching_slots stay
-- Africa/Cairo.

-- The booking-conflict trigger would re-check each class against booked trials
-- the moment its time changes. Nothing new can overlap (same real instants),
-- but a conflict that already existed would block the move, so it is paused
-- for this migration only and switched back on at the end.
alter table public.teacher_student_classes
  disable trigger trg_student_class_no_booking_conflict;

-- 1. Availability windows
update public.teacher_availability_rules
   set timezone = 'Asia/Kuala_Lumpur'
 where kind = 'available'
   and timezone = 'Asia/Bangkok';

-- 2 and 3. Classes and their sessions, picked once so a rerun picks nothing.
create temporary table _classes_to_move on commit drop as
  select id
    from public.teacher_student_classes
   where timezone = 'Asia/Bangkok'
     and effective_to is null
     and start_time < time '23:00';

update public.teacher_student_classes
   set start_time = start_time + interval '1 hour',
       timezone   = 'Asia/Kuala_Lumpur'
 where id in (select id from _classes_to_move);

update public.student_class_sessions s
   set session_date = ((s.session_date + s.start_time) + interval '1 hour')::date,
       start_time   = ((s.session_date + s.start_time) + interval '1 hour')::time
 where s.class_id in (select id from _classes_to_move);

alter table public.teacher_student_classes
  enable trigger trg_student_class_no_booking_conflict;

-- 2b. The sync trigger drops a class's "blocked" rule when the class would wrap
-- past midnight. Solafa and Lamar's 22:30 classes now end at exactly 24:00, so
-- their four rules were removed by the moves above. Put them back, ending at
-- 23:59 (a time column cannot hold 24:00 through the trigger's own arithmetic).
-- Guarded by NOT EXISTS, so a rerun adds nothing.
insert into public.teacher_availability_rules
  (weekday, start_time, end_time, kind, timezone, note, effective_from, effective_to, student_class_id)
select c.weekday, c.start_time, time '23:59', 'blocked', c.timezone,
       coalesce(st.full_name, 'Private') || ' — private lesson', c.effective_from, c.effective_to, c.id
  from public.teacher_student_classes c
  left join public.teacher_students st on st.id = c.student_id
 where c.timezone = 'Asia/Kuala_Lumpur'
   and c.effective_to is null
   and (c.start_time + make_interval(mins => c.duration_minutes))::time <= c.start_time
   and c.start_time < time '23:59'
   and not exists (select 1 from public.teacher_availability_rules r where r.student_class_id = c.id);

-- 4. Fallback zone. Bodies are the live ones with only the literal changed.
CREATE OR REPLACE FUNCTION public.fn_teacher_timezone()
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_catalog'
AS $function$
  SELECT COALESCE(
    (SELECT r.timezone
       FROM public.teacher_availability_rules r
      WHERE r.kind = 'available'
      ORDER BY r.effective_from DESC, r.created_at DESC
      LIMIT 1),
    'Asia/Kuala_Lumpur'
  );
$function$;

CREATE OR REPLACE FUNCTION public.enforce_session_not_counted_early()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  _tz   text;
  _dur  int;
  _ends timestamptz;
begin
  if new.outcome is distinct from 'attended' and coalesce(new.counted, false) = false then
    return new;
  end if;

  if tg_op = 'UPDATE'
     and old.outcome is not distinct from new.outcome
     and old.counted is not distinct from new.counted
     and old.session_date is not distinct from new.session_date
     and old.start_time is not distinct from new.start_time
  then
    return new;
  end if;

  select c.timezone, c.duration_minutes
    into _tz, _dur
    from public.teacher_student_classes c
   where c.id = new.class_id;

  _tz  := coalesce(_tz, 'Asia/Kuala_Lumpur');
  _dur := coalesce(_dur, 0);

  _ends := ((new.session_date + new.start_time) at time zone _tz) + make_interval(mins => _dur);

  if now() < _ends then
    raise exception 'That class has not finished yet — % at % (%) ends %. You can count it once it is over; to cancel it in advance use "not held", which costs no credit.',
      to_char(new.session_date, 'Dy DD Mon'),
      to_char(new.start_time, 'HH24:MI'),
      _tz,
      to_char(_ends at time zone _tz, 'HH24:MI')
      using errcode = 'check_violation';
  end if;

  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.telegram_attendance_ask_candidates()
 RETURNS TABLE(session_id uuid, teacher_student_id uuid, full_name text, chat_id bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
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
    and tl.chat_id is not null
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

CREATE OR REPLACE FUNCTION public.telegram_class_reminder_candidates()
 RETURNS TABLE(session_id uuid, teacher_student_id uuid, full_name text, chat_id bigint, meeting_url text, session_date date, start_time time without time zone, timezone text)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  select
    s.id,
    s.student_id,
    ts.full_name,
    tl.chat_id,
    ts.meeting_url,
    s.session_date,
    s.start_time,
    coalesce(c.timezone, 'Asia/Kuala_Lumpur')
  from public.student_class_sessions s
  join public.teacher_students ts on ts.id = s.student_id
  join public.telegram_links tl on tl.teacher_student_id = s.student_id
  left join public.teacher_student_classes c on c.id = s.class_id
  where s.outcome = 'scheduled'
    and s.telegram_reminder_sent_at is null
    and tl.chat_id is not null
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
