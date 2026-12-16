-- Migration 20: separate anonymous catalogue reads from authenticated admin checks.
-- Root cause: the previous public SELECT policies called public.is_admin() for
-- anon requests, but migration 19 intentionally revoked anon EXECUTE on that
-- helper. Anonymous visitors should only see published catalogue rows; admin
-- visibility remains available to authenticated admins through private.is_admin().
-- No order, customer, payment, pricing, or catalogue data is modified.

BEGIN;

-- Remove legacy combined policies which evaluate the admin helper for anon.
DROP POLICY IF EXISTS "public can read visible categories" ON public.categories;
DROP POLICY IF EXISTS "public can read products" ON public.products;
DROP POLICY IF EXISTS "anon can read visible categories" ON public.categories;
DROP POLICY IF EXISTS "anon can read available products" ON public.products;
DROP POLICY IF EXISTS "signed in can read categories" ON public.categories;
DROP POLICY IF EXISTS "signed in can read products" ON public.products;

-- Anonymous storefront visitors can read only published categories and
-- available products. These predicates do not invoke any role helper.
CREATE POLICY "anon can read visible categories"
ON public.categories FOR SELECT TO anon
USING (visible = true);

CREATE POLICY "anon can read available products"
ON public.products FOR SELECT TO anon
USING (available = true);

-- Authenticated users see the same public catalogue. Admins additionally
-- retain access to hidden/unavailable rows for management through the private
-- SECURITY DEFINER helper established by migration 19.
CREATE POLICY "signed in can read categories"
ON public.categories FOR SELECT TO authenticated
USING (visible = true OR private.is_admin());

CREATE POLICY "signed in can read products"
ON public.products FOR SELECT TO authenticated
USING (available = true OR private.is_admin());

GRANT SELECT ON public.categories, public.products TO anon, authenticated;

COMMIT;
