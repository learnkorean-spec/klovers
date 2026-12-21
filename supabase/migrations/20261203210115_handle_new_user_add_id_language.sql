-- handle_new_user() only recognised 'en'/'ar' for profiles.language, coercing
-- any other value (including 'id', Bahasa) to 'ar'. Since Bahasa became a
-- third site display language, a Bahasa-reading signup was silently recorded
-- as Arabic-speaking at the database level. Add an 'id' branch, preserving
-- every other clause (SECURITY DEFINER, SET search_path, the insert) exactly
-- as it stood live before this migration — verified against
-- pg_get_functiondef('public.handle_new_user'::regproc) before writing this.
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _reset_version text;
  _language      text;
BEGIN
  SELECT value INTO _reset_version FROM public.app_settings WHERE key = 'app_reset_version';

  -- Three known values only. An unrecognised one is not a language, it is noise.
  _language := CASE lower(COALESCE(NEW.raw_user_meta_data->>'language', ''))
                 WHEN 'en' THEN 'en'
                 WHEN 'ar' THEN 'ar'
                 WHEN 'id' THEN 'id'
                 ELSE 'ar'
               END;

  INSERT INTO public.profiles (user_id, name, email, country, level, reset_version, language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'country', ''),
    COALESCE(NEW.raw_user_meta_data->>'level', ''),
    COALESCE(_reset_version, '1'),
    _language
  );
  RETURN NEW;
END;
$function$;
