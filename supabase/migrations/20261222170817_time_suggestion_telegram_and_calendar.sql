-- Re, 23 Dec 2026: a new time suggestion reaches her on Telegram, and a
-- confirmed one goes onto her Google Calendar with a Meet link by itself.
alter table public.time_suggestions
  add column if not exists meeting_url text,
  add column if not exists calendar_added_at timestamptz;

alter table public.calendar_jobs
  alter column enrollment_id drop not null,
  alter column student_id drop not null,
  add column if not exists suggestion_id uuid references public.time_suggestions(id) on delete cascade;

create or replace function public.tg_time_suggestion_telegram()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare _cfg record;
begin
  select * into _cfg from public.telegram_bot_config();
  perform net.http_post(
    url := 'https://api.telegram.org/bot' || _cfg.bot_token || '/sendMessage',
    body := jsonb_build_object('chat_id', _cfg.admin_chat_id, 'disable_web_page_preview', true, 'text',
      'طلب ميعاد جديد من ' || new.name
      || E'\nالتواصل: ' || new.contact
      || E'\nالبلد: ' || coalesce(nullif(new.country, ''), 'غير محدد') || ' (' || new.timezone || ')'
      || E'\nبتوقيتك: ' || to_char(new.starts_at at time zone 'Asia/Kuala_Lumpur', 'Dy DD Mon HH24:MI')
      || E'\nبتوقيت الطالب: ' || to_char(new.starts_at at time zone new.timezone, 'Dy DD Mon HH24:MI')
      || E'\nالمدة: ' || new.duration_min || ' دقيقة'
      || E'\nالمصدر: ' || new.source
      || coalesce(E'\nملاحظة: ' || new.note, '')
      || E'\nللتأكيد: https://kloversegy.com/admin/today')
  );
  return new;
exception when others then
  raise warning 'time suggestion telegram: %', sqlerrm;
  return new;
end $function$;

revoke all on function public.tg_time_suggestion_telegram() from public, anon, authenticated;

drop trigger if exists trg_time_suggestion_telegram on public.time_suggestions;
create trigger trg_time_suggestion_telegram
  after insert on public.time_suggestions
  for each row execute function public.tg_time_suggestion_telegram();
