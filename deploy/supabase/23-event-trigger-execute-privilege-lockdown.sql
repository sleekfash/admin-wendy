-- Migration 23: restrict ordinary API roles from executing the public RLS event-trigger function.
-- The event trigger remains owned and executable by postgres; service_role retains
-- explicit execution permission for trusted maintenance. Ordinary storefront and
-- authenticated roles do not need to call this event-trigger function directly.

BEGIN;
REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO postgres, service_role;
COMMIT;
