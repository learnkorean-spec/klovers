-- "I want to change my class" from the student dashboard.
-- Unpaid seat: moves at once (hold_my_seat). Paid seat: becomes a request that
-- the admin approves; her paid enrolment and remaining classes travel with her.
-- Also fixes the missing admin notice: only admins may insert into
-- admin_notifications, so the client-side insert was silently rejected.

create table if not exists public.class_change_requests (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null,
  from_package_id uuid not null references public.schedule_packages(id),
  to_package_id   uuid not null references public.schedule_packages(id),
  status          text not null default 'pending' check (status in ('pending','approved','declined')),
  created_at      timestamptz not null default now(),
  resolved_at     timestamptz
);
create unique index if not exists class_change_requests_one_pending
  on public.class_change_requests (user_id) where status = 'pending';
alter table public.class_change_requests enable row level security;
drop policy if exists "read own or admin" on public.class_change_requests;
create policy "read own or admin" on public.class_change_requests for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role((select auth.uid()), 'admin'::app_role));
revoke insert, update, delete on public.class_change_requests from anon, authenticated;

create or replace function public.class_time_label(_package_id uuid)
returns text language sql stable security definer set search_path to 'public' as $$
  select initcap(replace(coalesce(level,'class'),'_',' ')) || ' ' ||
         btrim(to_char(date '2026-01-04' + day_of_week, 'Dy')) || ' ' ||
         substring(start_time::text from 1 for 5) || ' (' || timezone || ')'
    from public.schedule_packages where id = _package_id
$$;
revoke all on function public.class_time_label(uuid) from public, anon, authenticated;

create or replace function public.change_my_class(_package_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  _uid  uuid := auth.uid();
  _from uuid;
  _to   record;
  _name text;
  _held jsonb;
begin
  if _uid is null then raise exception 'Not authenticated'; end if;
  select * into _to from public.schedule_packages
   where id = _package_id and is_active and coalesce(course_type,'group') = 'group';
  if not found then raise exception 'That class time is not open.'; end if;

  select coalesce(nullif(name,''), email, 'A student') into _name from public.profiles where user_id = _uid;

  select e.package_id into _from from public.enrollments e
   where e.user_id = _uid and e.deleted_at is null
     and coalesce(e.enrollment_status,'active') = 'active'
     and e.payment_status = 'PAID' and e.package_id is not null
   order by e.created_at desc limit 1;

  if _from is not null and _from <> _package_id then
    if _to.level is distinct from (select level from public.schedule_packages where id = _from) then
      raise exception 'other_level';
    end if;
    if (select count(*) from public.pkg_group_members m
          join public.pkg_groups g on g.id = m.group_id
         where g.package_id = _package_id and g.is_active
           and m.member_status = 'active' and m.user_id <> _uid) >= coalesce(_to.capacity, 8) then
      raise exception 'group_full';
    end if;
    insert into public.class_change_requests (user_id, from_package_id, to_package_id)
    values (_uid, _from, _package_id)
    on conflict (user_id) where status = 'pending'
      do update set from_package_id = excluded.from_package_id,
                    to_package_id = excluded.to_package_id, created_at = now();
    insert into public.admin_notifications (message, type, related_user_id)
    values (_name || ' (paid) asks to change class: ' || public.class_time_label(_from)
              || ' -> ' || public.class_time_label(_package_id),
            'class_change_request', _uid);
    return jsonb_build_object('status', 'requested');
  end if;

  select g.package_id into _from from public.pkg_group_members m
    join public.pkg_groups g on g.id = m.group_id
   where m.user_id = _uid and m.member_status = 'active' limit 1;

  _held := public.hold_my_seat(_package_id);

  if _from is distinct from _package_id then
    insert into public.admin_notifications (message, type, related_user_id)
    values (_name || case when _from is null then ' chose a class: '
              else ' changed class: ' || public.class_time_label(_from) || ' -> ' end
              || public.class_time_label(_package_id), 'STUDENT_CHANGED_SLOT', _uid);
  end if;
  return _held || jsonb_build_object('status', 'moved');
end $$;
revoke all on function public.change_my_class(uuid) from public, anon;
grant execute on function public.change_my_class(uuid) to authenticated;

create or replace function public.admin_resolve_class_change(_user_id uuid, _approve boolean)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  _req   public.class_change_requests;
  _pkg   public.schedule_packages;
  _group public.pkg_groups;
  _enr   uuid;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  select * into _req from public.class_change_requests
   where user_id = _user_id and status = 'pending' for update;
  if not found then return 'nothing_pending'; end if;

  if not _approve then
    update public.class_change_requests set status = 'declined', resolved_at = now() where id = _req.id;
    return 'declined';
  end if;

  select * into _pkg from public.schedule_packages where id = _req.to_package_id;
  select * into _group from public.pkg_groups
   where package_id = _pkg.id and is_active order by created_at limit 1 for update;
  if not found then
    insert into public.pkg_groups (package_id, name, capacity)
    values (_pkg.id,
            initcap(replace(coalesce(_pkg.level,'class'),'_',' ')) || ' - ' ||
              btrim(to_char(date '2026-01-04' + _pkg.day_of_week, 'Dy')) || ' ' ||
              substring(_pkg.start_time::text from 1 for 5),
            coalesce(_pkg.capacity, 8))
    returning * into _group;
  end if;

  update public.enrollments set package_id = _pkg.id, slot_id = _pkg.id
   where user_id = _user_id and deleted_at is null
     and coalesce(enrollment_status,'active') = 'active'
     and payment_status = 'PAID' and package_id = _req.from_package_id;
  select id into _enr from public.enrollments
   where user_id = _user_id and deleted_at is null and payment_status = 'PAID' and package_id = _pkg.id
   order by created_at desc limit 1;
  if _enr is null then raise exception 'No paid enrolment left to move.'; end if;

  -- pre-filled rows for classes she will no longer attend
  delete from public.pkg_attendance a using public.pkg_group_sessions s
   where a.session_id = s.id and a.user_id = _user_id and s.group_id <> _group.id
     and s.session_date >= current_date and coalesce(a.admin_approved, false) = false;
  delete from public.pkg_group_members where user_id = _user_id and group_id <> _group.id;
  insert into public.pkg_group_members (group_id, user_id, member_status, enrollment_id)
  values (_group.id, _user_id, 'active', _enr)
  on conflict (group_id, user_id) do update set member_status = 'active', enrollment_id = excluded.enrollment_id;

  insert into public.student_package_preferences (user_id, level, package_id, requested_at, updated_at)
  values (_user_id, _pkg.level, _pkg.id, now(), now())
  on conflict (user_id) do update set level = excluded.level, package_id = excluded.package_id, updated_at = now();

  update public.class_change_requests set status = 'approved', resolved_at = now() where id = _req.id;
  return 'approved';
end $$;
revoke all on function public.admin_resolve_class_change(uuid, boolean) from public, anon;
grant execute on function public.admin_resolve_class_change(uuid, boolean) to authenticated;
