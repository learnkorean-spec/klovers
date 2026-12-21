-- Group classes for every course on one system (Re, 21 Dec 2026): Hungarian,
-- English and Arabic each get 2 weekly group days per level on hu_group_slots.
alter table public.hu_group_slots
  add column if not exists course_language text not null default 'hungarian';

alter table public.hu_group_slots
  drop constraint if exists hu_group_slots_course_language_check,
  add constraint hu_group_slots_course_language_check
    check (course_language in ('hungarian', 'english', 'arabic'));

-- Same body as live, filtered by course. Called with no argument it still
-- returns the Hungarian classes, so older pages keep working.
drop function if exists public.hu_group_overview();
create or replace function public.hu_group_overview(_language text default 'hungarian')
 returns table(id uuid, name text, day_of_week integer, start_time text, timezone text, duration_min integer, capacity integer, min_to_run integer, status text, taken integer, kind text, expires_at timestamp with time zone)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with s as (
    select s.*, (select count(*)::int from public.hu_group_seats q
                  where q.slot_id = s.id and q.status in ('reserved','payment_due','paid','active')) as n
      from public.hu_group_slots s
     where s.is_active and s.course_language = coalesce(_language, 'hungarian')
  )
  select s.id, s.name, s.day_of_week, to_char(s.start_time, 'HH24:MI'), s.timezone,
         s.duration_min, s.capacity, s.min_to_run, s.status, s.n, s.kind, s.expires_at
    from s
   order by case when s.status = 'forming' and s.n > 0 and s.n < s.min_to_run then 0 else 1 end,
            case when s.status = 'forming' and s.n > 0 then s.min_to_run - s.n else 99 end,
            s.day_of_week, s.start_time
$function$;

grant execute on function public.hu_group_overview(text) to anon, authenticated, service_role;
