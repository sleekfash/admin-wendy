-- Catalogue, cupcake, custom-cake, pastry archive, and fixed delivery reconciliation.
-- Existing orders and order-item snapshots are not changed.

BEGIN;

INSERT INTO public.categories (
  id, slug, name, blurb, image_key, image_url, sort_order, visible
) VALUES
  (
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'celebration-cakes',
    'Custom cakes',
    'Custom buttercream and fondant cakes with every base size and design extra priced upfront.',
    NULL,
    'storage:custom-cakes/cake-example-04.jpg',
    1,
    true
  ),
  (
    'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d501',
    'cupcakes',
    'Cupcakes',
    'Fresh cupcakes in boxes of 6, 12 or 20.',
    'cupcakes',
    NULL,
    2,
    true
  ),
  (
    '696773f9-538d-464b-becb-02989fadb3fd',
    'cake-loaves',
    'Cake loaves',
    'Rich butter and fruit loaves, baked fresh and packed for gifting.',
    'cake-loaves',
    NULL,
    3,
    true
  ),
  (
    '6044569e-55de-4f3a-a13c-3db4db2a6b3c',
    'drinks',
    'Drinks',
    'Bottled party drinks mixed to order for your celebration.',
    NULL,
    NULL,
    4,
    true
  ),
  (
    'c1a00f1c-148e-4241-a67d-b8df36f6ec86',
    'pastries',
    'Archived pastries',
    'Archived savoury catalogue items.',
    'meat-pies',
    NULL,
    5,
    false
  )
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  blurb = EXCLUDED.blurb,
  image_key = EXCLUDED.image_key,
  image_url = EXCLUDED.image_url,
  sort_order = EXCLUDED.sort_order,
  visible = EXCLUDED.visible,
  updated_at = now();

UPDATE public.products
SET status = 'archived', available = false, updated_at = now()
WHERE category_id = 'c1a00f1c-148e-4241-a67d-b8df36f6ec86';

UPDATE public.products
SET
  short = '6 for $35, 12 for $60, or 20 for $110.',
  status = 'available',
  available = true,
  payment_rule = 'full',
  deposit_cents = NULL,
  deposit_percent = NULL,
  updated_at = now()
WHERE id = 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d502';

UPDATE public.products
SET
  price_cents = 0,
  deposit_cents = NULL,
  deposit_percent = 70,
  payment_rule = 'deposit',
  pricing_mode = 'deposit',
  short = 'Base cakes from $70; custom buttercream orders start at $130.',
  updated_at = now()
WHERE id = '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b';

DELETE FROM public.product_option_groups
WHERE product_id IN (
  '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b',
  'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d502'
);

INSERT INTO public.product_option_groups (
  id, product_id, key, label, required, allow_multiple, available, sort_order
) VALUES
  ('30594a40-1fd1-4cca-8f80-280c9d975ec7', '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b', 'size-layers', 'Size and layers', true, false, true, 1),
  ('aab61c6f-909a-416c-b9b3-40647ff36d5f', '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b', 'cake-add-ons', 'Design add-ons', false, true, true, 2),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b', 'extra-tiers', 'Extra tiers', false, true, true, 3),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d511', '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b', 'fondant-covering', 'Fondant covering', false, false, true, 4),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d512', '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b', 'tiering-fee', 'Tiering fee', false, false, true, 5),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d503', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d502', 'box-size', 'Box size', true, false, true, 1);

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
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d528', '30594a40-1fd1-4cca-8f80-280c9d975ec7', '10-inch-3-layers', '10 inch - 3 layers', 32000, true, 9),

  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d530', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'simple-edible-topper', 'Simple edible topper', 2500, true, 1),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d531', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'custom-edible-topper', 'Custom edible topper', 5000, true, 2),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d532', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'fondant-small-detail', 'Fondant letters or small detail', 1000, true, 3),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d533', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'special-colours', 'Special colours', 2000, true, 4),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d534', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'bows', 'Bows', 500, true, 5),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d535', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'cherries', 'Cherries', 500, true, 6),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d536', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'edible-glitter', 'Edible glitter', 500, true, 7),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d537', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'pearls', 'Pearls', 500, true, 8),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d538', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'crowns', 'Crowns', 500, true, 9),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d539', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'detailed-piping', 'Detailed piping work', 1000, true, 10),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d53a', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'edible-printed-image', 'Edible printed image', 2000, true, 11),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d53b', 'aab61c6f-909a-416c-b9b3-40647ff36d5f', 'rush-under-48-hours', 'Rush order under 48 hours', 2000, true, 12),

  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d540', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', 'second-tier-6-inch', 'Add a 2nd tier - 6 inch (3 layers)', 18000, true, 1),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d541', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', 'second-tier-8-inch', 'Add a 2nd tier - 8 inch (3 layers)', 25000, true, 2),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d542', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', 'second-tier-10-inch', 'Add a 2nd tier - 10 inch (3 layers)', 32000, true, 3),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d543', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', 'third-tier-6-inch', 'Add a 3rd tier - 6 inch (3 layers)', 18000, true, 4),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d544', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', 'third-tier-8-inch', 'Add a 3rd tier - 8 inch (3 layers)', 25000, true, 5),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d545', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d510', 'third-tier-10-inch', 'Add a 3rd tier - 10 inch (3 layers)', 32000, true, 6),

  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d550', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d511', 'fondant-1-tier', 'Fondant covering - 1 tier', 10000, true, 1),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d551', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d511', 'fondant-2-tiers', 'Fondant covering - 2 tiers', 20000, true, 2),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d552', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d511', 'fondant-3-tiers', 'Fondant covering - 3 tiers', 30000, true, 3),

  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d560', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d512', 'tiering-2-tiers', 'Tiering fee - 2 tiers', 4000, true, 1),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d561', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d512', 'tiering-3-tiers', 'Tiering fee - 3 tiers', 6000, true, 2),

  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d570', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d503', 'box-6', 'Box of 6', 0, true, 1),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d571', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d503', 'box-12', 'Box of 12', 2500, true, 2),
  ('f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d572', 'f25d4b7e-4f5f-4cab-8a2d-8ea0a9c8d503', 'box-20', 'Box of 20', 7500, true, 3);

INSERT INTO public.delivery_zones (
  id, name, postal_prefixes, fee_cents, active, sort_order
) VALUES
  ('c3f241b5-103d-434d-8a10-7a1fa0e8d424', 'Etobicoke', '{M8,M9}', 3000, true, 1),
  ('109911cd-7abb-4146-ac9f-73b7dfd9c324', 'Greater Toronto Area',
    '{M1,M2,M3,M4,M5,M6,M7,L4,L5,L6}', 3500, true, 2)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  postal_prefixes = EXCLUDED.postal_prefixes,
  fee_cents = EXCLUDED.fee_cents,
  active = EXCLUDED.active,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();

UPDATE public.delivery_zones
SET active = false, updated_at = now()
WHERE id = '8c5b6132-f41d-44c5-a4ea-3bd3bd0c0063';

UPDATE public.settings
SET
  delivery_mode = 'fixed_zones',
  delivery_origin_postal_code = NULL,
  delivery_distance_config = '{"bands": []}',
  updated_at = now()
WHERE singleton = true;

COMMIT;
