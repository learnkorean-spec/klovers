-- "Will you come?" for the Hungarian, English and Arabic free trials, and the
-- renewal of a group package. Both are off until Re approves the texts:
-- app_settings course_trial_answer / course_group_renewal = 'on' switches them on.
alter table public.personal_trial_bookings
  add column if not exists answer_token uuid not null default gen_random_uuid(),
  add column if not exists answer text check (answer in ('yes', 'no')),
  add column if not exists answered_at timestamptz;
create unique index if not exists personal_trial_bookings_answer_token_key on public.personal_trial_bookings (answer_token);

alter table public.hu_group_seats
  add column if not exists renewals integer not null default 0,
  add column if not exists renewal_asked_at timestamptz;

insert into public.app_settings (key, value) values ('course_trial_answer', 'off'), ('course_group_renewal', 'off')
  on conflict (key) do nothing;

-- p_answer null = only read. "no" gives the place back; "yes" after a "no" keeps
-- the place only when there is still room.
create or replace function public.answer_personal_trial(p_token uuid, p_answer text default null)
returns table(first_name text, course text, slot_date date, start_time text, timezone text, audience text, answer text, booking_status text, started boolean)
language plpgsql security definer set search_path to 'public'
as $function$
declare b public.personal_trial_bookings; s public.personal_trial_slots; v_started boolean;
begin
  select * into b from public.personal_trial_bookings x where x.answer_token = p_token;
  if not found then return; end if;
  select * into s from public.personal_trial_slots x where x.id = b.slot_id for update;
  v_started := (s.slot_date + s.start_time::time) at time zone coalesce(s.timezone, 'Africa/Cairo') <= now();
  if p_answer is not null then
    if p_answer not in ('yes', 'no') then raise exception 'invalid answer' using errcode = '22023'; end if;
    if not v_started and (b.status = 'confirmed' or b.answer = 'no') then
      if p_answer = 'yes' and b.status = 'cancelled' and (not s.is_active or (select count(*) from public.personal_trial_bookings x
           where x.slot_id = s.id and x.status = 'confirmed') >= s.capacity) then
        raise exception 'slot_full' using errcode = 'P0001';
      end if;
      update public.personal_trial_bookings x
         set answer = p_answer, answered_at = now(), status = case when p_answer = 'yes' then 'confirmed' else 'cancelled' end
       where x.id = b.id returning * into b;
    end if;
  end if;
  return query select split_part(btrim(b.name), ' ', 1), b.language, s.slot_date, s.start_time::text, s.timezone, s.audience,
    b.answer, b.status, v_started;
end $function$;
revoke all on function public.answer_personal_trial(uuid, text) from public;
grant execute on function public.answer_personal_trial(uuid, text) to anon, authenticated, service_role;

create or replace function public.admin_hu_renewal_paid(_seat uuid)
returns text language plpgsql security definer set search_path to 'public'
as $function$
declare _n integer;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  update public.hu_group_seats set renewals = renewals + 1, renewal_asked_at = null, updated_at = now()
   where id = _seat and status = 'active' returning renewals into _n;
  return coalesce(_n::text, 'not_active');
end $function$;
revoke all on function public.admin_hu_renewal_paid(uuid) from public, anon;
grant execute on function public.admin_hu_renewal_paid(uuid) to authenticated, service_role;
