-- Re, 20 Dec 2026. Two fixes on the suggest-a-time confirm path.
--
-- 1. The student hears about Confirm / Decline on their own (edge function
--    time-suggestion-notify, called by the admin panel right after
--    admin_resolve_time_suggestion). These columns record what was sent, so
--    the panel shows it and a second press never sends twice.
--    time_suggestion_chat_id() finds a Telegram chat already linked to the
--    same person (service role only, used by that edge function).
-- 2. The seat made for a student-suggested Hungarian group got no
--    price_label, so the bot's payment message had no amount. Same rule as
--    priceLabel() in src/components/HungarianGroupPicker.tsx: Egypt 1,750 EGP,
--    other countries the USD tier price (HUNGARIAN_USD in
--    src/components/HungarianPricing.tsx, tiers from tierCountries in
--    src/lib/stripePrices.ts). Change both places together.
--
-- admin_resolve_time_suggestion below is the live definition read with
-- pg_get_functiondef on 20 Dec 2026, with only price_label added to the seat
-- insert. SET search_path kept.

alter table public.time_suggestions
  add column if not exists student_notified_at timestamptz,
  add column if not exists student_notified_via text;

create or replace function public.hu_group_price_label(_country text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $function$
  select case
    when _country = 'Egypt' then '1,750 EGP'
    when _country in ('Morocco','Tunisia','Algeria','Libya','Jordan','Lebanon','Iraq','Syria','Sudan','Yemen') then '$32'
    when _country in ('Malaysia','Indonesia','Thailand','Vietnam','Philippines','India','Pakistan','Brazil','Mexico','Colombia','Argentina','Turkey') then '$40'
    when _country in ('UAE','Saudi Arabia','Qatar','Bahrain','Oman','Kuwait','United States','United Kingdom','Germany','France','Canada','Australia','Japan','South Korea','China') then '$60'
    else null
  end
$function$;

CREATE OR REPLACE FUNCTION public.admin_resolve_time_suggestion(_id uuid, _confirm boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _status text; _row public.time_suggestions%rowtype; _local timestamp; _slot uuid; _seat uuid;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then raise exception 'not_authorised' using errcode = '42501'; end if;
  select * into _row from public.time_suggestions where id = _id for update;
  if not found or _row.status <> 'pending' then return 'already_resolved'; end if;

  if _confirm and _row.source = 'hu_group' then
    if exists (select 1 from public.hu_group_slots where kind = 'suggested' and is_active and status = 'forming') then
      raise exception 'suggested_class_open';
    end if;
    _local := _row.starts_at at time zone 'Africa/Cairo';
    insert into public.hu_group_slots (name, day_of_week, start_time, timezone, duration_min, capacity, min_to_run,
                                       kind, expires_at, origin_suggestion, start_date)
    values ('Hungarian ' || trim(to_char(_local, 'Day')) || ' ' || to_char(_local, 'HH24:MI') || ' (student time)',
            extract(dow from _local)::int, _local::time, 'Africa/Cairo', 45, 8, 3,
            'suggested', now() + interval '14 days', _row.id, _local::date)
    returning id into _slot;
    insert into public.hu_group_seats (slot_id, user_id, name, contact, country, timezone, price_label)
    values (_slot, _row.user_id, _row.name, _row.contact, _row.country, _row.timezone,
            public.hu_group_price_label(_row.country))
    returning id into _seat;
    update public.time_suggestions set hu_seat_id = _seat where id = _id;
  end if;

  update public.time_suggestions set status = case when _confirm then 'confirmed' else 'declined' end, resolved_at = now()
   where id = _id and status = 'pending' returning status into _status;
  return coalesce(_status, 'already_resolved');
end $function$;

-- A Telegram chat the bot already has with this person: the suggestion's own
-- Hungarian seat, another seat with the same contact or account, the account's
-- private-student link, or a trial booking with the same email or phone
-- (phones compared on their last 9 digits, so +20 and 0020 forms match).
create or replace function public.time_suggestion_chat_id(_id uuid)
 returns bigint
 language sql
 stable
 security definer
 set search_path to 'public'
as $function$
  with s as (
    select t.*, lower(trim(t.contact)) as c,
           nullif(regexp_replace(t.contact, '\D', '', 'g'), '') as digits
      from public.time_suggestions t where t.id = _id
  )
  select coalesce(
    (select h.chat_id from public.hu_group_seats h, s where h.id = s.hu_seat_id and h.chat_id is not null),
    (select h.chat_id from public.hu_group_seats h, s
      where h.chat_id is not null
        and ((s.user_id is not null and h.user_id = s.user_id) or lower(trim(h.contact)) = s.c)
      order by h.linked_at desc nulls last limit 1),
    (select l.chat_id from public.telegram_links l, s
      where l.chat_id is not null and s.user_id is not null and l.user_id = s.user_id
      order by l.linked_at desc nulls last limit 1),
    (select l.chat_id from public.telegram_links l join public.teacher_students ts on ts.id = l.teacher_student_id, s
      where l.chat_id is not null and position('@' in s.c) > 0 and lower(trim(ts.email)) = s.c
      order by l.linked_at desc nulls last limit 1),
    (select tt.chat_id from public.trial_telegram tt join public.trial_bookings b on b.id = tt.booking_id, s
      where tt.chat_id is not null
        and ((s.user_id is not null and b.user_id = s.user_id)
             or (position('@' in s.c) > 0 and lower(trim(b.email)) = s.c)
             or (position('@' in s.c) = 0 and length(s.digits) >= 9
                 and right(regexp_replace(coalesce(b.phone, ''), '\D', '', 'g'), 9) = right(s.digits, 9)))
      order by tt.linked_at desc nulls last limit 1)
  )
$function$;

revoke all on function public.time_suggestion_chat_id(uuid) from public, anon, authenticated;
grant execute on function public.time_suggestion_chat_id(uuid) to service_role;
