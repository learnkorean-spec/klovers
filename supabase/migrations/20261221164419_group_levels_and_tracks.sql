-- Levels for group classes (Re, 22 Dec 2026). Applied live as group_levels_and_tracks.
-- English: Levels 1 to 3 open (Murphy books). Arabic: Fusha and Egyptian tracks,
-- Levels 1 and 2 open. Each open level has 2 weekly days; a group takes Re's time
-- only once it has 3 students.
alter table public.hu_group_slots
  add column if not exists level text not null default 'level_1',
  add column if not exists track text;

alter table public.hu_group_slots
  drop constraint if exists hu_group_slots_level_check,
  add constraint hu_group_slots_level_check check (level in ('level_1','level_2','level_3','level_4','level_5')),
  drop constraint if exists hu_group_slots_track_check,
  add constraint hu_group_slots_track_check check (track is null or track in ('fusha','egyptian'));

comment on column public.hu_group_slots.level is 'Course level of the group (level_1 to level_5), Re 22 Dec 2026.';
comment on column public.hu_group_slots.track is 'Arabic course only: fusha (Modern Standard) or egyptian (spoken dialect).';

drop function if exists public.hu_group_overview(text);
create function public.hu_group_overview(_language text default 'hungarian')
 returns table(id uuid, name text, day_of_week integer, start_time text, timezone text, duration_min integer, capacity integer, min_to_run integer, status text, taken integer, kind text, expires_at timestamp with time zone, level text, track text)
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
         s.duration_min, s.capacity, s.min_to_run, s.status, s.n, s.kind, s.expires_at, s.level, s.track
    from s
   order by case when s.status = 'forming' and s.n > 0 and s.n < s.min_to_run then 0 else 1 end,
            case when s.status = 'forming' and s.n > 0 then s.min_to_run - s.n else 99 end,
            s.level, s.track nulls first, s.day_of_week, s.start_time
$function$;

grant execute on function public.hu_group_overview(text) to anon, authenticated, service_role;
-- Data (slot rows and the Arabic Level 1 rename to Fusha) was written live in the same migration.
