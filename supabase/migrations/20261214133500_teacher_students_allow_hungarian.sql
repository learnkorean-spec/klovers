-- Private students can study Hungarian. Already applied to the live database on 14 Dec 2026.
alter table public.teacher_students
  drop constraint teacher_students_subject_check,
  add constraint teacher_students_subject_check check (subject = any (array['korean'::text,'english'::text,'hungarian'::text]));
