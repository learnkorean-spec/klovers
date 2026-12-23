-- Teacher onboarding for every language (Re, 23 Dec 2026).
--
-- * Applications carry languages, levels per language, experience and weekly
--   availability, and a private link so the applicant can follow the request.
-- * Accepting an application gives the teacher the same link, where they do
--   their own steps (photo, bio, free times, material review).
-- * Two paths: 'new' teachers also watch a live class first, 'experienced'
--   teachers skip that step.

alter table public.teacher_applications
  add column if not exists access_token uuid not null default gen_random_uuid(),
  add column if not exists languages text[] not null default '{}',
  add column if not exists class_types text[] not null default '{}',
  add column if not exists teaches_in text[] not null default '{}',
  add column if not exists certificate text,
  add column if not exists intro_link text,
  add column if not exists timezone text,
  add column if not exists availability jsonb not null default '{}'::jsonb,
  add column if not exists ui_language text not null default 'en',
  add column if not exists link_sent_at timestamptz;
create unique index if not exists teacher_applications_access_token_key
  on public.teacher_applications (access_token);

alter table public.teachers
  add column if not exists onboarding_token uuid not null default gen_random_uuid(),
  add column if not exists track text not null default 'new' check (track in ('new', 'experienced')),
  add column if not exists bio text,
  add column if not exists timezone text,
  add column if not exists availability jsonb not null default '{}'::jsonb,
  add column if not exists ui_language text not null default 'en',
  add column if not exists welcome_sent_at timestamptz;
create unique index if not exists teachers_onboarding_token_key
  on public.teachers (onboarding_token);

-- Course keys now cover every language ("english:level_1",
-- "arabic:fusha:level_1"); course_levels only lists Korean. The catalogue is
-- src/lib/teacherCourses.ts.
alter table public.teacher_course_progress
  drop constraint if exists teacher_course_progress_course_level_key_fkey;

-- A public insert may only create a plain new request. Before this, anyone
-- could post a row already marked accepted and pointing at a teacher.
drop policy if exists "Anyone can submit a teacher application" on public.teacher_applications;
create policy "Anyone can submit a teacher application"
  on public.teacher_applications for insert to anon, authenticated
  with check (
    status = 'new' and created_teacher_id is null and admin_notes is null
    and reviewed_at is null and link_sent_at is null
    and length(full_name) <= 120 and length(email) <= 254
    and length(coalesce(message, '')) <= 2000
  );

alter table public.teacher_onboarding_steps
  add column if not exists owner text not null default 'admin' check (owner in ('teacher', 'admin')),
  add column if not exists tracks text[] not null default '{new,experienced}';

insert into public.teacher_onboarding_steps
  (key, title_en, title_ar, description_en, description_ar, scope, sort_order, owner)
values
  ('profile_ready', 'Photo and short bio added', 'إضافة الصورة والنبذة',
   'The teacher adds these from their own link.', 'يضيفهما المعلّم من رابطه الخاص.', 'general', 2, 'teacher'),
  ('availability_set', 'Weekly free times added', 'إضافة الأوقات المتاحة أسبوعيًا',
   'The teacher adds these from their own link.', 'يضيفها المعلّم من رابطه الخاص.', 'general', 4, 'teacher')
on conflict (key) do nothing;

update public.teacher_onboarding_steps set owner = 'teacher' where key = 'curriculum_review';
update public.teacher_onboarding_steps set tracks = '{new}' where key = 'shadow_class';

-- New requests light the admin bell.
create or replace function public.notification_category(_type text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $function$
  select case
    when _type in (
      'new_registration','new_enrollment','trial','payment_received','payment_submitted',
      'payment_claim','bundle_paid','payment_due','daily_summary',
      'class_change_request','STUDENT_CHANGED_SLOT','alternative_slot','time_suggestion',
      'site_message','teacher_application'
    ) then 'update'
    else 'system'
  end;
$function$;

notify pgrst, 'reload schema';
