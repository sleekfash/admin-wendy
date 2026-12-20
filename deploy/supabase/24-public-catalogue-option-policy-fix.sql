-- Migration 24: separate anonymous catalogue reads from authenticated admin checks
-- for product option groups and choices.
-- Root cause: the previous combined SELECT policies called is_admin() for anon
-- requests, but migration 19 revoked anon EXECUTE on that helper. Anonymous
-- visitors should only see available option groups and choices for available
-- products; admin visibility remains available to authenticated admins through
-- private.is_admin().
-- No order, customer, payment, pricing, or catalogue data is modified.

BEGIN;

-- Remove legacy combined policies which evaluate the admin helper for anon.
-- Also drop any partially-applied split policies so this migration is rerunnable.
DROP POLICY IF EXISTS "public can read option groups" ON public.product_option_groups;
DROP POLICY IF EXISTS "public can read option choices" ON public.product_option_choices;
DROP POLICY IF EXISTS "anon can read available option groups" ON public.product_option_groups;
DROP POLICY IF EXISTS "anon can read available option choices" ON public.product_option_choices;
DROP POLICY IF EXISTS "signed in can read option groups" ON public.product_option_groups;
DROP POLICY IF EXISTS "signed in can read option choices" ON public.product_option_choices;

-- Anonymous storefront visitors can read only available option groups for
-- available products. These predicates do not invoke any role helper.
CREATE POLICY "anon can read available option groups"
ON public.product_option_groups FOR SELECT TO anon
USING (
  available = true
  AND EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_option_groups.product_id
      AND p.available = true
  )
);

-- A choice must be available, its parent group must be available, and the
-- group's parent product must be available.
CREATE POLICY "anon can read available option choices"
ON public.product_option_choices FOR SELECT TO anon
USING (
  available = true
  AND EXISTS (
    SELECT 1 FROM public.product_option_groups g
    WHERE g.id = product_option_choices.group_id
      AND g.available = true
      AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = g.product_id
          AND p.available = true
      )
  )
);

-- Authenticated users see the same public catalogue. Admins additionally
-- retain access to hidden/unavailable rows for management through the private
-- SECURITY DEFINER helper established by migration 19.
CREATE POLICY "signed in can read option groups"
ON public.product_option_groups FOR SELECT TO authenticated
USING (
  (
    available = true
    AND EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_option_groups.product_id
        AND p.available = true
    )
  )
  OR private.is_admin()
);

CREATE POLICY "signed in can read option choices"
ON public.product_option_choices FOR SELECT TO authenticated
USING (
  (
    available = true
    AND EXISTS (
      SELECT 1 FROM public.product_option_groups g
      WHERE g.id = product_option_choices.group_id
        AND g.available = true
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = g.product_id
            AND p.available = true
        )
    )
  )
  OR private.is_admin()
);

GRANT SELECT ON public.product_option_groups, public.product_option_choices TO anon, authenticated;

COMMIT;
