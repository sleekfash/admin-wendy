-- Seed the ten cake design listings used by the internal custom-cake configurator.
-- Apply after 02-data.sql and 09-custom-cake-size-pricing.sql.
-- Idempotent: only the ten stable design product IDs are inserted or updated.
-- Does not touch option groups, option choices, orders, or order-item snapshots.

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.categories
    WHERE id = '382b2742-6d74-4a4c-9a1f-dabaf5755a2d'
      AND slug = 'celebration-cakes'
  ) THEN
    RAISE EXCEPTION 'Custom cake category is missing or has an unexpected identity';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.products
    WHERE id = '44ded383-6c8e-4cbd-a8a4-e42da64c0c8b'
      AND slug = 'tiered-celebration-cake'
      AND category_id = '382b2742-6d74-4a4c-9a1f-dabaf5755a2d'
  ) THEN
    RAISE EXCEPTION 'Canonical custom-cake product is missing or has an unexpected identity';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.products
    WHERE slug IN (
      'racing-adventure-cake',
      'wild-one-safari-cake',
      'pink-ranger-celebration-cake',
      'black-and-gold-graduation-cake',
      'royal-blue-golden-celebration-cake',
      'lilac-butterfly-cake',
      'ivory-and-pink-floral-cake',
      'pink-rose-ombre-cake',
      'monochrome-fan-celebration-cake',
      'tropical-getaway-cake'
    )
    AND id NOT IN (
      'c2026101-0001-4000-8000-000000000001',
      'c2026101-0001-4000-8000-000000000002',
      'c2026101-0001-4000-8000-000000000003',
      'c2026101-0001-4000-8000-000000000004',
      'c2026101-0001-4000-8000-000000000005',
      'c2026101-0001-4000-8000-000000000006',
      'c2026101-0001-4000-8000-000000000007',
      'c2026101-0001-4000-8000-000000000008',
      'c2026101-0001-4000-8000-000000000009',
      'c2026101-0001-4000-8000-000000000010'
    )
  ) THEN
    RAISE EXCEPTION 'A cake-design slug is already owned by a different product ID';
  END IF;
END
$$;

