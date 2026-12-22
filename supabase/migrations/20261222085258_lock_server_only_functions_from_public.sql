-- 22 Dec 2026. These SECURITY DEFINER functions have no caller check of their
-- own and were executable with the public anon key (create a class session,
-- confirm group attendance, look a student up by name, fire Telegram jobs).
-- Only edge functions (service_role) and pg_cron (owner) call them.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in (
      'admin_create_exception_session','admin_find_linked_student','telegram_confirm_group_session',
      'telegram_payment_ask_candidates','telegram_student_locale',
      'trigger_facebook_telegram_sync','trigger_post_scheduled_telegram_posts','trigger_telegram_attendance_asks',
      'trigger_telegram_class_reminders','trigger_telegram_group_attendance_asks',
      'trigger_telegram_group_class_reminders','trigger_telegram_payment_asks')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to service_role', f.sig);
  end loop;
end $$;
