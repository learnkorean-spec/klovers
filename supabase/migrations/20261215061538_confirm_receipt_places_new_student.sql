-- Re, 15 Dec 2026: she keeps confirming payments by hand; everything after
-- that is automatic, including seating a new group student.
CREATE OR REPLACE FUNCTION public.admin_confirm_receipt(_enrollment_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _e record;
  _seat record;
  _prev record;
  _carry integer := 0;
  _total integer;
  _remaining integer;
  _group_id uuid;
  _placed boolean := false;
  _group_name text;
  _pkg_id uuid;
  _matches uuid[];
  _why text;
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN
    RAISE EXCEPTION 'Only an admin can confirm a receipt.' USING errcode = '42501';
  END IF;

  SELECT * INTO _e FROM public.enrollments WHERE id = _enrollment_id FOR UPDATE;
  IF NOT FOUND OR _e.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Enrollment not found.';
  END IF;
  IF _e.approval_status = 'APPROVED' THEN
    RAISE EXCEPTION 'This receipt is already confirmed.';
  END IF;
  IF _e.approval_status = 'REJECTED' OR coalesce(_e.enrollment_status, 'active') <> 'active' THEN
    RAISE EXCEPTION 'This enrollment is closed and cannot be confirmed.';
  END IF;
  IF _e.payment_provider NOT IN ('manual', 'egypt_manual') THEN
    RAISE EXCEPTION 'Payments by % are confirmed by the payment provider, not by hand.', _e.payment_provider;
  END IF;
  IF _e.receipt_url IS NULL OR trim(_e.receipt_url) = '' OR _e.receipt_url = 'manual' THEN
    RAISE EXCEPTION 'No receipt has been uploaded for this enrollment.';
  END IF;
  IF coalesce(_e.classes_included, 0) <= 0 THEN
    RAISE EXCEPTION 'This enrollment has no classes included; fix it in Enrollments first.';
  END IF;

  _total := _e.classes_included;
  _remaining := _e.classes_included;

  -- Renewal: she already sits in a group on an older period.
  SELECT m.* INTO _seat
    FROM public.pkg_group_members m
   WHERE m.user_id = _e.user_id AND m.member_status = 'active'
   ORDER BY m.joined_at DESC
   LIMIT 1;

  IF FOUND THEN
    _group_id := _seat.group_id;
    IF _seat.enrollment_id IS NOT NULL AND _seat.enrollment_id <> _enrollment_id THEN
      SELECT * INTO _prev FROM public.enrollments WHERE id = _seat.enrollment_id FOR UPDATE;
      IF FOUND AND coalesce(_prev.enrollment_status, 'active') = 'active' THEN
        _carry := coalesce(_prev.sessions_remaining, 0);
        UPDATE public.enrollments
           SET enrollment_status = 'expired',
               sessions_remaining = 0,
               admin_notes = concat_ws(E'\n', nullif(admin_notes, ''),
                 format('Closed %s: renewed by enrollment %s (balance %s carried over).',
                        (now() AT TIME ZONE 'Africa/Cairo')::date, _enrollment_id, _carry))
         WHERE id = _prev.id;
      END IF;
    END IF;

    _remaining := _e.classes_included + _carry;
    _total := _e.classes_included + greatest(_carry, 0);
  END IF;

  UPDATE public.enrollments
     SET sessions_total = _total,
         sessions_remaining = _remaining,
         matched_at = coalesce(matched_at, now()),
         payment_date = coalesce(payment_date, (now() AT TIME ZONE 'Africa/Cairo')::date)
   WHERE id = _enrollment_id;

  PERFORM public.approve_enrollment(_enrollment_id, auth.uid(), NULL);

  -- The seat moves only now: the membership guard refuses an enrollment that
  -- is not approved yet.
  IF _group_id IS NOT NULL THEN
    UPDATE public.pkg_group_members
       SET enrollment_id = _enrollment_id
     WHERE user_id = _e.user_id AND member_status = 'active'
       AND (enrollment_id IS NULL OR enrollment_id = _seat.enrollment_id);
  END IF;

  -- A new group student has no seat yet: put her in the class she booked.
  -- Anything unclear or full is left to the admin, with a notification, and
  -- never undoes the confirmation above.
  IF _group_id IS NULL AND coalesce(_e.plan_type, 'group') = 'group' THEN
    BEGIN
      SELECT p.id INTO _pkg_id
        FROM public.schedule_packages p
       WHERE p.id = _e.package_id AND p.is_active AND p.course_type = 'group'
         AND (_e.level IS NULL OR public.placement_level_key(p.level) = _e.level);

      IF _pkg_id IS NULL AND _e.package_id IS NULL THEN
        SELECT array_agg(p.id) INTO _matches
          FROM public.schedule_packages p
         WHERE p.is_active AND p.course_type = 'group'
           AND public.placement_level_key(p.level) = _e.level
           AND lower(trim(to_char(date '2026-01-04' + p.day_of_week, 'Day')))
               = lower(trim(coalesce(_e.preferred_day, _e.preferred_days[1], '')))
           AND (nullif(trim(_e.preferred_time), '') IS NULL
                OR p.start_time = _e.preferred_time::time);
        IF cardinality(_matches) = 1 THEN _pkg_id := _matches[1]; END IF;
      END IF;

      IF _pkg_id IS NULL THEN
        _why := 'the booking does not point to exactly one class at her level';
      ELSE
        SELECT g.id, g.name INTO _group_id, _group_name
          FROM public.pkg_groups g
         WHERE g.package_id = _pkg_id AND g.is_active
           AND (SELECT count(*) FROM public.pkg_group_members m
                 WHERE m.group_id = g.id AND m.member_status = 'active') < coalesce(g.capacity, 8)
         ORDER BY g.created_at
         LIMIT 1;
        IF _group_id IS NULL THEN
          _why := 'the class she booked has no free seat';
        ELSE
          INSERT INTO public.pkg_group_members (group_id, user_id, member_status, enrollment_id)
          VALUES (_group_id, _e.user_id, 'active', _enrollment_id)
          ON CONFLICT (group_id, user_id) DO UPDATE
            SET member_status = 'active', enrollment_id = _enrollment_id;
          _placed := true;
        END IF;
      END IF;
    EXCEPTION WHEN others THEN
      _group_id := NULL;
      _placed := false;
      _why := SQLERRM;
    END;

    IF NOT _placed THEN
      INSERT INTO public.admin_notifications (message, type, related_user_id)
      VALUES (format('Payment confirmed for %s but not placed in a group: %s. Choose her class in the Matcher.',
                     coalesce((SELECT name FROM public.profiles WHERE user_id = _e.user_id), 'a student'), _why),
              'waitlist', _e.user_id);
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'enrollment_id', _enrollment_id,
    'sessions_total', _total,
    'sessions_remaining', _remaining,
    'carried_over', _carry,
    'seated', _group_id IS NOT NULL,
    'group_id', _group_id,
    'placed', _placed,
    'group_name', _group_name
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_confirm_receipt(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_confirm_receipt(uuid) TO authenticated;
