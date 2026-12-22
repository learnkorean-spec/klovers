-- One-time codes Re's calendar script exchanges for the classes to add.
create table public.calendar_jobs (
  nonce uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null,
  student_id uuid not null references public.teacher_students(id) on delete cascade,
  created_at timestamptz not null default now(),
  used_at timestamptz
);
alter table public.calendar_jobs enable row level security;
