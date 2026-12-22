-- Re, 22 Dec 2026: one trial link per language (approved in chat). Every Korean
-- trial uses app_settings.zoom_meeting_url; trial_rooms is the fallback.
create or replace function public.fn_trial_room_for(p_day_of_week integer, p_class_language text)
returns text
language sql
stable security definer
set search_path to 'public'
as $function$
  select coalesce(
    (select nullif(to_jsonb(a.value) #>> '{}', '') from public.app_settings a where a.key = 'zoom_meeting_url'),
    (select meeting_url from public.trial_rooms
      where (day_of_week = p_day_of_week and class_language = p_class_language) or is_spare
      order by is_spare limit 1)
  );
$function$;

update public.app_settings set value = 'https://meet.google.com/wme-jdgm-hsb', updated_at = now()
 where key = 'zoom_meeting_url';

update public.trial_slots set meeting_url = 'https://meet.google.com/wme-jdgm-hsb'
 where trial_date >= current_date and archived_at is null;

update public.personal_trial_slots set meeting_url = case course_language
    when 'english' then 'https://meet.google.com/kxd-fzko-cde'
    when 'arabic' then 'https://meet.google.com/ozm-cciz-xei'
    when 'hungarian' then 'https://meet.google.com/khf-xokk-wkh'
  end
 where course_language in ('english','arabic','hungarian') and slot_date >= current_date - 14;
