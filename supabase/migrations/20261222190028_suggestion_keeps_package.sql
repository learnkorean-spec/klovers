-- Re, 23 Dec 2026: a student who suggests a time already chose a package on the
-- step before. It is kept with the suggestion, so she never chooses twice.
alter table public.time_suggestions add column if not exists plan jsonb;

create or replace function public.clean_suggestion_plan(_plan jsonb)
returns jsonb language sql immutable set search_path to 'public' as $$
  select case when _plan->>'class_type' = 'private' and _plan->>'duration' in ('1','3','6')
                   and coalesce(_plan->>'level','') ~ '^[a-z0-9_]{2,20}$'
    then jsonb_strip_nulls(jsonb_build_object(
      'class_type', 'private', 'duration', (_plan->>'duration')::int, 'level', _plan->>'level',
      'country', left(_plan->>'country', 60), 'phone', left(_plan->>'phone', 30), 'focus', left(_plan->>'focus', 300)))
  end
$$;

-- Called by the enrol page right after suggest_class_time, with the id it returned.
create or replace function public.attach_suggestion_plan(_id uuid, _plan jsonb)
returns void language sql security definer set search_path to 'public' as $$
  update public.time_suggestions set plan = public.clean_suggestion_plan(_plan)
   where id = _id and plan is null and status = 'pending' and created_at > now() - interval '10 minutes'
$$;
revoke all on function public.attach_suggestion_plan(uuid, jsonb) from public;
grant execute on function public.attach_suggestion_plan(uuid, jsonb) to anon, authenticated;

-- Re sets it from the admin panel for a request that came without one.
create or replace function public.admin_set_suggestion_plan(_id uuid, _plan jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin'::app_role) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  if public.clean_suggestion_plan(_plan) is null then raise exception 'bad_plan'; end if;
  update public.time_suggestions set plan = public.clean_suggestion_plan(_plan) where id = _id;
end $$;
revoke all on function public.admin_set_suggestion_plan(uuid, jsonb) from public, anon;
grant execute on function public.admin_set_suggestion_plan(uuid, jsonb) to authenticated;
