-- The payment email drops the Korean header for English, Arabic and Hungarian students.
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.email_student_on_payment()'::regprocedure);
  if position('course_language' in d) = 0 then
    execute replace(d, '''language'',       _profile.language', '''language'',       _profile.language,
      ''course_language'', NEW.course_language');
  end if;
end $do$;
