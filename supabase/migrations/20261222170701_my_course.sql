-- Re, 23 Dec 2026: the dashboard shows the language the student actually studies.
-- Only the caller's own rows; the class link only once her seat is paid.
create or replace function public.my_course()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  with me as (select auth.uid() as uid),
  roster as (
    select subject from teacher_students, me where user_id = me.uid and status in ('active','paused') limit 1),
  enr as (
    select course_language, created_at from enrollments, me
     where user_id = me.uid and deleted_at is null and approval_status is distinct from 'REJECTED'),
  seats as (
    select s.created_at, l.course_language, jsonb_build_object(
      'id', s.id, 'course', l.course_language, 'level', l.level, 'track', l.track,
      'day_of_week', l.day_of_week, 'start_time', l.start_time, 'timezone', l.timezone,
      'duration_min', l.duration_min, 'start_date', l.start_date, 'status', s.status,
      'pay_due_at', s.pay_due_at, 'price_label', s.price_label,
      'link_code', case when s.chat_id is null then s.link_code end,
      'meeting_url', case when s.status in ('paid','active') then l.meeting_url end) as j
      from hu_group_seats s join hu_group_slots l on l.id = s.slot_id, me
     where s.user_id = me.uid and s.status in ('reserved','payment_due','paid','active'))
  select jsonb_build_object(
    'korean', exists (select 1 from roster where subject = 'korean') or exists (select 1 from enr where course_language = 'korean'),
    'other', coalesce(
      (select subject from roster where subject <> 'korean'),
      (select course_language from enr where course_language <> 'korean' order by created_at desc limit 1),
      (select course_language from seats order by created_at desc limit 1)),
    'seats', coalesce((select jsonb_agg(j order by created_at desc) from seats), '[]'::jsonb))
  from me where me.uid is not null
$$;
revoke all on function public.my_course() from public, anon;
grant execute on function public.my_course() to authenticated;
