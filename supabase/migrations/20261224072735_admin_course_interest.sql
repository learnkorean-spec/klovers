-- What a student answered at her first sign-in (src/components/FirstVisit.tsx):
-- which course, and how she wants to start. Read straight from the account, so
-- there is no second copy to keep in step. Admins only, read only. The account
-- data can be edited by its owner, so only the known answers are returned.
create or replace function public.admin_course_interest()
 returns table(user_id uuid, course text, start_with text)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select u.id, c.course, i.intent
    from auth.users u
    left join lateral (select u.raw_user_meta_data->>'learning_language' as course
                        where u.raw_user_meta_data->>'learning_language' in ('korean','english','arabic','hungarian')) c on true
    left join lateral (select u.raw_user_meta_data->>'course_intent' as intent
                        where u.raw_user_meta_data->>'course_intent' in ('trial','join','explore','undecided')) i on true
   where public.has_role((select auth.uid()), 'admin'::public.app_role)
     and (c.course is not null or i.intent is not null)
$function$;
revoke all on function public.admin_course_interest() from public, anon;
grant execute on function public.admin_course_interest() to authenticated, service_role;
