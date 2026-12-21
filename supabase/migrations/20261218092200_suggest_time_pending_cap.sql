-- Private-class calendar: a student can send up to 4 times at once, so allow 8
-- waiting requests per contact (was 3). Everything else is the live function unchanged.
create or replace function public.suggest_class_time(
  _starts_at timestamptz, _timezone text, _country text,
  _name text, _contact text, _source text, _note text default null)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare _id uuid; _n text := left(btrim(coalesce(_name,'')), 80); _c text := left(btrim(coalesce(_contact,'')), 120);
begin
  if length(_n) < 2 or length(_c) < 5 then raise exception 'missing_details'; end if;
  if not exists (select 1 from pg_timezone_names where name = _timezone) then raise exception 'bad_timezone'; end if;
  if not exists (select 1 from public.get_free_times() f where f = _starts_at) then raise exception 'time_taken'; end if;
  if (select count(*) from public.time_suggestions where status = 'pending' and (lower(contact) = lower(_c) or (auth.uid() is not null and user_id = auth.uid()))) >= 8
     or (select count(*) from public.time_suggestions where created_at > now() - interval '1 day') >= 40 then
    raise exception 'too_many';
  end if;
  insert into public.time_suggestions (user_id, name, contact, source, starts_at, timezone, country, note)
  values (auth.uid(), _n, _c, left(coalesce(_source,'site'), 40), _starts_at, _timezone, left(coalesce(_country,''), 60), nullif(left(btrim(coalesce(_note,'')), 500), ''))
  returning id into _id;
  insert into public.admin_notifications (message, type, related_user_id)
  values (_n || ' suggests a class time: ' || to_char(_starts_at at time zone 'Asia/Kuala_Lumpur', 'Dy DD Mon HH24:MI') || ' your time ('
          || to_char(_starts_at at time zone _timezone, 'Dy HH24:MI') || ' in ' || _timezone || ', ' || left(coalesce(_country,''), 60) || ')', 'time_suggestion', _id);
  return _id;
end $$;
