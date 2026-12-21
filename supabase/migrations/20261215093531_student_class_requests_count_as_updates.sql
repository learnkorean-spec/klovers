-- Student class requests (change class, alternative slot, suggest a time) were filed
-- as category 'system', so the bell and the /admin/today card (which count only
-- 'update') never showed them. Already applied to production on 15 Dec 2026.
create or replace function public.notification_category(_type text)
 returns text language sql immutable set search_path to 'public' as $$
  select case
    when _type in (
      'new_registration','new_enrollment','trial','payment_received','payment_submitted',
      'payment_claim','bundle_paid','payment_due','daily_summary',
      'class_change_request','STUDENT_CHANGED_SLOT','alternative_slot','time_suggestion'
    ) then 'update'
    else 'system'
  end;
$$;
update public.admin_notifications
   set category = 'update'
 where type in ('class_change_request','STUDENT_CHANGED_SLOT','alternative_slot','time_suggestion')
   and category <> 'update' and length(coalesce(message,'')) <= 280;