INSERT INTO public.products (
  id, slug, name, category_id, short, description, pricing_mode,
  price_cents, deposit_cents, deposit_percent, price_note, price_band,
  lead_time, serves, image_key, image_url, options, includes,
  available, sort_order, status, payment_rule, pack_size, pack_unit
) VALUES
  (
    'c2026101-0001-4000-8000-000000000001',
    'racing-adventure-cake',
    'Racing Adventure Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A blue racing-themed celebration cake with car toppers, flags and track-inspired details.',
    'A blue racing-themed celebration cake with car toppers, flags and track-inspired details.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/racing-adventure-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 2, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000002',
    'wild-one-safari-cake',
    'Wild One Safari Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A safari-inspired celebration cake with animal decorations, green leaves and a Wild One topper.',
    'A safari-inspired celebration cake with animal decorations, green leaves and a Wild One topper.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/wild-one-safari-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 3, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000003',
    'pink-ranger-celebration-cake',
    'Pink Ranger Celebration Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A pink celebration cake with ranger-themed toppers, purple piping and personalised lettering.',
    'A pink celebration cake with ranger-themed toppers, purple piping and personalised lettering.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/pink-ranger-celebration-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 4, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000004',
    'black-and-gold-graduation-cake',
    'Black & Gold Graduation Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'An ivory, black and gold graduation design with celebratory academic toppers.',
    'An ivory, black and gold graduation design with celebratory academic toppers.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/black-and-gold-graduation-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 5, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000005',
    'royal-blue-golden-celebration-cake',
    'Royal Blue Golden Celebration Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A royal-blue celebration design with blue flowers, pearl-style details and gold accents.',
    'A royal-blue celebration design with blue flowers, pearl-style details and gold accents.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/royal-blue-golden-celebration-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 6, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000006',
    'lilac-butterfly-cake',
    'Lilac Butterfly Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A lilac celebration design with pink butterflies, pearl-style details and a birthday topper.',
    'A lilac celebration design with pink butterflies, pearl-style details and a birthday topper.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/lilac-butterfly-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 7, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000007',
    'ivory-and-pink-floral-cake',
    'Ivory & Pink Floral Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'An ivory celebration design with pink and cream flowers, gold accents and a birthday topper.',
    'An ivory celebration design with pink and cream flowers, gold accents and a birthday topper.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/ivory-and-pink-floral-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 8, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000008',
    'pink-rose-ombre-cake',
    'Pink Rose Ombré Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A pink-to-ivory ombré celebration design with a large rose, round accents and gold details.',
    'A pink-to-ivory ombré celebration design with a large rose, round accents and gold details.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/pink-rose-ombre-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 9, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000009',
    'monochrome-fan-celebration-cake',
    'Monochrome Fan Celebration Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'An ivory and black celebration design with fan decorations and silver-style accents.',
    'An ivory and black celebration design with fan decorations and silver-style accents.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/monochrome-fan-celebration-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 10, 'available', 'deposit', NULL, NULL
  ),
  (
    'c2026101-0001-4000-8000-000000000010',
    'tropical-getaway-cake',
    'Tropical Getaway Cake',
    '382b2742-6d74-4a4c-9a1f-dabaf5755a2d',
    'A colourful tropical celebration design with palm trees, flowers and holiday-inspired details.',
    'A colourful tropical celebration design with palm trees, flowers and holiday-inspired details.',
    'deposit', 0, NULL, 70, NULL, NULL, '2 weeks', 'Varies by size',
    NULL, 'storage:custom-cakes/designs-20261015/tropical-getaway-cake.jpg',
    '[]', '["Cake board and box", "Chosen base cake", "Itemised design total"]',
    true, 11, 'available', 'deposit', NULL, NULL
  )
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  category_id = EXCLUDED.category_id,
  short = EXCLUDED.short,
  description = EXCLUDED.description,
  pricing_mode = EXCLUDED.pricing_mode,
  price_cents = EXCLUDED.price_cents,
  deposit_cents = EXCLUDED.deposit_cents,
  deposit_percent = EXCLUDED.deposit_percent,
  price_note = EXCLUDED.price_note,
  price_band = EXCLUDED.price_band,
  lead_time = EXCLUDED.lead_time,
  serves = EXCLUDED.serves,
  image_key = EXCLUDED.image_key,
  image_url = EXCLUDED.image_url,
  options = EXCLUDED.options,
  includes = EXCLUDED.includes,
  available = EXCLUDED.available,
  sort_order = EXCLUDED.sort_order,
  status = EXCLUDED.status,
  payment_rule = EXCLUDED.payment_rule,
  pack_size = EXCLUDED.pack_size,
  pack_unit = EXCLUDED.pack_unit,
  updated_at = clock_timestamp();

DO $$
BEGIN
  IF (
    SELECT count(*)
    FROM public.products
    WHERE id IN (
      'c2026101-0001-4000-8000-000000000001',
      'c2026101-0001-4000-8000-000000000002',
      'c2026101-0001-4000-8000-000000000003',
      'c2026101-0001-4000-8000-000000000004',
      'c2026101-0001-4000-8000-000000000005',
      'c2026101-0001-4000-8000-000000000006',
      'c2026101-0001-4000-8000-000000000007',
      'c2026101-0001-4000-8000-000000000008',
      'c2026101-0001-4000-8000-000000000009',
      'c2026101-0001-4000-8000-000000000010'
    )
      AND category_id = '382b2742-6d74-4a4c-9a1f-dabaf5755a2d'
      AND available = true
      AND status = 'available'
  ) <> 10 THEN
    RAISE EXCEPTION 'Cake design listing verification failed';
  END IF;
END
$$;

COMMIT;
