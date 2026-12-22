-- Website half of the social funnel: visit -> trial page -> booking page -> booking,
-- by where the visitor came from. The Instagram half (reach, profile visits,
-- link taps) is account_metrics_daily in the social media tool's database.
--
-- Link-preview robots: within a minute of a Facebook post going out, Meta opens
-- the link from www./m.facebook.com with a normal browser name. In December
-- 2026 that was every Facebook "visit" to the trial page. A real tap
-- comes from l./lm.facebook.com or the app. Those sessions are left out here.
-- landing_loaded exists from 22 Dec 2026; times_loaded, form_started and
-- time_chosen from the release that added this file.
with s as (
  select session_id,
         max(utm_source) as utm, max(split_part(referrer, '/', 3)) as ref,
         max(created_at) - min(created_at) as span,
         bool_or(cta_label in ('landing_loaded', 'landing_viewed') and source_page like '%free-trial') as trial_page,
         bool_or(cta_label = 'free_trial_landing_primary') as pressed_book,
         bool_or(cta_label = 'slot_page_viewed')           as booking_page,
         bool_or(cta_label = 'form_started')               as form_started,
         bool_or(cta_label = 'time_chosen')                as time_chosen,
         bool_or(cta_label = 'form_blocked')               as form_blocked,
         bool_or(cta_label = 'trial_booking_confirm')      as submitted,
         bool_or(cta_label = 'trial_booked_confirmed')     as booked
  from public.lead_events
  where created_at >= now() - interval '7 days'
  group by 1
)
select case
         when utm ilike '%instagram%' or ref ilike '%instagram%' then 'instagram'
         when utm ilike '%facebook%'  or ref ilike '%facebook%'  then 'facebook'
         when utm is not null then utm
         when ref is null then 'direct / unknown'
         else ref
       end as source,
       count(*) as sessions,
       count(*) filter (where trial_page)   as trial_page,
       count(*) filter (where pressed_book) as pressed_book,
       count(*) filter (where booking_page) as booking_page,
       count(*) filter (where form_started) as form_started,
       count(*) filter (where time_chosen)  as time_chosen,
       count(*) filter (where form_blocked) as form_blocked,
       count(*) filter (where submitted)    as submitted,
       count(*) filter (where booked)       as booked
from s
where not (coalesce(ref, '') in ('www.facebook.com', 'm.facebook.com')
           and span < interval '1 minute' and not pressed_book)
group by 1
order by 2 desc;
