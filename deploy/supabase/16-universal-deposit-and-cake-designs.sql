-- Migration 16: universal 70% deposit, payment ledger and focused cake design options.
-- Additive and reversible at the schema level. Does not edit products, categories,
-- existing order items, or existing payment references. Migration 14 is not included.

BEGIN;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS amount_paid_cents integer NOT NULL DEFAULT 0;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_amount_paid_nonnegative
  CHECK (amount_paid_cents >= 0);

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS design_specification jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_payment_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_status_check
  CHECK (payment_status = ANY (ARRAY[
    'not_paid'::text,
    'pending_verification'::text,
    'pending'::text,
    'partially_paid'::text,
    'expired'::text,
    'failed'::text,
    'paid'::text,
    'refunded'::text
  ]));

-- Existing paid test orders are represented as fully paid opening balances.
-- Unpaid and pending-verification test orders remain at zero paid.
UPDATE public.orders
SET amount_paid_cents = CASE
      WHEN payment_status = 'paid' THEN total_cents
      ELSE 0
    END,
    balance_cents = CASE
      WHEN payment_status = 'paid' THEN 0
      ELSE total_cents
    END
WHERE amount_paid_cents = 0;

CREATE TABLE IF NOT EXISTS public.order_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  provider text NOT NULL CHECK (provider IN ('stripe', 'bank_transfer', 'manual', 'cash', 'whatsapp')),
  payment_status text NOT NULL DEFAULT 'succeeded'
    CHECK (payment_status IN ('pending', 'pending_verification', 'succeeded', 'failed', 'refunded')),
  provider_reference text,
  idempotency_key text NOT NULL UNIQUE,
  stripe_session_id text UNIQUE,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

CREATE INDEX IF NOT EXISTS order_payments_order_created_idx
  ON public.order_payments (order_id, created_at DESC);

-- Preload the published one-way Etobicoke delivery bands. Keep the existing
-- delivery_mode and origin postal code unchanged until an administrator verifies
-- the bakery's actual origin postal code and enables distance pricing.
UPDATE public.settings
SET delivery_distance_config = jsonb_build_object(
  'bands', jsonb_build_array(
    jsonb_build_object('max_km', 15, 'fee_cents', 2500),
    jsonb_build_object('max_km', 20, 'fee_cents', 3000),
    jsonb_build_object('max_km', 25, 'fee_cents', 3500),
    jsonb_build_object('max_km', 30, 'fee_cents', 4000),
    jsonb_build_object('max_km', 35, 'fee_cents', 4500),
    jsonb_build_object('max_km', 40, 'fee_cents', 5500),
    jsonb_build_object('max_km', 45, 'fee_cents', 6000),
    jsonb_build_object('max_km', 50, 'fee_cents', 6500)
  )
)
WHERE delivery_mode <> 'distance' OR delivery_distance_config IS NULL;

-- Retire only the 6-inch single-layer choice. Keep the row so historical order
-- snapshots and any pre-existing references remain valid.
UPDATE public.product_option_choices
SET available = false, updated_at = now()
WHERE group_id = '30594a40-1fd1-4cca-8f80-280c9d975ec7'
  AND key = '6-inch-1-layer';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.product_option_choices
    WHERE group_id = '30594a40-1fd1-4cca-8f80-280c9d975ec7'
      AND key = '6-inch-1-layer'
      AND available = false
  ) THEN
    RAISE EXCEPTION 'Expected 6-inch-1-layer choice was not found or could not be retired';
  END IF;
END
$$;

ALTER TABLE public.order_payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.order_payments FROM anon, authenticated;
GRANT ALL ON TABLE public.order_payments TO service_role;

-- Seed an auditable opening-balance row for already-paid orders. This is a
-- reconciliation snapshot, not a claim about the historical payment method.
INSERT INTO public.order_payments (
  order_id, amount_cents, provider, payment_status, provider_reference,
  idempotency_key, metadata, paid_at
)
SELECT
  o.id,
  o.total_cents,
  CASE
    WHEN o.payment_provider = 'stripe' THEN 'stripe'
    WHEN o.payment_provider = 'bank_transfer' THEN 'bank_transfer'
    ELSE 'manual'
  END,
  'succeeded',
  o.payment_reference,
  'legacy-paid-order:' || o.id::text,
  jsonb_build_object('source', 'migration-16-paid-order-opening-balance'),
  coalesce(o.paid_at, o.updated_at)
FROM public.orders o
WHERE o.payment_status = 'paid'
  AND o.total_cents > 0
  AND NOT EXISTS (
    SELECT 1 FROM public.order_payments op WHERE op.order_id = o.id
  )
