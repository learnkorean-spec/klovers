-- Phase 1: the trial class link records attendance, and the enrolment letter follows by itself.
alter table public.trial_bookings add column if not exists attendance_source text;

create or replace function public.join_trial_class(p_token uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare b public.trial_bookings%rowtype;
begin
  select * into b from public.trial_bookings where confirmation_token = p_token;
  if not found or b.cancelled_at is not null or coalesce(b.status,'') = 'cancelled' then
    return jsonb_build_object('url', null);
  end if;
  -- Counted only around the class itself; an early click from the email still opens the room.
  if b.attended is null and b.starts_at is not null
     and now() between b.starts_at - interval '15 minutes'
                   and b.starts_at + make_interval(mins => coalesce(b.duration_min, 30)) then
    update public.trial_bookings
       set attended = true, attendance_marked_at = now(), attendance_source = 'join_link'
     where id = b.id and attended is null;
  end if;
  return jsonb_build_object('url', b.meeting_url);
end $$;
revoke all on function public.join_trial_class(uuid) from public;
grant execute on function public.join_trial_class(uuid) to anon, authenticated, service_role;

create or replace function public.telegram_trial_reminder_candidates()
returns table(booking_id uuid, name text, chat_id bigint, class_language text, meeting_url text, starts_at timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select b.id, b.name, tt.chat_id, b.class_language,
         case when b.confirmation_token is null then b.meeting_url
              else 'https://kloversegy.com/class/' || b.confirmation_token end,
         b.starts_at
  from public.trial_telegram tt
  join public.trial_bookings b on b.id = tt.booking_id
  where tt.chat_id is not null
    and tt.trial_reminder_sent_at is null
    and b.meeting_url is not null
    and coalesce(b.status, '') not in ('cancelled', 'no_show')
    and b.is_tba is not true
    and b.starts_at > now()
    and b.starts_at <= now() + interval '75 minutes';
$$;

create or replace function public.trigger_trial_attendance_letters()
returns void language plpgsql security definer set search_path to 'pg_catalog','public' as $$
begin
  perform app_private.invoke_edge('send-trial-attendance-letters', '{"auto": true, "dry_run": false}'::jsonb, true, 60000);
end $$;
revoke all on function public.trigger_trial_attendance_letters() from public, anon, authenticated;

select cron.schedule('trial-attendance-letters-hourly', '22 * * * *',
  $$set statement_timeout = '90s'; select public.trigger_trial_attendance_letters();$$);
