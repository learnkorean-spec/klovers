-- 22 Dec 2026. Two funnel gaps found by the daily funnel report.
-- 1. A booking could not be tied to the visit that led to it. Store the
--    lead_events session and the page, so a sister-site trial click can be
--    joined to its booking.
-- 2. book-personal-trial's weekly roll-forward ran twice at once and inserted
--    the same slot twice (12 Jan 11:00, 0.7 s apart). One active row per
--    time, course and audience from now on.
alter table public.personal_trial_bookings add column if not exists session_id uuid;
alter table public.personal_trial_bookings add column if not exists source_page text;
create unique index if not exists personal_trial_slots_one_active_per_time
  on public.personal_trial_slots (slot_date, start_time, coalesce(course_language, ''), coalesce(audience, ''))
  where is_active;
