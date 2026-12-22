-- Re, 22 Dec 2026: English, Arabic and Hungarian book through the same enrollments as Korean.
alter table public.enrollments add column if not exists course_language text not null default 'korean'
  check (course_language in ('korean','english','arabic','hungarian'));
alter table public.teacher_students drop constraint if exists teacher_students_subject_check;
alter table public.teacher_students add constraint teacher_students_subject_check
  check (subject in ('korean','english','hungarian','arabic'));
