-- Each personal trial time has its own fixed Google Meet room (Re, 21 Dec 2026),
-- so a booked student gets the class link at once.
alter table public.personal_trial_slots add column if not exists meeting_url text;
comment on column public.personal_trial_slots.meeting_url is
  'Google Meet room for this trial time; copied forward week to week by book-personal-trial.';
