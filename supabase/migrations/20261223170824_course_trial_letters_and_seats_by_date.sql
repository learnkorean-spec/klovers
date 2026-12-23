-- 1. Free trials of Hungarian, English and Arabic get the same letters as Korean:
--    confirmation, reminder, next step. One stamp per letter.
alter table public.personal_trial_bookings
  add column if not exists confirmation_sent_at timestamptz,
  add column if not exists reminder_sent_at timestamptz,
  add column if not exists followup_sent_at timestamptz;

create or replace function public.trigger_personal_trial_letters()
 returns void
 language plpgsql
 security definer
 set search_path to 'pg_catalog', 'public'
as $function$
begin
  perform app_private.invoke_edge('send-personal-trial-letters', '{"dry_run": false}'::jsonb, true, 60000);
end $function$;
revoke all on function public.trigger_personal_trial_letters() from public, anon, authenticated;
grant execute on function public.trigger_personal_trial_letters() to service_role;

-- 2. A Korean trial slot is reused every week, so its row still carries the
--    bookings of past dates. Count only the bookings of its current date.
create or replace function public.fn_trial_slot_seats_left(p_slot_id uuid)
 returns integer
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select greatest(
           0,
           coalesce(s.capacity, 0) - (
             select count(*)
             from public.trial_bookings b
             where b.slot_id = s.id
               and b.trial_date = s.trial_date
               and b.status <> 'cancelled'
               and coalesce(b.attendance_response, '') <> 'no'
           )
         )::integer
  from public.trial_slots s
  where s.id = p_slot_id;
$function$;
