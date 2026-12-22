-- A signed-in private student's Telegram link is tied to her roster row, not
-- always to her account: look it up through the roster too (Re, 23 Dec 2026).
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.time_suggestion_chat_id(uuid)'::regprocedure);
  if position('ts.user_id = s.user_id' in d) = 0 then
    execute replace(d,
      'where l.chat_id is not null and position(''@'' in s.c) > 0 and lower(trim(ts.email)) = s.c',
      'where l.chat_id is not null
        and ((s.user_id is not null and ts.user_id = s.user_id)
             or (position(''@'' in s.c) > 0 and lower(trim(ts.email)) = s.c))');
  end if;
end $do$;
