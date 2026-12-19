-- Markers the Hungarian group bot job writes after a send that succeeded.
alter table public.hu_group_seats
  add column if not exists pay_reminded_at timestamptz,
  add column if not exists links_sent_at timestamptz,
  add column if not exists payment_msg_sent_at timestamptz;
