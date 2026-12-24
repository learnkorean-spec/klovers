-- Found 24 Dec 2026 with plpgsql_check: these functions raised an error on every
-- call, and the pages swallowed it.

-- The student's upcoming group classes never showed: start_time is a time column,
-- the function promises text.
create or replace function public.get_student_upcoming_sessions(p_user_id uuid)
 returns table(session_id uuid, session_date date, group_id uuid, group_name text, day_of_week integer, start_time text, duration_min integer, timezone text, level text, attendance_status text)
 language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF p_user_id <> auth.uid()
     AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Not authorised to read another user''s schedule' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT pgs.id, pgs.session_date, pg.id, pg.name, sp.day_of_week, sp.start_time::text,
         sp.duration_min, sp.timezone, sp.level, pa.status
  FROM pkg_group_members pgm
  JOIN pkg_groups pg        ON pg.id = pgm.group_id
  JOIN schedule_packages sp ON sp.id = pg.package_id
  JOIN pkg_group_sessions pgs ON pgs.group_id = pg.id
  LEFT JOIN pkg_attendance pa ON pa.session_id = pgs.id AND pa.user_id = p_user_id
  WHERE pgm.user_id = p_user_id
    AND pgm.member_status = 'active'
    AND pgs.session_date >= CURRENT_DATE
  ORDER BY pgs.session_date ASC
  LIMIT 10;
END;
$function$;

-- The admin roster never opened: auth.users.email is varchar, not text.
create or replace function public.get_session_roster(p_session_id uuid)
 returns table(user_id uuid, full_name text, email text, attendance_status text, admin_approved boolean)
 language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
begin
  -- The guard, before anything reads auth.users.
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'not_authorised: get_session_roster requires the admin role'
      using errcode = '42501';
  end if;

  return query
  select
    pgm.user_id,
    -- nullif(trim(...)): handle_new_user() writes '' into name when the signup
    -- form sends no full_name.
    coalesce(nullif(trim(p.name), ''), u.email::text),
    u.email::text,
    coalesce(pa.status, 'unmarked'),
    coalesce(pa.admin_approved, false)
  from public.pkg_group_sessions pgs
  join public.pkg_group_members pgm on pgm.group_id = pgs.group_id
  join auth.users u                 on u.id = pgm.user_id
  left join public.profiles p       on p.user_id = pgm.user_id
  left join public.pkg_attendance pa on pa.session_id = pgs.id
                                    and pa.user_id = pgm.user_id
  where pgs.id = p_session_id
    and pgm.member_status = 'active'
  order by 2;
end;
$function$;

-- During class hours this both failed and tried to take a class off the balance by
-- itself. Re, 24 Dec 2026: a class counts only after she confirms it, so the
-- student's own report always waits for her.
create or replace function public.student_submit_attendance(p_enrollment_id uuid, p_session_date date default current_date)
 returns table(request_id uuid, status text, sessions_remaining integer)
 language plpgsql security definer set search_path to 'public'
as $function$
DECLARE
  _uid uuid := auth.uid();
  _enrollment RECORD;
  _request_id uuid;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_session_date > CURRENT_DATE OR p_session_date < CURRENT_DATE - 3 THEN
    RAISE EXCEPTION 'session date out of allowed range';
  END IF;

  SELECT * INTO _enrollment
    FROM public.enrollments
    WHERE id = p_enrollment_id
      AND user_id = _uid
      AND payment_status = 'PAID'
      AND approval_status = 'APPROVED'
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enrollment not found or not eligible';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.attendance_requests ar
    WHERE ar.enrollment_id = p_enrollment_id AND ar.request_date = p_session_date
  ) THEN
    RAISE EXCEPTION 'Attendance already submitted for this date';
  END IF;

  IF _enrollment.sessions_remaining <= -3 THEN
    RAISE EXCEPTION 'LOCKED (-3). Renewal required.';
  END IF;

  INSERT INTO public.attendance_requests (user_id, enrollment_id, request_date, status)
  VALUES (_uid, p_enrollment_id, p_session_date, 'PENDING')
  RETURNING id INTO _request_id;

  RETURN QUERY SELECT _request_id, 'PENDING'::text, _enrollment.sessions_remaining;
END;
$function$;
