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
      'site_message','teacher_application',
      'attendance_claim','attendance_claim_negative'
    ) then 'update'
    else 'system'
  end;
$function$;
