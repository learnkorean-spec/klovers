-- Re, 23 Dec 2026: a private student keeps her weekly time from the moment she
-- books and may attend before paying. After 2 classes without payment Re is
-- asked: one more week, then another week; after that the time is released.
alter table public.student_bundles
  add column if not exists pay_deferrals smallint not null default 0,
  add column if not exists pay_deferred_until date,
  add column if not exists pay_alerted_at timestamptz,
  add column if not exists pay_closed_at timestamptz;

-- Drops an unpaid website booking that never had a class: replaced by a newer
-- one, or its enrollment was deleted. One with classes behind it is only closed.
create or replace function public.fn_release_unpaid_booking(_bundle uuid, _reason text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare _b record;
begin
  select * into _b from student_bundles where id = _bundle and paid_on is null and status = 'active' and note like 'enrollment:%' for update;
  if _b.id is null then return; end if;
  if public.fn_bundle_classes_passed(_bundle) > 0 then
    perform public.fn_pay_defer(_bundle, 'close');
    return;
  end if;
  perform set_config('app.system_actor', 'website_booking', true);
  delete from student_class_sessions where bundle_id = _bundle and outcome = 'scheduled';
  delete from teacher_student_classes where note = _b.note and student_id = _b.student_id;
  update student_bundles set status = 'cancelled', voided_reason = _reason, voided_at = now() where id = _bundle;
  perform set_config('app.system_actor', '', true);
end $$;
revoke all on function public.fn_release_unpaid_booking(uuid, text) from public, anon, authenticated;
grant execute on function public.fn_release_unpaid_booking(uuid, text) to service_role;

create or replace function public.tg_release_deleted_booking()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.deleted_at is not null and old.deleted_at is null then
    perform public.fn_release_unpaid_booking(b.id, 'The booking was deleted') from student_bundles b
      where b.note = 'enrollment:' || new.id and b.paid_on is null;
  end if;
  return new;
end $$;
drop trigger if exists trg_release_deleted_booking on public.enrollments;
create trigger trg_release_deleted_booking after update of deleted_at on public.enrollments
  for each row execute function public.tg_release_deleted_booking();

-- The package of a website booking: made unpaid when she books, marked paid when
-- the payment is confirmed. Called by the pay-later code (service role).
create or replace function public.upsert_booking_bundle(
  _student uuid, _enrollment uuid, _label text, _classes int, _price numeric, _currency text, _start date, _paid boolean)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare _id uuid; _note text := 'enrollment:' || _enrollment; _today date := (now() at time zone 'Africa/Cairo')::date;
begin
  perform set_config('app.system_actor', 'website_booking', true);
  select id into _id from student_bundles where student_id = _student and note = _note for update;
  if _id is null then
    insert into student_bundles (student_id, source, label, total_classes, total_price, currency, purchased_on, paid_on,
        coverage_start, note, payment_confirmation_sent_at, payment_ask_sent_at, telegram_payment_ask_sent_at)
    values (_student, 'custom', _label, _classes, _price, _currency, _today, case when _paid then _today end,
        _start, _note, case when _paid then now() end, now(), now())
    returning id into _id;
  elsif _paid then
    update student_bundles set paid_on = coalesce(paid_on, _today), pay_closed_at = null, status = 'active', voided_reason = null, voided_at = null,
        payment_confirmation_sent_at = coalesce(payment_confirmation_sent_at, now()) where id = _id;
  else
    update student_bundles set label = _label, total_classes = _classes, total_price = _price, currency = _currency
     where id = _id and paid_on is null and status = 'active';
  end if;
  perform set_config('app.system_actor', '', true);
  return _id;
end $$;
revoke all on function public.upsert_booking_bundle(uuid,uuid,text,int,numeric,text,date,boolean) from public, anon, authenticated;
grant execute on function public.upsert_booking_bundle(uuid,uuid,text,int,numeric,text,date,boolean) to service_role;

-- Classes of this package that have already passed. One she said she missed, or
-- that was excused or cancelled, does not count.
create or replace function public.fn_bundle_classes_passed(_bundle uuid)
returns int language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from student_class_sessions s left join teacher_student_classes c on c.id = s.class_id
   where s.bundle_id = _bundle and s.outcome not in ('absent_excused','cancelled_no_charge') and s.student_declined_at is null
     and ((s.session_date + s.start_time) at time zone coalesce(c.timezone, 'Asia/Kuala_Lumpur'))
         + make_interval(mins => coalesce(c.duration_minutes, 60)) < now()
$$;
revoke all on function public.fn_bundle_classes_passed(uuid) from public, anon, authenticated;
grant execute on function public.fn_bundle_classes_passed(uuid) to service_role;

-- 'week': one more week (2 at most). 'close': the weekly time is free again.
create or replace function public.fn_pay_defer(_bundle uuid, _action text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare _b record; _today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  select b.*, t.full_name into _b from student_bundles b join teacher_students t on t.id = b.student_id where b.id = _bundle for update of b;
  if _b.id is null then return 'not_found'; end if;
  if _b.paid_on is not null then return 'paid'; end if;
  if _b.pay_closed_at is not null then return 'closed'; end if;
  if _action = 'week' then
    -- A second tap on the same question changes nothing.
    if _b.pay_deferred_until >= _today then return 'already'; end if;
    if _b.pay_deferrals >= 2 then return 'limit'; end if;
    update student_bundles set pay_deferrals = pay_deferrals + 1, pay_deferred_until = _today + 7, pay_alerted_at = null where id = _bundle;
    return 'deferred';
  elsif _action = 'close' then
    update student_bundles set pay_closed_at = now() where id = _bundle;
    delete from student_class_sessions s
     where s.bundle_id = _bundle and s.outcome = 'scheduled' and s.session_date > _today;
    -- The note changes so that a later payment books her a time again.
    delete from teacher_student_classes where note = _b.note and effective_from > _today;
    update teacher_student_classes set effective_to = least(effective_to, _today), note = 'closed:' || note where note = _b.note;
    return 'closed_now';
  end if;
  return 'bad_action';
end $$;
revoke all on function public.fn_pay_defer(uuid, text) from public, anon, authenticated;
grant execute on function public.fn_pay_defer(uuid, text) to service_role;

create or replace function public.admin_pay_defer(_bundle uuid, _action text)
returns text language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  return public.fn_pay_defer(_bundle, _action);
end $$;
revoke all on function public.admin_pay_defer(uuid, text) from public, anon;
grant execute on function public.admin_pay_defer(uuid, text) to authenticated;

create or replace function public.fn_check_unpaid_private()
returns int language plpgsql security definer set search_path to 'public' as $$
declare _r record; _cfg record; _n int := 0; _text text; _buttons jsonb; _today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  select * into _cfg from public.telegram_bot_config();
  for _r in
    select b.id, b.total_price, b.currency, b.pay_deferrals, b.pay_deferred_until, b.pay_alerted_at, t.full_name, t.user_id,
           public.fn_bundle_classes_passed(b.id) as passed
      from student_bundles b
      join teacher_students t on t.id = b.student_id and t.status = 'active'
      join enrollments e on b.note = 'enrollment:' || e.id
     where b.status = 'active' and b.paid_on is null and b.pay_closed_at is null and b.total_price > 0
       and e.deleted_at is null and e.payment_status <> 'PAID' and e.approval_status in ('PENDING_PAYMENT','REJECTED')
       and (b.pay_deferred_until is null or b.pay_deferred_until < _today)
  loop
    continue when _r.passed < 2;
    -- Two extra weeks is the most, whether Re gave them or did not answer.
    if _r.pay_deferrals >= 2 or _r.pay_alerted_at < now() - make_interval(days => 7 * (2 - _r.pay_deferrals)) then
      perform public.fn_pay_defer(_r.id, 'close');
      _text := format('🔒 اتقفل ميعاد %s: عدّت %s حصص من غير دفع وخلصت مهلة الأسبوعين. المطلوب %s %s. الميعاد رجع متاح لغيره على الموقع، وامسحي حصصه الجاية من جوجل كالندر.',
                      _r.full_name, _r.passed, trim_scale(_r.total_price), _r.currency);
      _buttons := null;
      insert into admin_notifications (message, type, related_user_id)
      values (format('%s: %s classes without payment and the extra weeks are over. The weekly time is released.', _r.full_name, _r.passed), 'pay_closed', _r.user_id);
    else
      continue when _r.pay_alerted_at is not null;
      _text := format(E'💳 %s: عدّت %s حصص ولسه ما دفعش (%s %s). تسمحي بـ%s؟\nلو ما رديتيش، الميعاد يتقفل يوم %s.', _r.full_name, _r.passed,
                      trim_scale(_r.total_price), _r.currency, case when _r.pay_deferrals = 0 then 'تأجيل أسبوع' else 'أسبوع كمان (آخر تأجيل)' end, to_char(_today + 7 * (2 - _r.pay_deferrals), 'DD/MM'));
      _buttons := jsonb_build_object('inline_keyboard', jsonb_build_array(jsonb_build_array(
        jsonb_build_object('text', case when _r.pay_deferrals = 0 then 'تأجيل أسبوع' else 'أسبوع كمان' end, 'callback_data', 'df:week:' || _r.id),
        jsonb_build_object('text', 'اقفلي الميعاد', 'callback_data', 'df:close:' || _r.id))));
      update student_bundles set pay_alerted_at = now() where id = _r.id;
      insert into admin_notifications (message, type, related_user_id)
      values (format('%s: %s classes passed without payment (%s %s). Allow %s week?', _r.full_name, _r.passed,
                     trim_scale(_r.total_price), _r.currency, case when _r.pay_deferrals = 0 then 'one more' else 'another' end), 'pay_defer', _r.user_id);
    end if;
    perform net.http_post(url := 'https://api.telegram.org/bot' || _cfg.bot_token || '/sendMessage',
      body := jsonb_strip_nulls(jsonb_build_object('chat_id', _cfg.admin_chat_id, 'text', _text, 'reply_markup', _buttons)));
    _n := _n + 1;
  end loop;
  return _n;
end $$;
revoke all on function public.fn_check_unpaid_private() from public, anon, authenticated;

select cron.schedule('check-unpaid-private', '25 * * * *', $c$set statement_timeout = '60s'; select public.fn_check_unpaid_private();$c$);
