-- Visitor messages sent from the site-wide message box (MessageBox.tsx).
--
-- Why a table of its own and not public.leads: submit-lead upserts by email,
-- so a second message from the same address overwrote the first one's `goal`,
-- and a message from an existing student rewrote their lead row. Each message
-- must stay a row of its own.
--
-- Writes: only the submit-message edge function (service role). No anon or
-- authenticated INSERT policy exists on purpose, so the table cannot be
-- spammed directly through PostgREST.
-- Reads/updates: admins only (shown on /admin/today).

create table if not exists public.site_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null default '',
  email       text not null default '',
  phone       text not null default '',
  message     text not null,
  page_path   text not null default '',
  cta         text not null default '',
  language    text not null default 'en',
  user_id     uuid references auth.users(id) on delete set null,
  status      text not null default 'new'
              check (status in ('new', 'read', 'replied', 'archived')),
  handled_at  timestamptz,
  constraint site_messages_message_len check (char_length(message) between 3 and 1500),
  constraint site_messages_has_contact check (email <> '' or phone <> '')
);

create index if not exists site_messages_status_created_idx
  on public.site_messages (status, created_at desc);

alter table public.site_messages enable row level security;

create policy "Admins can read site messages"
  on public.site_messages for select
  using (public.has_role(auth.uid(), 'admin'::app_role));

create policy "Admins can update site messages"
  on public.site_messages for update
  using (public.has_role(auth.uid(), 'admin'::app_role))
  with check (public.has_role(auth.uid(), 'admin'::app_role));
