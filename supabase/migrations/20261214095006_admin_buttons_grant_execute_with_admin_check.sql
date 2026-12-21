-- "Backfill" and "Sync + Clean" in /admin failed with permission denied: signed-in
-- users had no EXECUTE on the functions behind them. Grant it, after adding the
-- admin check the two pkg_groups functions never had. Applied live 14 Dec 2026.
DO $mig$
DECLARE f text; def text;
BEGIN
  FOREACH f IN ARRAY ARRAY['public.cleanup_pkg_groups()','public.ensure_pkg_groups_for_packages()'] LOOP
    def := pg_get_functiondef(f::regprocedure);
    IF position('has_role' in def) = 0 THEN
      -- Signed-in visitors must be admins; migrations and service_role (no end-user JWT) still run.
      def := regexp_replace(def, '\mBEGIN\M', E'BEGIN\n  IF auth.role() IN (''anon'', ''authenticated'') AND NOT public.has_role(auth.uid(), ''admin'') THEN\n    RAISE EXCEPTION ''Unauthorized'';\n  END IF;\n');
      EXECUTE def;
    END IF;
  END LOOP;
END $mig$;
REVOKE EXECUTE ON FUNCTION public.backfill_missing_enrollments(), public.cleanup_pkg_groups(), public.ensure_pkg_groups_for_packages() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.backfill_missing_enrollments(), public.cleanup_pkg_groups(), public.ensure_pkg_groups_for_packages() TO authenticated;
