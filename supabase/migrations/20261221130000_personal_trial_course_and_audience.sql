-- One trial system for Hungarian, English and Arabic (Re, 21 Dec 2026).
-- Each trial slot now belongs to one course language and one audience
-- (who the trial is explained to). NULL course_language = old shared slot.
alter table public.personal_trial_slots
  add column if not exists course_language text,
  add column if not exists audience text;

alter table public.personal_trial_slots
  drop constraint if exists personal_trial_slots_course_language_check,
  add constraint personal_trial_slots_course_language_check
    check (course_language is null or course_language in ('hungarian', 'english', 'arabic')),
  drop constraint if exists personal_trial_slots_audience_check,
  add constraint personal_trial_slots_audience_check
    check (audience is null or audience in ('arabic_speakers', 'english_speakers', 'americas', 'europe_gulf'));

comment on column public.personal_trial_slots.course_language is
  'Course the trial is for (hungarian, english, arabic). NULL = legacy slot shared by all three pages.';
comment on column public.personal_trial_slots.audience is
  'Who the group trial is for: arabic_speakers / english_speakers (Hungarian, English), americas / europe_gulf (Arabic course, explained in English).';

-- Same body as live, plus: a slot made for one course cannot be booked from another page.
create or replace function public.book_personal_trial_slot(p_slot_id uuid, p_language text, p_name text, p_email text, p_whatsapp text, p_notes text)
 returns uuid
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_capacity integer;
  v_course text;
  v_booked integer;
  v_booking_id uuid;
begin
  select capacity, course_language into v_capacity, v_course
  from public.personal_trial_slots
  where id = p_slot_id
    and is_active = true
    and slot_date >= (now() at time zone 'Africa/Cairo')::date
  for update;

  if v_capacity is null then
    raise exception 'slot_unavailable' using errcode = 'P0001';
  end if;

  if v_course is not null and v_course <> p_language then
    raise exception 'slot_unavailable' using errcode = 'P0001';
  end if;

  select count(*) into v_booked
  from public.personal_trial_bookings
  where slot_id = p_slot_id
    and status = 'confirmed';

  if v_booked >= v_capacity then
    raise exception 'slot_full' using errcode = 'P0001';
  end if;

  insert into public.personal_trial_bookings (slot_id, language, name, email, whatsapp, notes)
  values (p_slot_id, p_language, p_name, nullif(trim(p_email), ''), nullif(trim(p_whatsapp), ''), nullif(trim(p_notes), ''))
  returning id into v_booking_id;

  return v_booking_id;
end;
$function$;
