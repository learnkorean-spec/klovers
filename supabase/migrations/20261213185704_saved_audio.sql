-- A student's hearted recordings (Buda grammar guide audio) with her own note.
create table if not exists public.saved_audio (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null check (char_length(item_id) <= 40),
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.saved_audio enable row level security;
create policy "saved_audio_select_own" on public.saved_audio for select to authenticated using (auth.uid() = user_id);
create policy "saved_audio_insert_own" on public.saved_audio for insert to authenticated with check (auth.uid() = user_id);
create policy "saved_audio_update_own" on public.saved_audio for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "saved_audio_delete_own" on public.saved_audio for delete to authenticated using (auth.uid() = user_id);
revoke all on public.saved_audio from anon;
