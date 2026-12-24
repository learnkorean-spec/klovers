-- Re, 24 Dec 2026: the class reminder with the Meet link is ONE message in the
-- group chat; the attendance question goes to each student's private chat only.

-- Every member of a class that has its own Telegram group gets the group's chat
-- id, so the sender (one message per session and chat) posts once. A class with
-- no Telegram group yet still reaches each linked student in her own chat.
create or replace function public.telegram_group_class_reminder_candidates()
 returns table(session_id uuid, user_id uuid, full_name text, chat_id bigint, meeting_url text, session_date date, start_time time without time zone, timezone text, language text)
 language sql
 stable
 set search_path to 'public'
as $function$
  select
    s.id,
    m.user_id,
    coalesce(nullif(btrim(p.name), ''), ''),
    coalesce(gc.chat_id, tl.chat_id),
    g.meeting_url,
    s.session_date,
    sp.start_time,
    coalesce(sp.timezone, 'Africa/Cairo'),
    case sp.class_language
      when 'arabic' then 'ar'
      when 'english' then 'en'
      else coalesce(nullif(p.language, ''), 'ar')
    end
  from public.pkg_group_sessions s
  join public.pkg_groups g on g.id = s.group_id
  join public.schedule_packages sp on sp.id = g.package_id
  join public.pkg_group_members m on m.group_id = g.id
                                  and coalesce(m.member_status, 'active') = 'active'
  join public.profiles p on p.user_id = m.user_id
  left join public.telegram_links tl on tl.user_id = m.user_id
  left join lateral (
    select c.chat_id from public.telegram_chats c
     where c.pkg_group_id = g.id and coalesce(c.bot_status, '') not in ('left', 'kicked')
     order by c.updated_at desc limit 1
  ) gc on true
  where g.is_active
    and coalesce(btrim(g.meeting_url), '') <> ''
    and coalesce(gc.chat_id, tl.chat_id) is not null
    and not exists (
      select 1 from public.telegram_group_reminder_log r
      where r.session_id = s.id and r.user_id = m.user_id
    )
    and (
      (s.session_date::timestamp + sp.start_time)
        at time zone coalesce(sp.timezone, 'Africa/Cairo')
    ) > now()
    and (
      (s.session_date::timestamp + sp.start_time)
        at time zone coalesce(sp.timezone, 'Africa/Cairo')
    ) <= now() + interval '15 minutes';
$function$;

-- Same candidates as before, private chats only (a group chat id is negative).
-- A student not linked in private is not asked; Re gets her card instead.
create or replace function public.telegram_group_attendance_ask_candidates()
 returns table(session_id uuid, user_id uuid, full_name text, chat_id bigint, language text)
 language sql
 stable
 set search_path to 'public'
as $function$
  select
    s.id,
    m.user_id,
    coalesce(nullif(btrim(p.name), ''), ''),
    tl.chat_id,
    case sp.class_language
      when 'arabic' then 'ar'
      when 'english' then 'en'
      else coalesce(nullif(p.language, ''), 'ar')
    end
  from public.pkg_group_sessions s
  join public.pkg_groups g on g.id = s.group_id
  join public.schedule_packages sp on sp.id = g.package_id
  join public.pkg_group_members m on m.group_id = g.id
                                  and coalesce(m.member_status, 'active') = 'active'
  join public.profiles p on p.user_id = m.user_id
  join public.telegram_links tl on tl.user_id = m.user_id
  where g.is_active
    and tl.chat_id > 0
    and not exists (
      select 1 from public.telegram_group_attendance_ask_log a
      where a.session_id = s.id and a.user_id = m.user_id
    )
    -- A default unapproved 'absent' row is seeded for every member of every
    -- future session, so it is not an answer. Settled means Re approved it or
    -- the student already said she came.
    and not exists (
      select 1 from public.pkg_attendance pa
      where pa.session_id = s.id and pa.user_id = m.user_id
        and (pa.admin_approved is true or pa.status = 'present')
    )
    and (
      ((s.session_date::timestamp + sp.start_time)
        at time zone coalesce(sp.timezone, 'Africa/Cairo'))
        + make_interval(mins => coalesce(sp.duration_min, 60))
    ) <= now()
    and (
      ((s.session_date::timestamp + sp.start_time)
        at time zone coalesce(sp.timezone, 'Africa/Cairo'))
        + make_interval(mins => coalesce(sp.duration_min, 60))
    ) >= now() - interval '30 hours';
$function$;
