-- Signup was failing with a 500 ("null value in column country of relation
-- profiles violates not-null constraint").
--
-- handle_new_user inserts country = '' (the signup form sends no country), and
-- the BEFORE INSERT trigger trg_profiles_fill_country then tried to fill it from
-- profiles.timezone. A new signup has no timezone, country_from_timezone(NULL)
-- returns NULL, and writing that NULL into the NOT NULL column aborted the whole
-- signup.
--
-- Applied directly to the live database on 2026-12-07 (this trigger and function
-- were not in any migration file). Keep '' when nothing can be derived.
-- Replaces the function only; the trigger is unchanged. SET search_path kept.
CREATE OR REPLACE FUNCTION public.fill_country_from_timezone()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
begin
  if (new.country is null or btrim(new.country) = '') then
    new.country := coalesce(public.country_from_timezone(new.timezone), '');
  end if;
  return new;
end $function$;
