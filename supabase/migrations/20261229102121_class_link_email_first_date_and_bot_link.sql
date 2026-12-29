-- The class link letter now carries the date of the first class and, for a
-- student not on the bot yet, her own Telegram link (Re, 29 Dec 2026).
create or replace function public.fn_send_group_class_link(_group_id uuid, _user_id uuid)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  _group   record;
  _pkg     record;
  _profile record;
  _member  record;
  _lang    text;
  _day     text;
  _url     text;
  _first   timestamptz;
  _code    text;
  _chat    bigint;
begin
  select m.* into _member
    from public.pkg_group_members m
   where m.group_id = _group_id and m.user_id = _user_id;

  if not found or _member.member_status <> 'active' or _member.class_link_sent_at is not null then
    return false;
  end if;

  select g.* into _group from public.pkg_groups g where g.id = _group_id;
  if not found then
    return false;
  end if;

  -- A closed group sends nothing, whatever its members' rows still say.
  if not coalesce(_group.is_active, false) then
    return false;
  end if;

  -- No room, no email — and "blank" here means what the template means by it.
  _url := regexp_replace(coalesce(_group.meeting_url, ''), '^\s+|\s+$', '', 'g');
  if _url = '' then
    return false;
  end if;

  select p.* into _pkg from public.schedule_packages p where p.id = _group.package_id;

  select pr.name, pr.email, pr.language
    into _profile
    from public.profiles pr
   where pr.user_id = _user_id;

  if _profile.email is null then
    return false;
  end if;

  _lang := coalesce(nullif(_profile.language, ''), 'ar');
  -- to_char(..., 'Day') blank-pads to nine characters.
  _day  := btrim(to_char(date '2026-01-04' + coalesce(_pkg.day_of_week, 0), 'Day'));

  -- The next class that has not started yet. None planned: no date line.
  select min((s.session_date + _pkg.start_time) at time zone coalesce(_pkg.timezone, 'Africa/Cairo'))
    into _first
    from public.pkg_group_sessions s
   where s.group_id = _group_id
     and (s.session_date + _pkg.start_time) at time zone coalesce(_pkg.timezone, 'Africa/Cairo') > now();

  -- Her personal bot link. A problem here must never stop the letter.
  begin
    select l.link_code, l.chat_id into _code, _chat
      from public.telegram_links l where l.user_id = _user_id limit 1;
    if not found then
      insert into public.telegram_links (user_id) values (_user_id)
      returning link_code into _code;
    end if;
  exception when others then
    _code := null;
  end;

  perform app_private.invoke_edge(
    'send-confirmation-email',
    jsonb_build_object(
      'template',       'class_link',
      'email',          _profile.email,
      'name',           coalesce(_profile.name, ''),
      'language',       _lang,
      'class_link_url', _url,
      'slot_day',       _day,
      'slot_time',      coalesce(substring(_pkg.start_time::text from 1 for 5), ''),
      'slot_timezone',  coalesce(_pkg.timezone, 'Africa/Cairo'),
      'group_name',     coalesce(_group.name, '')
    )
    || case when _first is not null
         then jsonb_build_object('first_class_date', to_char(_first at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))
         else '{}'::jsonb end
    || case when _code is not null and _chat is null
         then jsonb_build_object('telegram_url', 'https://t.me/learnkoreanwithkloversbot?start=' || _code)
         else '{}'::jsonb end
  );

  update public.pkg_group_members m
     set class_link_sent_at = now()
   where m.group_id = _group_id
     and m.user_id  = _user_id;

  -- Keep the enrollment row (what the admin Enrollments tab reads) in sync
  -- with the roster row this send was actually driven from. Only ever fills
  -- a null — never overwrites a timestamp already there.
  if _member.enrollment_id is not null then
    update public.enrollments e
       set class_link_sent_at = now()
     where e.id = _member.enrollment_id
       and e.class_link_sent_at is null;
  end if;

  return true;
end;
$function$;
