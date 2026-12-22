-- Re, 22 Dec 2026: group students can pay later. A booking counts for its class
-- time before it is paid, so the busiest day is offered first and the group
-- opens on Telegram at three students.

-- Who is in each class time: seated members plus bookings still waiting.
create or replace function public.group_cohort_rows(p_package_ids uuid[])
returns table(package_id uuid, user_id uuid, enrollment_id uuid, seated boolean)
language sql stable security definer set search_path to 'public'
as $$
  with seats as (
    select g.package_id, m.user_id, m.enrollment_id
      from public.pkg_groups g
      join public.pkg_group_members m on m.group_id = g.id and m.member_status = 'active'
     where g.is_active and g.package_id = any (p_package_ids)
  ),
  waiting as (
    select distinct on (e.package_id, e.user_id) e.package_id, e.user_id, e.id as enrollment_id
      from public.enrollments e
     where e.package_id = any (p_package_ids)
       and e.plan_type = 'group'
       and e.deleted_at is null
       and coalesce(e.enrollment_status, 'active') = 'active'
       and e.created_at > now() - interval '45 days'
       and e.slot_rejection_reason is null
       and (
         e.approval_status = 'UNDER_REVIEW'
         or (e.approval_status = 'PENDING_PAYMENT' and e.admin_notes like '%pay_later requested%')
         or (e.approval_status = 'APPROVED' and e.payment_status = 'PAID')
       )
       and not exists (select 1 from seats s where s.package_id = e.package_id and s.user_id = e.user_id)
     order by e.package_id, e.user_id, e.created_at desc
  )
  select s.package_id, s.user_id, s.enrollment_id, true from seats s
  union all
  select w.package_id, w.user_id, w.enrollment_id, false from waiting w
$$;
revoke all on function public.group_cohort_rows(uuid[]) from public, anon, authenticated;
grant execute on function public.group_cohort_rows(uuid[]) to service_role;

-- The enrol page ranks days by this count. Same name and columns as before.
create or replace function public.enroll_package_demand(p_package_ids uuid[])
returns table(package_id uuid, active_members integer)
language sql stable security definer set search_path to 'public'
as $$
  select r.package_id, count(distinct r.user_id)::integer
    from public.group_cohort_rows(p_package_ids) r
   where coalesce(cardinality(p_package_ids), 0) <= 200
   group by r.package_id
$$;

-- The admin Matcher list.
create or replace function public.admin_group_cohorts()
returns table(package_id uuid, level text, day_of_week integer, start_time time, min_to_run integer,
              total integer, seated integer, names text[])
language sql stable security definer set search_path to 'public'
as $$
  select sp.id, sp.level, sp.day_of_week::integer, sp.start_time,
         coalesce((select g.min_to_run from public.pkg_groups g where g.package_id = sp.id and g.is_active
                    order by g.created_at limit 1), 3)::integer,
         count(*)::integer,
         count(*) filter (where r.seated)::integer,
         array_agg(coalesce(nullif(btrim(p.name), ''), p.email, '-') || case when r.seated then '' else ' (لم يدفع)' end
                   order by r.seated desc, p.name)
    from public.group_cohort_rows(array(select id from public.schedule_packages where is_active and course_type = 'group')) r
    join public.schedule_packages sp on sp.id = r.package_id
    left join public.profiles p on p.user_id = r.user_id
   where public.has_role(auth.uid(), 'admin'::public.app_role)
   group by sp.id
   order by count(*) desc, sp.level
$$;
revoke all on function public.admin_group_cohorts() from public, anon;
grant execute on function public.admin_group_cohorts() to authenticated;
