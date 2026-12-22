-- Re, 22 Dec 2026: English, Arabic and Hungarian groups get their own Telegram group at 3, like Korean.
alter table public.telegram_chats add column if not exists hu_slot_id uuid references public.hu_group_slots(id) on delete set null;
alter table public.hu_group_seats add column if not exists invite_sent_at timestamptz;