ON CONFLICT (idempotency_key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.record_order_payment(
  _order_id uuid,
  _amount_cents integer,
  _provider text,
  _idempotency_key text,
  _provider_reference text DEFAULT NULL,
  _metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS TABLE (
  payment_status text,
  amount_paid_cents integer,
  balance_cents integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  current_order public.orders%ROWTYPE;
  next_paid integer;
  existing_payment uuid;
  existing_amount integer;
  existing_status text;
  session_reference text;
BEGIN
  IF _amount_cents IS NULL OR _amount_cents <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be a positive number of cents';
  END IF;
  IF _idempotency_key IS NULL OR length(trim(_idempotency_key)) < 8 THEN
    RAISE EXCEPTION 'A stable payment idempotency key is required';
  END IF;

  SELECT * INTO current_order
  FROM public.orders
  WHERE id = _order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  session_reference := _metadata->>'stripe_session_id';
  SELECT id, amount_cents, payment_status
    INTO existing_payment, existing_amount, existing_status
  FROM public.order_payments
  WHERE order_id = _order_id
    AND (idempotency_key = _idempotency_key
      OR (session_reference IS NOT NULL AND stripe_session_id = session_reference))
  FOR UPDATE;

  IF FOUND AND existing_status = 'succeeded' THEN
    RETURN QUERY
      SELECT current_order.payment_status,
             current_order.amount_paid_cents,
             current_order.balance_cents;
    RETURN;
  END IF;

  IF current_order.status = 'cancelled' OR current_order.payment_status = 'refunded' THEN
    RAISE EXCEPTION 'Cancelled or refunded orders cannot accept payments';
  END IF;

  IF _provider NOT IN ('stripe', 'bank_transfer', 'manual', 'cash', 'whatsapp') THEN
    RAISE EXCEPTION 'Unsupported payment provider';
  END IF;

  IF current_order.amount_paid_cents = 0 AND _amount_cents < current_order.due_now_cents THEN
    RAISE EXCEPTION 'The initial payment must cover the full 70 percent merchandise deposit and delivery fee';
  END IF;

  IF _amount_cents > greatest(0, current_order.total_cents - current_order.amount_paid_cents) THEN
    RAISE EXCEPTION 'Payment exceeds the outstanding order balance';
  END IF;

  IF existing_payment IS NOT NULL THEN
    IF existing_status <> 'pending' OR existing_amount <> _amount_cents THEN
      RAISE EXCEPTION 'Pending payment does not match the verified Stripe amount';
    END IF;
    UPDATE public.order_payments
    SET payment_status = 'succeeded',
        provider_reference = _provider_reference,
        idempotency_key = _idempotency_key,
        metadata = coalesce(metadata, '{}'::jsonb) || coalesce(_metadata, '{}'::jsonb),
        paid_at = now()
    WHERE id = existing_payment;
  ELSE
    INSERT INTO public.order_payments (
      order_id, amount_cents, provider, payment_status,
      provider_reference, idempotency_key, metadata, paid_at
    ) VALUES (
      _order_id, _amount_cents, _provider, 'succeeded',
      _provider_reference, _idempotency_key, coalesce(_metadata, '{}'::jsonb), now()
    );
  END IF;

  next_paid := current_order.amount_paid_cents + _amount_cents;

  UPDATE public.orders
  SET amount_paid_cents = next_paid,
      balance_cents = greatest(0, total_cents - next_paid),
      payment_status = CASE
        WHEN next_paid >= total_cents THEN 'paid'
        ELSE 'partially_paid'
      END,
      status = CASE
        WHEN status = 'new' THEN 'confirmed'
        ELSE status
      END,
      paid_at = CASE WHEN next_paid >= total_cents THEN now() ELSE paid_at END,
      updated_at = now()
  WHERE id = _order_id;

  RETURN QUERY
    SELECT o.payment_status, o.amount_paid_cents, o.balance_cents
    FROM public.orders o
    WHERE o.id = _order_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_order_payment(uuid, integer, text, text, text, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_order_payment(uuid, integer, text, text, text, jsonb)
  TO service_role;

CREATE OR REPLACE FUNCTION public.refund_order_payment(
  _order_id uuid,
  _provider_reference text,
  _idempotency_key text
)
RETURNS TABLE (
  payment_status text,
  amount_paid_cents integer,
  balance_cents integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  current_order public.orders%ROWTYPE;
  next_paid integer;
  refunded_count integer;
BEGIN
  SELECT * INTO current_order
  FROM public.orders
  WHERE id = _order_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;

  UPDATE public.order_payments
  SET payment_status = 'refunded',
      metadata = coalesce(metadata, '{}'::jsonb) ||
        jsonb_build_object('refund_event_id', _idempotency_key)
  WHERE order_id = _order_id
    AND provider_reference = _provider_reference
    AND payment_status = 'succeeded';
  GET DIAGNOSTICS refunded_count = ROW_COUNT;

  IF refunded_count = 0 THEN
    RETURN QUERY SELECT current_order.payment_status,
                        current_order.amount_paid_cents,
                        current_order.balance_cents;
    RETURN;
  END IF;

  SELECT coalesce(sum(amount_cents), 0)::integer INTO next_paid
  FROM public.order_payments
  WHERE order_id = _order_id AND payment_status = 'succeeded';

  UPDATE public.orders
  SET amount_paid_cents = next_paid,
      balance_cents = greatest(0, total_cents - next_paid),
      payment_status = CASE
        WHEN next_paid >= total_cents THEN 'paid'
        WHEN next_paid > 0 THEN 'partially_paid'
        ELSE 'not_paid'
      END,
      paid_at = CASE WHEN next_paid >= total_cents THEN paid_at ELSE NULL END,
      updated_at = now()
  WHERE id = _order_id;

  RETURN QUERY
    SELECT o.payment_status, o.amount_paid_cents, o.balance_cents
    FROM public.orders o WHERE o.id = _order_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.refund_order_payment(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_order_payment(uuid, text, text)
  TO service_role;

-- Extend the existing atomic order-creation RPC to snapshot recreate/build
-- specifications with each order item. Other fields and insertion semantics
-- are preserved.
CREATE OR REPLACE FUNCTION public.create_order(_order jsonb, _items jsonb)
RETURNS TABLE(id uuid, reference text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  new_id uuid;
  new_ref text;
BEGIN
  INSERT INTO public.orders (
    reference, customer_name, email, phone, pickup_date, pickup_window,
    fulfilment, delivery_area, occasion, notes, allergies, heard_from,
    subtotal_cents, due_now_cents, has_quote_items, status,
    checkout_method, payer_name, transfer_reference, transfer_date,
    payment_provider, payment_status,
    delivery_fee_cents, total_cents, balance_cents, delivery_postal_code, delivery_snapshot,
    deposit_percent
  )
  SELECT
    o.reference, o.customer_name, o.email, o.phone, o.pickup_date, o.pickup_window,
    o.fulfilment, o.delivery_area, o.occasion, o.notes, o.allergies, o.heard_from,
    o.subtotal_cents, o.due_now_cents, o.has_quote_items, o.status,
    o.checkout_method, o.payer_name, o.transfer_reference, o.transfer_date,
    o.payment_provider, o.payment_status,
    coalesce(o.delivery_fee_cents, 0), coalesce(o.total_cents, 0), coalesce(o.balance_cents, 0),
    o.delivery_postal_code, coalesce(o.delivery_snapshot, '{}'::jsonb), o.deposit_percent
  FROM jsonb_to_record(_order) AS o(
    reference text, customer_name text, email text, phone text,
    pickup_date date, pickup_window text, fulfilment text, delivery_area text,
    occasion text, notes text, allergies text, heard_from text,
    subtotal_cents integer, due_now_cents integer, has_quote_items boolean,
    status text, checkout_method text, payer_name text, transfer_reference text,
    transfer_date date, payment_provider text, payment_status text,
    delivery_fee_cents integer, total_cents integer, balance_cents integer,
    delivery_postal_code text, delivery_snapshot jsonb, deposit_percent integer
  )
  RETURNING public.orders.id, public.orders.reference INTO new_id, new_ref;

  INSERT INTO public.order_items (
    order_id, product_id, product_slug, name, quantity,
    unit_price_cents, deposit_cents, pricing_mode, options, notes,
    options_snapshot, base_price_cents, options_total_cents,
    line_total_cents, line_due_now_cents, payment_rule, pack_size, deposit_percent,
    design_specification
  )
  SELECT
    new_id, i.product_id, i.product_slug, i.name, i.quantity,
    i.unit_price_cents, i.deposit_cents, i.pricing_mode::pricing_mode,
    coalesce(i.options, '{}'::jsonb), i.notes,
    coalesce(i.options_snapshot, '[]'::jsonb), coalesce(i.base_price_cents, 0),
    coalesce(i.options_total_cents, 0), coalesce(i.line_total_cents, 0),
    coalesce(i.line_due_now_cents, 0), coalesce(i.payment_rule, 'full')::payment_rule,
    i.pack_size, i.deposit_percent, coalesce(i.design_specification, '{}'::jsonb)
  FROM jsonb_to_recordset(_items) AS i(
    product_id uuid, product_slug text, name text, quantity integer,
    unit_price_cents integer, deposit_cents integer, pricing_mode text,
    options jsonb, notes text, options_snapshot jsonb,
    base_price_cents integer, options_total_cents integer,
    line_total_cents integer, line_due_now_cents integer,
    payment_rule text, pack_size integer, deposit_percent integer,
    design_specification jsonb
  );

  RETURN QUERY SELECT new_id, new_ref;
END;
$function$;

COMMIT;
