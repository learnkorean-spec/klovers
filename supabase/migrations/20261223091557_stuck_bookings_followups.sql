-- Re, 23 Dec 2026 ("fix all"): nobody falls out of the booking flow unseen.
alter table public.calendar_jobs add column if not exists pkg_group_id uuid references public.pkg_groups(id) on delete cascade;

-- Bookings that stopped half way. stage: 'unfinished' (neither pay later nor a
-- receipt), 'no_telegram' (pay later, never pressed Start), 'waiting' (the class
-- still has too few students).
create or replace function public.fn_stuck_bookings()
returns table(enrollment_id uuid, user_id uuid, name text, email text, phone text, plan_type text, course_language text,
              level text, package_id uuid, class_name text, stage text, since timestamptz, needed integer, chat_id bigint,
              link_code text, admin_notes text)
language sql stable security definer set search_path to 'public' as $$
  with e as (
    select distinct on (e.user_id, e.plan_type, coalesce(e.course_language, 'korean')) e.*,
           coalesce(e.admin_notes, '') as notes,
           (substring(e.admin_notes from '\[pay_later requested ([0-9TZ:.\-]+)\]'))::timestamptz as asked_at
      from enrollments e
     where e.deleted_at is null and coalesce(e.enrollment_status, 'active') = 'active' and e.payment_status <> 'PAID'
       and e.approval_status = 'PENDING_PAYMENT' and coalesce(btrim(e.receipt_url), '') = '' and e.created_at > now() - interval '45 days'
     order by e.user_id, e.plan_type, coalesce(e.course_language, 'korean'), e.created_at desc
  ), x as (
    select e.*, sp.day_of_week, sp.start_time, sp.level as class_level, coalesce(l.chat_id, sl.chat_id) as chat, coalesce(l.link_code, sl.link_code) as code,
           case when e.package_id is null then null else greatest(0, coalesce((select g.min_to_run from pkg_groups g where g.package_id = e.package_id and g.is_active order by g.created_at limit 1), 3)
             - (select count(distinct c.user_id)::int from group_cohort_rows(array[e.package_id]) c)) end as missing
      from e left join schedule_packages sp on sp.id = e.package_id
      left join telegram_links l on l.user_id = e.user_id
      left join teacher_students ts on ts.user_id = e.user_id
      left join telegram_links sl on sl.teacher_student_id = ts.id
     where not exists (select 1 from enrollments n where n.user_id = e.user_id and n.plan_type = e.plan_type and n.deleted_at is null
                        and n.approval_status in ('APPROVED', 'UNDER_REVIEW') and n.created_at > e.created_at)
  )
  select distinct on (x.id) x.id, x.user_id, coalesce(nullif(btrim(p.name), ''), p.email, 'طالب'), p.email, p.phone, x.plan_type, coalesce(x.course_language, 'korean'),
         x.level, x.package_id,
         case when x.day_of_week is null then nullif(concat_ws(' ', x.preferred_day, x.preferred_time), '')
              else (case when x.class_level = 'hangul' then 'Hangul' else 'Level ' || regexp_replace(x.class_level, '\D', '', 'g') end)
                   || ' · ' || trim(to_char(date '2026-01-04' + x.day_of_week, 'Day')) || ' ' || to_char(x.start_time, 'HH24:MI') end,
         case when x.asked_at is null then 'unfinished' when x.chat is null then 'no_telegram' else 'waiting' end,
         coalesce(x.asked_at, x.created_at), x.missing, x.chat, x.code, x.notes
    from x left join profiles p on p.user_id = x.user_id
   where x.asked_at is null or x.chat is null or (x.plan_type = 'group' and x.notes not like '%[pay_later sent%')
   order by x.id
$$;
revoke all on function public.fn_stuck_bookings() from public, anon, authenticated;
grant execute on function public.fn_stuck_bookings() to service_role;

create or replace function public.admin_stuck_bookings()
returns table(enrollment_id uuid, name text, phone text, plan_type text, class_name text, stage text, since timestamptz, needed integer)
language sql stable security definer set search_path to 'public' as $$
  select s.enrollment_id, s.name, s.phone, s.plan_type, s.class_name, s.stage, s.since, s.needed
    from public.fn_stuck_bookings() s where public.has_role(auth.uid(), 'admin'::app_role) order by s.since
$$;
revoke all on function public.admin_stuck_bookings() from public, anon;
grant execute on function public.admin_stuck_bookings() to authenticated;

-- The other class at this level closest to filling, as text for the student.
create or replace function public.fn_fullest_class(_level text, _except uuid)
returns text language sql stable security definer set search_path to 'public' as $$
  select (array['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'])[sp.day_of_week + 1] || ' الساعة ' || to_char(sp.start_time, 'HH24:MI') || ' بتوقيت القاهرة'
    from schedule_packages sp
   cross join lateral (select count(distinct c.user_id) as n from group_cohort_rows(array[sp.id]) c) k
   where sp.is_active and sp.course_type = 'group' and public.placement_level_key(sp.level) = public.placement_level_key(_level)
     and sp.id is distinct from _except and k.n > 0 and k.n < coalesce(sp.capacity, 8)
   order by k.n desc limit 1
$$;
revoke all on function public.fn_fullest_class(text, uuid) from public, anon, authenticated;
grant execute on function public.fn_fullest_class(text, uuid) to service_role;
