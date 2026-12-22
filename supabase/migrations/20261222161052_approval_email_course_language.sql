-- The approval email drops Korean wording for English, Arabic and Hungarian students.
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.email_student_on_approval()'::regprocedure);
  if position('course_language' in d) = 0 then
    execute replace(d, '''language'',       _lang', '''language'',       _lang,
      ''course_language'', NEW.course_language');
  end if;
end $do$;
