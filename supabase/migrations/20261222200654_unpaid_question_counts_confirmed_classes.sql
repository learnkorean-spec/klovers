-- Re, 23 Dec 2026: a class counts only when it is confirmed: the student answers
-- the bot, then Re confirms on the dashboard (student_class_sessions.counted).
create or replace function public.fn_bundle_classes_passed(_bundle uuid)
returns int language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from student_class_sessions s where s.bundle_id = _bundle and s.counted
$$;

-- A lesson whose day has come, confirmed or not, is never deleted with its booking.
create or replace function public.fn_release_unpaid_booking(_bundle uuid, _reason text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare _b record;
begin
  select * into _b from student_bundles where id = _bundle and paid_on is null and status = 'active' and note like 'enrollment:%' for update;
  if _b.id is null then return; end if;
  if exists (select 1 from student_class_sessions where bundle_id = _bundle
              and (counted or session_date <= (now() at time zone 'Asia/Kuala_Lumpur')::date)) then
    perform public.fn_pay_defer(_bundle, 'close');
    return;
  end if;
  perform set_config('app.system_actor', 'website_booking', true);
  delete from student_class_sessions where bundle_id = _bundle and outcome = 'scheduled';
  delete from teacher_student_classes where note = _b.note and student_id = _b.student_id;
  update student_bundles set status = 'cancelled', voided_reason = _reason, voided_at = now() where id = _bundle;
  perform set_config('app.system_actor', '', true);
end $$;

-- Same wording as the rule: classes attended and confirmed.
do $do$
declare _d text := pg_get_functiondef('public.fn_check_unpaid_private()'::regprocedure); _n text;
begin
  _n := replace(replace(_d, 'عدّت %s حصص ولسه ما دفعش', 'اتأكد حضور %s حصص ولسه ما دفعش'),
                'عدّت %s حصص من غير دفع', 'اتأكد حضور %s حصص من غير دفع');
  _n := replace(_n, 'classes passed without payment', 'confirmed classes without payment');
  if _n = _d then raise exception 'wording not found'; end if;
  execute _n;
end $do$;
