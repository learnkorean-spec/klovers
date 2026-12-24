-- Korean groups are now taught in Arabic or in English (Re, 23 Dec 2026).
-- The bot's other-class suggestion and the placement email must not mix them.
CREATE OR REPLACE FUNCTION public.fn_fullest_class(_level text, _except uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select (array['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'])[sp.day_of_week + 1] || ' الساعة ' || to_char(sp.start_time, 'HH24:MI') || ' بتوقيت القاهرة'
    from schedule_packages sp
   cross join lateral (select count(distinct c.user_id) as n from group_cohort_rows(array[sp.id]) c) k
   where sp.is_active and sp.course_type = 'group' and public.placement_level_key(sp.level) = public.placement_level_key(_level)
     and sp.class_language = coalesce((select o.class_language from schedule_packages o where o.id = _except), 'arabic')
     and sp.id is distinct from _except and k.n > 0 and k.n < coalesce(sp.capacity, 8)
   order by k.n desc limit 1
$function$;

CREATE OR REPLACE FUNCTION public.email_student_on_placement_result()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _profile   RECORD;
  _lang      TEXT;
  _sched_key TEXT;
  _dows      integer[];
  _times     text[];
  _time      TEXT;
  _tz        TEXT;
  _needs     BOOLEAN;
  _recent    BOOLEAN;
BEGIN
  IF NEW.user_id IS NULL THEN RETURN NEW; END IF;

  -- Guard 1: Re's own test runs must not become mail to Re.
  IF public.has_role(NEW.user_id, 'admin') THEN
    RETURN NEW;
  END IF;

  SELECT name, email, timezone, country, phone, language
    INTO _profile
    FROM public.profiles
   WHERE user_id = NEW.user_id;

  IF _profile.email IS NULL OR _profile.email = '' THEN RETURN NEW; END IF;

  -- Guard 3: a double submit is one result, not two letters.
  SELECT EXISTS (
    SELECT 1 FROM public.placement_tests pt
     WHERE pt.user_id = NEW.user_id
       AND pt.id <> NEW.id
       AND pt.result_email_sent_at > NOW() - INTERVAL '1 hour'
  ) INTO _recent;
  IF _recent THEN RETURN NEW; END IF;

  -- schedule_packages still spells the levels the pre-2026-04 way, while the
  -- placement test writes the canonical keys. Map rather than assume.
  _sched_key := CASE lower(COALESCE(NEW.level, ''))
    WHEN 'l1' THEN 'level_1' WHEN 'l2' THEN 'level_2' WHEN 'l3' THEN 'level_3'
    WHEN 'l4' THEN 'level_4' WHEN 'l5' THEN 'level_5' WHEN 'l6' THEN 'level_6'
    ELSE lower(COALESCE(NEW.level, ''))
  END;

  -- Two arrays in the SAME order: day N in _dows is at time N in _times. Each
  -- pair is one weekly slot the student may CHOOSE; they are alternatives, not
  -- a schedule to attend in full.
  SELECT array_agg(sp.day_of_week ORDER BY sp.day_of_week),
         array_agg(to_char(sp.start_time, 'HH24:MI') ORDER BY sp.day_of_week),
         to_char(min(sp.start_time), 'HH24:MI'),
         min(sp.timezone)
    INTO _dows, _times, _time, _tz
    FROM public.schedule_packages sp
   WHERE sp.level = _sched_key
     AND sp.is_active
     AND sp.class_language = CASE WHEN _profile.language = 'en' THEN 'english' ELSE 'arabic' END
     AND COALESCE(sp.course_type, 'group') = 'group';

  -- The display language, and nothing else. The language a CLASS is taught in
  -- is deliberately not consulted here: it says how the lesson is delivered,
  -- not which language this person reads. Do not reintroduce it.
  -- (The group times above ARE filtered by class language, 23 Dec 2026.)
  _lang := CASE WHEN _profile.language = 'en' THEN 'en' ELSE 'ar' END;

  _needs := _profile.phone IS NULL OR _profile.phone = ''
         OR _profile.timezone IS NULL OR _profile.timezone = ''
         OR _profile.country IS NULL OR _profile.country = '';

  PERFORM app_private.invoke_edge(
    'send-confirmation-email',
    jsonb_build_object(
      'template',        'placement_result',
      'email',           _profile.email,
      'name',            _profile.name,
      'language',        _lang,
      'level',           COALESCE(NEW.level, ''),
      'slot_level',      COALESCE(NEW.level, ''),
      'score',           NEW.score,
      'group_days_dow',  COALESCE(to_jsonb(_dows), '[]'::jsonb),
      'group_times',     COALESCE(to_jsonb(_times), '[]'::jsonb),
      'group_time',      COALESCE(_time, ''),
      'group_timezone',  COALESCE(_tz, 'Africa/Cairo'),
      'needs_profile',   _needs
    )
  );

  UPDATE public.placement_tests
     SET result_email_sent_at = NOW()
   WHERE id = NEW.id;

  -- Guard 2's other half: the promise of a personal message is only worth
  -- making if it lands somewhere Re reads.
  IF _dows IS NULL OR array_length(_dows, 1) IS NULL THEN
    INSERT INTO public.admin_notifications (message, type, related_user_id)
    VALUES (
      COALESCE(_profile.name, _profile.email) || ' finished the placement test at '
        || COALESCE(NEW.level, '?') || ' - no group runs at that level. '
        || 'The email promised a personal message.',
      'warning',
      NEW.user_id
    );
  END IF;

  RETURN NEW;
END;
$function$;
