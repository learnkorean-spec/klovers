-- 22 Dec 2026: the first SELECT read day_of_week, class_language, timezone and
-- capacity unqualified, which clash with the function's OUT columns
-- ("column reference day_of_week is ambiguous" on every trial booking), so the
-- 4-registrations capacity alert never ran. Same body, columns qualified.
CREATE OR REPLACE FUNCTION public.claim_trial_capacity_alert(p_trial_date date, p_start_time text)
 RETURNS TABLE(should_send boolean, day_of_week integer, class_language text, timezone text, capacity integer, confirmed_count integer, fourth_email text, fourth_name text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_slot_id        uuid;
  v_day_of_week    int;
  v_class_language text;
  v_timezone       text;
  v_capacity       int;
  v_already_sent   timestamptz;
  v_count          int;
  v_fourth_email   text;
  v_fourth_name    text;
BEGIN
  SELECT ts.id, ts.day_of_week, ts.class_language, ts.timezone, ts.capacity, ts.enrollment_alert_sent_at
    INTO v_slot_id, v_day_of_week, v_class_language, v_timezone, v_capacity, v_already_sent
  FROM public.trial_slots ts
  WHERE ts.trial_date = p_trial_date AND ts.start_time = p_start_time
  FOR UPDATE;

  IF v_slot_id IS NULL OR v_already_sent IS NOT NULL THEN
    RETURN QUERY SELECT false, NULL::int, NULL::text, NULL::text, NULL::int, NULL::int, NULL::text, NULL::text;
    RETURN;
  END IF;

  -- A confirmed registration is a student who said they are coming
  -- (attendance_response = 'yes'); see respond_trial_attendance.
  SELECT COUNT(*) INTO v_count
  FROM public.trial_bookings tb
  WHERE tb.trial_date = p_trial_date
    AND tb.start_time = p_start_time
    AND tb.attendance_response = 'yes'
    AND tb.status <> 'cancelled'
    AND tb.is_tba = false;

  IF v_count < 4 THEN
    RETURN QUERY SELECT false, NULL::int, NULL::text, NULL::text, NULL::int, NULL::int, NULL::text, NULL::text;
    RETURN;
  END IF;

  UPDATE public.trial_slots SET enrollment_alert_sent_at = now() WHERE id = v_slot_id;

  -- The registrant who completed the group.
  SELECT tb.email, tb.name INTO v_fourth_email, v_fourth_name
  FROM public.trial_bookings tb
  WHERE tb.trial_date = p_trial_date
    AND tb.start_time = p_start_time
    AND tb.attendance_response = 'yes'
    AND tb.status <> 'cancelled'
    AND tb.is_tba = false
  ORDER BY COALESCE(tb.attendance_confirmed_at, tb.confirmed_at, tb.created_at) DESC
  LIMIT 1;

  RETURN QUERY SELECT true, v_day_of_week, v_class_language, v_timezone, v_capacity, v_count, v_fourth_email, v_fourth_name;
END;
$function$;
