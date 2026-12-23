-- Re, 23 Dec 2026: the private rule for groups too. A group student who chose
-- "pay later" is seated when the class has enough students and may attend
-- before paying. After 2 confirmed classes Re is asked: one more week, then
-- another; after that the seat is free. English, Arabic and Hungarian classes
-- have no attendance record, so there the class dates that passed are counted.
create table if not exists public.group_pay_holds (
  ref_id uuid primary key,
  kind text not null check (kind in ('enrollment','seat')),
  created_at timestamptz not null default now(),
  pay_deferrals smallint not null default 0,
  pay_deferred_until date,
  pay_alerted_at timestamptz,
  pay_closed_at timestamptz
);
alter table public.group_pay_holds enable row level security;
revoke all on public.group_pay_holds from anon, authenticated;
grant all on public.group_pay_holds to service_role;

-- The seat guard: an unpaid "pay later" booking may hold a seat.
do $do$
declare _d text := pg_get_functiondef('public.enforce_group_membership_guard()'::regprocedure); _n text;
begin
  _n := replace(_d, 'if _enrollment.approval_status is distinct from ''APPROVED'' then',
    'if exists (select 1 from public.group_pay_holds h where h.ref_id = _enrollment.id and h.pay_closed_at is null)
     and _enrollment.approval_status in (''PENDING_PAYMENT'', ''UNDER_REVIEW'') and _enrollment.deleted_at is null then
    null; -- booked with "pay later": seated before the payment
  elsif _enrollment.approval_status is distinct from ''APPROVED'' then');
  _n := replace(_n, 'if _enrollment.payment_status not in (''PAID'', ''PENDING_PAYMENT'') then',
    'if _enrollment.approval_status = ''APPROVED'' and _enrollment.payment_status not in (''PAID'', ''PENDING_PAYMENT'') then');
  if _n = _d or position('group_pay_holds' in _n) = 0 or position('= ''APPROVED'' and _enrollment.payment_status not in' in _n) = 0 then
    raise exception 'guard not patched'; end if;
  execute _n;
end $do$;

-- The payment confirmation keeps the classes already attended off the balance.
do $do$
declare _d text := pg_get_functiondef('public.admin_confirm_receipt(uuid)'::regprocedure); _n text;
begin
  _n := replace(_d, '    _remaining := _e.classes_included + _carry;
',
'    _remaining := _e.classes_included + _carry;
    -- Seated before paying: classes attended meanwhile are already off her own balance.
    IF _seat.enrollment_id = _enrollment_id AND coalesce(_e.sessions_total, 0) = _e.classes_included THEN
      _remaining := coalesce(_e.sessions_remaining, _e.classes_included);
    END IF;
');
  if _n = _d then raise exception 'confirm not patched'; end if;
  execute _n;
end $do$;

-- Seats everyone waiting with "pay later" in a class that has enough students.
create or replace function public.seat_waiting_students(_package uuid)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare _g record; _r record; _n int := 0;
begin
  select g.id, coalesce(g.min_to_run, 3) as min_to_run, coalesce(g.capacity, 8) as capacity into _g
    from pkg_groups g where g.package_id = _package and g.is_active order by g.created_at limit 1 for update;
  if _g.id is null then return 0; end if;
  if (select count(distinct user_id) from group_cohort_rows(array[_package])) < _g.min_to_run then return 0; end if;
  for _r in
    select c.user_id, c.enrollment_id from group_cohort_rows(array[_package]) c
      join enrollments e on e.id = c.enrollment_id
     where not c.seated and e.approval_status in ('PENDING_PAYMENT', 'UNDER_REVIEW') and e.admin_notes like '%[pay_later requested%'
     order by e.created_at
  loop
    exit when (select count(*) from pkg_group_members where group_id = _g.id and member_status = 'active') >= _g.capacity;
    insert into group_pay_holds (ref_id, kind) values (_r.enrollment_id, 'enrollment') on conflict (ref_id) do nothing;
    insert into pkg_group_members (group_id, user_id, member_status, enrollment_id)
    values (_g.id, _r.user_id, 'active', _r.enrollment_id)
    on conflict (group_id, user_id) do update set member_status = 'active', enrollment_id = excluded.enrollment_id, joined_at = now();
    _n := _n + 1;
  end loop;
  return _n;
end $$;
revoke all on function public.seat_waiting_students(uuid) from public, anon, authenticated;
grant execute on function public.seat_waiting_students(uuid) to service_role;

-- A released booking no longer counts for its class until it is paid.
do $do$
declare _d text := pg_get_functiondef('public.group_cohort_rows(uuid[])'::regprocedure); _n text;
begin
  _n := replace(_d, 'or (e.approval_status = ''PENDING_PAYMENT'' and e.admin_notes like ''%pay_later requested%'')',
    'or (e.approval_status = ''PENDING_PAYMENT'' and e.admin_notes like ''%pay_later requested%''
             and not exists (select 1 from public.group_pay_holds h where h.ref_id = e.id and h.pay_closed_at is not null))');
  if _n = _d then raise exception 'cohort not patched'; end if;
  execute _n;
  _d := pg_get_functiondef('public.admin_group_cohorts()'::regprocedure);
  _n := replace(_d, 'case when r.seated then '''' else '' (لم يدفع)'' end',
    'case when exists (select 1 from public.enrollments e where e.id = r.enrollment_id and e.payment_status <> ''PAID'') then '' (لم يدفع)'' else '''' end');
  if _n = _d then raise exception 'cohort names not patched'; end if;
  execute _n;
end $do$;

-- Classes that count toward the question.
create or replace function public.fn_group_classes_attended(_ref uuid, _kind text)
returns integer language sql stable security definer set search_path to 'public' as $$
  select case when _kind = 'enrollment' then
    (select count(*)::int from pkg_group_members m
       join pkg_group_sessions s on s.group_id = m.group_id and s.session_date >= m.joined_at::date
       join pkg_attendance a on a.session_id = s.id and a.user_id = m.user_id
      where m.enrollment_id = _ref and a.admin_approved and a.status = 'present')
  else
    (select count(*)::int from hu_group_seats q join hu_group_slots g on g.id = q.slot_id
       cross join lateral generate_series(greatest(g.start_date, q.created_at::date), current_date, interval '1 day') d
      where q.id = _ref and g.status = 'live' and g.start_date is not null
        and extract(dow from d)::int = g.day_of_week
        and ((d::date + g.start_time) at time zone g.timezone) + make_interval(mins => g.duration_min) < now())
  end
$$;
revoke all on function public.fn_group_classes_attended(uuid, text) from public, anon, authenticated;
grant execute on function public.fn_group_classes_attended(uuid, text) to service_role;

create or replace view public.group_pay_open with (security_invoker = true) as
  select h.*, coalesce(nullif(btrim(p.name), ''), p.email, 'طالب') as name, e.user_id, g.name as class_name,
         trim_scale(e.amount) || ' ' || coalesce(e.currency, 'EGP') as price
    from public.group_pay_holds h
    join public.enrollments e on h.kind = 'enrollment' and e.id = h.ref_id and e.deleted_at is null
     and e.payment_status <> 'PAID' and e.approval_status in ('PENDING_PAYMENT', 'REJECTED') and coalesce(e.enrollment_status, 'active') = 'active'
    left join public.pkg_group_members m on m.enrollment_id = e.id
    left join public.pkg_groups g on g.id = m.group_id
    left join public.profiles p on p.user_id = e.user_id
  union all
  select h.*, q.name, q.user_id, g.name, coalesce(q.price_label, '')
    from public.group_pay_holds h
    join public.hu_group_seats q on h.kind = 'seat' and q.id = h.ref_id and q.paid_at is null
     and (q.status = 'payment_due' or h.pay_closed_at is not null)
    join public.hu_group_slots g on g.id = q.slot_id;
revoke all on public.group_pay_open from public, anon, authenticated;

create or replace function public.fn_group_pay_defer(_ref uuid, _action text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare _h record; _today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  select * into _h from group_pay_holds where ref_id = _ref for update;
  if _h.ref_id is null then return 'not_found'; end if;
  if _h.pay_closed_at is not null then return 'closed'; end if;
  if not exists (select 1 from group_pay_open where ref_id = _ref) then return 'paid'; end if;
  if _action = 'week' then
    if _h.pay_deferred_until >= _today then return 'already'; end if;
    if _h.pay_deferrals >= 2 then return 'limit'; end if;
    update group_pay_holds set pay_deferrals = pay_deferrals + 1, pay_deferred_until = _today + 7, pay_alerted_at = null where ref_id = _ref;
    return 'deferred';
  elsif _action = 'close' then
    update group_pay_holds set pay_closed_at = now() where ref_id = _ref;
    if _h.kind = 'enrollment' then
      delete from pkg_attendance a using pkg_group_sessions s, pkg_group_members m
       where m.enrollment_id = _ref and s.group_id = m.group_id and a.session_id = s.id and a.user_id = m.user_id
         and s.session_date > _today and a.admin_approved is not true;
      update pkg_group_members set member_status = 'closed' where enrollment_id = _ref;
    else
      update hu_group_seats set status = 'released', updated_at = now() where id = _ref and status = 'payment_due';
    end if;
    return 'closed_now';
  end if;
  return 'bad_action';
end $$;
revoke all on function public.fn_group_pay_defer(uuid, text) from public, anon, authenticated;
grant execute on function public.fn_group_pay_defer(uuid, text) to service_role;

create or replace function public.admin_group_pay_defer(_ref uuid, _action text)
returns text language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  return public.fn_group_pay_defer(_ref, _action);
end $$;
revoke all on function public.admin_group_pay_defer(uuid, text) from public, anon;
grant execute on function public.admin_group_pay_defer(uuid, text) to authenticated;

-- Unpaid group students for the dashboard.
create or replace function public.admin_group_pay_holds()
returns table(ref_id uuid, user_id uuid, name text, class_name text, price text, attended integer,
              pay_deferrals integer, pay_deferred_until date, pay_alerted_at timestamptz, pay_closed_at timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select o.ref_id, o.user_id, o.name, o.class_name, o.price, public.fn_group_classes_attended(o.ref_id, o.kind),
         o.pay_deferrals::int, o.pay_deferred_until, o.pay_alerted_at, o.pay_closed_at
    from public.group_pay_open o
   where public.has_role(auth.uid(), 'admin'::app_role) and (o.pay_closed_at is null or o.pay_closed_at > now() - interval '14 days')
   order by o.pay_alerted_at nulls last, o.name
$$;
revoke all on function public.admin_group_pay_holds() from public, anon;
grant execute on function public.admin_group_pay_holds() to authenticated;

create or replace function public.fn_check_unpaid_group()
returns integer language plpgsql security definer set search_path to 'public' as $$
declare _r record; _cfg record; _n int := 0; _c int; _text text; _buttons jsonb; _today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  insert into group_pay_holds (ref_id, kind)
  select q.id, 'seat' from hu_group_seats q join hu_group_slots g on g.id = q.slot_id
   where q.status = 'payment_due' and g.status = 'live' on conflict (ref_id) do nothing;
  select * into _cfg from public.telegram_bot_config();
  for _r in select * from group_pay_open where pay_closed_at is null and (pay_deferred_until is null or pay_deferred_until < _today)
  loop
    _c := public.fn_group_classes_attended(_r.ref_id, _r.kind);
    continue when _c < 2;
    if _r.pay_deferrals >= 2 or _r.pay_alerted_at < now() - make_interval(days => 7 * (2 - _r.pay_deferrals)) then
      perform public.fn_group_pay_defer(_r.ref_id, 'close');
      _text := format('🔒 مقعد %s في %s رجع فاضي: %s حصص من غير دفع وخلصت مهلة الأسبوعين. المطلوب %s. شيليه من جروب تيليجرام لو لسه جواه.', _r.name, _r.class_name, _c, _r.price);
      _buttons := null;
      insert into admin_notifications (message, type, related_user_id)
      values (format('%s (%s): %s classes without payment and the extra weeks are over. The seat is free.', _r.name, _r.class_name, _c), 'pay_closed', _r.user_id);
    else
      continue when _r.pay_alerted_at is not null;
      _text := format(E'💳 %s (%s): %s حصص ولسه ما دفعش (%s). تسمحي بـ%s؟\nلو ما رديتيش، المقعد يتفضى يوم %s.', _r.name, _r.class_name, _c, _r.price,
                      case when _r.pay_deferrals = 0 then 'تأجيل أسبوع' else 'أسبوع كمان (آخر تأجيل)' end, to_char(_today + 7 * (2 - _r.pay_deferrals), 'DD/MM'));
      _buttons := jsonb_build_object('inline_keyboard', jsonb_build_array(jsonb_build_array(
        jsonb_build_object('text', case when _r.pay_deferrals = 0 then 'تأجيل أسبوع' else 'أسبوع كمان' end, 'callback_data', 'dg:week:' || _r.ref_id),
        jsonb_build_object('text', 'فضّي المقعد', 'callback_data', 'dg:close:' || _r.ref_id))));
      update group_pay_holds set pay_alerted_at = now() where ref_id = _r.ref_id;
      insert into admin_notifications (message, type, related_user_id)
      values (format('%s (%s): %s classes without payment (%s). Allow %s week?', _r.name, _r.class_name, _c, _r.price,
                     case when _r.pay_deferrals = 0 then 'one more' else 'another' end), 'pay_defer', _r.user_id);
    end if;
    perform net.http_post(url := 'https://api.telegram.org/bot' || _cfg.bot_token || '/sendMessage',
      body := jsonb_strip_nulls(jsonb_build_object('chat_id', _cfg.admin_chat_id, 'text', _text, 'reply_markup', _buttons)));
    _n := _n + 1;
  end loop;
  return _n;
end $$;
revoke all on function public.fn_check_unpaid_group() from public, anon, authenticated;
select cron.schedule('check-unpaid-group', '35 * * * *', $c$set statement_timeout = '60s'; select public.fn_check_unpaid_group();$c$);

-- A deleted unpaid booking gives its seat back, or hands it to the paid one
-- that replaced it (card payment), with the classes attended already counted.
create or replace function public.tg_release_deleted_group_booking()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare _paid uuid;
begin
  if new.deleted_at is null or old.deleted_at is not null or new.payment_status = 'PAID' then return new; end if;
  if not exists (select 1 from group_pay_holds where ref_id = new.id and kind = 'enrollment') then return new; end if;
  select id into _paid from enrollments where user_id = new.user_id and plan_type = 'group' and payment_status = 'PAID' and approval_status = 'APPROVED'
     and deleted_at is null and coalesce(enrollment_status, 'active') = 'active' and created_at > new.created_at order by created_at desc limit 1;
  if _paid is not null then
    update enrollments set sessions_remaining = sessions_remaining - greatest(0, new.classes_included - new.sessions_remaining) where id = _paid;
    update pkg_group_members set enrollment_id = _paid where enrollment_id = new.id;
  else
    delete from pkg_attendance a using pkg_group_sessions s, pkg_group_members m
     where m.enrollment_id = new.id and s.group_id = m.group_id and a.session_id = s.id and a.user_id = m.user_id
       and s.session_date > current_date and a.admin_approved is not true;
    update pkg_group_members set member_status = 'closed' where enrollment_id = new.id;
  end if;
  update group_pay_holds set pay_closed_at = coalesce(pay_closed_at, now()) where ref_id = new.id;
  return new;
end $$;
drop trigger if exists trg_release_deleted_group_booking on public.enrollments;
create trigger trg_release_deleted_group_booking after update of deleted_at on public.enrollments
  for each row execute function public.tg_release_deleted_group_booking();

-- Language groups: the class may start while some have not paid yet.
do $do$
declare _d text := pg_get_functiondef('public.admin_hu_go_live(uuid,text,text,date)'::regprocedure); _n text;
begin
  _n := replace(replace(_d, 'where slot_id = _slot and status = ''paid'') then', 'where slot_id = _slot and status in (''reserved'', ''payment_due'', ''paid'')) then'), 'no_paid_seats', 'no_students');
  if _n = _d then raise exception 'go live not patched'; end if;
  execute _n;
end $do$;
