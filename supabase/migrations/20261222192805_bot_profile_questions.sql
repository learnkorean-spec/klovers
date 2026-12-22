-- Re, 23 Dec 2026: the bot asks a student for what her account still misses, one
-- question at a time, and she can skip. Skipped questions are never asked again.
alter table public.telegram_links
  add column if not exists profile_step text,
  add column if not exists profile_skipped text[] not null default '{}';
