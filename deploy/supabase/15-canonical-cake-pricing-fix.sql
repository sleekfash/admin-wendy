-- Narrow repair for the live canonical custom-cake pricing mismatch.
-- Applies only to the canonical cake and its size/layer choices.
-- Safe to rerun; existing orders and order-item snapshots are unchanged.

BEGIN;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.products
    WHERE id = '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b'
  ) THEN
    RAISE EXCEPTION 'Canonical custom-cake product is missing';
  END IF;
END $$;

UPDATE public.products
SET
  category_id = '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
  slug = 'tiered-celebration-cake',
  price_cents = 0,
  deposit_cents = NULL,
  deposit_percent = 70,
  payment_rule = 'deposit',
  pricing_mode = 'deposit',
  status = 'available',
  available = true,
  updated_at = clock_timestamp()
WHERE id = '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b';

INSERT INTO public.product_option_groups (
  id, product_id, key, label, required, allow_multiple, available, sort_order
) VALUES (
  '30594a40-1fd1-4cca-8f80-280c9d975ec7',
  '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b',
  'size-layers',
  'Size and layers',
  true,
  false,
  true,
  1
)
ON CONFLICT (id) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  key = EXCLUDED.key,
  label = EXCLUDED.label,
  required = EXCLUDED.required,
  allow_multiple = EXCLUDED.allow_multiple,
  available = EXCLUDED.available,
  sort_order = EXCLUDED.sort_order,
  updated_at = clock_timestamp();

INSERT INTO public.product_option_choices (
  id, group_id, key, label, price_delta_cents, available, sort_order
) VALUES
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d520', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '6-inch-1-layer', '6 inch - 1 layer', 7000, true, 1),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d521', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '6-inch-2-layers', '6 inch - 2 layers', 13000, true, 2),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d522', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '6-inch-3-layers', '6 inch - 3 layers', 18000, true, 3),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d523', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '8-inch-1-layer', '8 inch - 1 layer', 10000, true, 4),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d524', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '8-inch-2-layers', '8 inch - 2 layers', 18000, true, 5),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d525', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '8-inch-3-layers', '8 inch - 3 layers', 25000, true, 6),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d526', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '10-inch-1-layer', '10 inch - 1 layer', 15000, true, 7),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d527', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '10-inch-2-layers', '10 inch - 2 layers', 25000, true, 8),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d528', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '10-inch-3-layers', '10 inch - 3 layers', 32000, true, 9)
ON CONFLICT (id) DO UPDATE SET
  group_id = EXCLUDED.group_id,
  key = EXCLUDED.key,
  label = EXCLUDED.label,
  price_delta_cents = EXCLUDED.price_delta_cents,
  available = EXCLUDED.available,
  sort_order = EXCLUDED.sort_order,
  updated_at = clock_timestamp();

DELETE FROM public.product_option_choices
WHERE group_id = '30594a40-1fd1-4cca-8f80-280c9d975ec7'
  AND key NOT IN (
    '6-inch-1-layer',
    '6-inch-2-layers',
    '6-inch-3-layers',
    '8-inch-1-layer',
    '8-inch-2-layers',
    '8-inch-3-layers',
    '10-inch-1-layer',
    '10-inch-2-layers',
    '10-inch-3-layers'
  );

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.products
    WHERE id = '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b'
      AND price_cents = 0
      AND deposit_percent = 70
      AND payment_rule = 'deposit'
      AND pricing_mode = 'deposit'
      AND category_id = '382b2742-6d74-4a4c-9a1f-dabaf5755a2d'
  ) THEN
    RAISE EXCEPTION 'Canonical custom-cake repair verification failed';
  END IF;

  IF (
    SELECT count(*)
    FROM public.product_option_choices
    WHERE group_id = '30594a40-1fd1-4cca-8f80-280c9d975ec7'
      AND available = true
      AND (
        (key = '6-inch-1-layer' AND price_delta_cents = 7000)
        OR (key = '6-inch-2-layers' AND price_delta_cents = 13000)
        OR (key = '6-inch-3-layers' AND price_delta_cents = 18000)
        OR (key = '8-inch-1-layer' AND price_delta_cents = 10000)
        OR (key = '8-inch-2-layers' AND price_delta_cents = 18000)
        OR (key = '8-inch-3-layers' AND price_delta_cents = 25000)
        OR (key = '10-inch-1-layer' AND price_delta_cents = 15000)
        OR (key = '10-inch-2-layers' AND price_delta_cents = 25000)
        OR (key = '10-inch-3-layers' AND price_delta_cents = 32000)
      )
  ) <> 9 THEN
    RAISE EXCEPTION 'Canonical custom-cake size/layer choice verification failed';
  END IF;
END $$;

COMMIT;
