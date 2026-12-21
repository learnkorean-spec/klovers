-- A visitor's "Message us" note (submit-message -> admin_notifications type
-- 'site_message') is a real lead and belongs in the admin bell's Updates tab,
-- not System. Live definition read first; IMMUTABLE and search_path kept.
CREATE OR REPLACE FUNCTION public.notification_category(_type text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  select case
    when _type in (
      'new_registration','new_enrollment','trial','payment_received','payment_submitted',
      'payment_claim','bundle_paid','payment_due','daily_summary',
      'class_change_request','STUDENT_CHANGED_SLOT','alternative_slot','time_suggestion',
      'site_message'
    ) then 'update'
    else 'system'
  end;
$function$;
