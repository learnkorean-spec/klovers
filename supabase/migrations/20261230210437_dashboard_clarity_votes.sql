-- "Is this page clear?" on the student dashboard: keep the answers where Re can read them (she chose this on 31 Dec 2026).
create table if not exists public.dashboard_clarity_votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  clear boolean not null,
  tab text check (char_length(tab) <= 40),
  starter boolean,
  created_at timestamptz not null default now()
);
create index if not exists dashboard_clarity_votes_user_idx on public.dashboard_clarity_votes (user_id);
alter table public.dashboard_clarity_votes enable row level security;
create policy "Students add their own answer" on public.dashboard_clarity_votes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Admins read the answers" on public.dashboard_clarity_votes
  for select to authenticated using (public.has_role((select auth.uid()), 'admin'::public.app_role));
revoke all on public.dashboard_clarity_votes from anon;
grant insert, select on public.dashboard_clarity_votes to authenticated;
