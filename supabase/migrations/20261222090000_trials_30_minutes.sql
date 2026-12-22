-- Applied live 22 Dec 2026 (migration trials_30_minutes). Re: every free trial is
-- 30 minutes; Hungarian group classes stay 45. suggest_class_time now stores 30 for
-- personal_trial_* suggestions (body otherwise unchanged, search_path kept), and
-- future personal_trial_slots, trial_slots and personal trial suggestions were set
-- to 30 minutes.
update public.personal_trial_slots set duration_min = 30 where slot_date >= current_date and duration_min <> 30;
update public.trial_slots set duration_min = 30 where trial_date >= current_date and duration_min <> 30;
update public.time_suggestions set duration_min = 30 where source like 'personal_trial_%' and status in ('pending','confirmed') and starts_at >= now() and duration_min <> 30;
