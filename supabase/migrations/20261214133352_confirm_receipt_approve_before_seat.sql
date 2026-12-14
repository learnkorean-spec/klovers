-- Approving a renewal failed with "enrollment is not approved (status:
-- UNDER_REVIEW)": admin_confirm_receipt moved the group seat onto the new
-- enrollment before approving it, which the membership guard refuses. Same
-- function, with the seat moved after approval.
--
-- It then hit idx_enrollment_no_duplicate_paid: the closed (expired) period
-- still counted as a PAID enrollment, so no same-length renewal could be
-- approved. Only live periods count now.
DROP INDEX IF EXISTS public.idx_enrollment_no_duplicate_paid;
CREATE UNIQUE INDEX idx_enrollment_no_duplicate_paid ON public.enrollments (user_id, plan_type, duration)
  WHERE payment_status = 'PAID' AND coalesce(enrollment_status, 'active') = 'active' AND deleted_at IS NULL;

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

  RETURN jsonb_build_object(
    'enrollment_id', _enrollment_id,
    'sessions_total', _total,
    'sessions_remaining', _remaining,
    'carried_over', _carry,
    'seated', _group_id IS NOT NULL,
    'group_id', _group_id
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_confirm_receipt(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_confirm_receipt(uuid) TO authenticated;
