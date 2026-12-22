-- Re, 22 Dec 2026: private students say what field they study Korean for, with
-- keywords, so materials can be chosen for them.
alter table public.enrollments add column if not exists study_focus text;
