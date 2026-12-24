-- schedule_packages now stores 'l1'..'l6', but the placement email compared the
-- column with 'level_1'..'level_6', so no level except Hangul ever found a group
-- (Re approved the fix, 24 Dec 2026). Only the one comparison changes; the rest
-- of the live function is kept as it is, SET search_path included.
DO $mig$
DECLARE
  _def text := pg_get_functiondef('public.email_student_on_placement_result()'::regprocedure);
  _old text := 'WHERE sp.level = _sched_key';
  _new text := 'WHERE public.placement_level_key(sp.level) = _sched_key';
BEGIN
  IF position(_new in _def) > 0 THEN RETURN; END IF;
  IF (length(_def) - length(replace(_def, _old, ''))) <> length(_old) THEN
    RAISE EXCEPTION 'email_student_on_placement_result is not the version this migration expects';
  END IF;
  EXECUTE replace(_def, _old, _new);
END
$mig$;
