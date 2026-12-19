alter table public.hu_group_seats add column if not exists price_label text;

drop function if exists public.hu_reserve_seat(uuid, text, text, text, text);
create or replace function public.hu_reserve_seat(
  _slot uuid, _name text, _contact text, _country text, _timezone text, _price_label text default null)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  _n text := left(btrim(coalesce(_name,'')), 80);
  _c text := left(btrim(coalesce(_contact,'')), 120);
  _slot_row public.hu_group_slots%rowtype;
  _taken int; _code text; _seat uuid;
begin
  if length(_n) < 2 or length(_c) < 5 then raise exception 'missing_details'; end if;
  if _timezone is not null and not exists (select 1 from pg_timezone_names where name = _timezone) then
    raise exception 'bad_timezone';
  end if;
  select * into _slot_row from public.hu_group_slots where id = _slot and is_active for update;
  if not found then raise exception 'slot_not_found'; end if;
  select count(*) into _taken from public.hu_group_seats
   where slot_id = _slot and status in ('reserved','payment_due','paid','active');
  if _taken >= _slot_row.capacity then raise exception 'class_full'; end if;
  if exists (select 1 from public.hu_group_seats
              where slot_id = _slot and lower(contact) = lower(_c)
                and status in ('reserved','payment_due','paid','active')) then
    raise exception 'already_reserved';
  end if;
  if (select count(*) from public.hu_group_seats where created_at > now() - interval '1 day') >= 40 then
    raise exception 'too_many';
  end if;
  insert into public.hu_group_seats (slot_id, user_id, name, contact, country, timezone, price_label)
  values (_slot, auth.uid(), _n, _c, left(coalesce(_country,''), 60), _timezone,
          nullif(left(btrim(coalesce(_price_label,'')), 40), ''))
  returning link_code, id into _code, _seat;
  insert into public.admin_notifications (message, type, related_user_id)
  values (_n || ' reserved a seat in "' || _slot_row.name || '" (' || (_taken + 1) || ' of ' || _slot_row.min_to_run || ' needed)',
          'hu_group_seat', _seat);
  return _code;
end $$;
revoke all on function public.hu_reserve_seat(uuid, text, text, text, text, text) from public;
grant execute on function public.hu_reserve_seat(uuid, text, text, text, text, text) to anon, authenticated;
