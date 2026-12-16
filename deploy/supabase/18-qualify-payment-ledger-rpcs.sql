-- Migration 18: qualify payment-ledger queries to avoid PL/pgSQL output-column
-- ambiguity and keep payment/refund functions deterministic.

BEGIN;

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
  FROM public.orders o
  WHERE o.id = _order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  session_reference := _metadata->>'stripe_session_id';
  SELECT op.id, op.amount_cents, op.payment_status
    INTO existing_payment, existing_amount, existing_status
  FROM public.order_payments op
  WHERE op.order_id = _order_id
    AND (
      op.idempotency_key = _idempotency_key
      OR (session_reference IS NOT NULL AND op.stripe_session_id = session_reference)
    )
  FOR UPDATE OF op;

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

  IF _provider IS NULL OR _provider NOT IN ('stripe', 'bank_transfer', 'manual', 'cash', 'whatsapp') THEN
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
    UPDATE public.order_payments op
    SET payment_status = 'succeeded',
        provider_reference = _provider_reference,
        idempotency_key = _idempotency_key,
        metadata = coalesce(op.metadata, '{}'::jsonb) || coalesce(_metadata, '{}'::jsonb),
        paid_at = now()
    WHERE op.id = existing_payment;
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

  UPDATE public.orders o
  SET amount_paid_cents = next_paid,
      balance_cents = greatest(0, o.total_cents - next_paid),
      payment_status = CASE
        WHEN next_paid >= o.total_cents THEN 'paid'
        ELSE 'partially_paid'
      END,
      status = CASE
        WHEN o.status = 'new' THEN 'confirmed'
        ELSE o.status
      END,
      paid_at = CASE WHEN next_paid >= o.total_cents THEN now() ELSE o.paid_at END,
      updated_at = now()
  WHERE o.id = _order_id;

  RETURN QUERY
    SELECT o.payment_status, o.amount_paid_cents, o.balance_cents
    FROM public.orders o
    WHERE o.id = _order_id;
END;
$function$;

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
  FROM public.orders o
  WHERE o.id = _order_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;

  UPDATE public.order_payments op
  SET payment_status = 'refunded',
      metadata = coalesce(op.metadata, '{}'::jsonb) ||
        jsonb_build_object('refund_event_id', _idempotency_key)
  WHERE op.order_id = _order_id
    AND op.provider = 'stripe'
    AND op.provider_reference = _provider_reference
    AND op.payment_status = 'succeeded';
  GET DIAGNOSTICS refunded_count = ROW_COUNT;

  IF refunded_count = 0 THEN
    RETURN QUERY SELECT current_order.payment_status,
                        current_order.amount_paid_cents,
                        current_order.balance_cents;
    RETURN;
  END IF;

  SELECT coalesce(sum(op.amount_cents), 0)::integer INTO next_paid
  FROM public.order_payments op
  WHERE op.order_id = _order_id
    AND op.payment_status = 'succeeded';

  UPDATE public.orders o
  SET amount_paid_cents = next_paid,
      balance_cents = greatest(0, o.total_cents - next_paid),
      payment_status = CASE
        WHEN next_paid >= o.total_cents THEN 'paid'
        WHEN next_paid > 0 THEN 'partially_paid'
        ELSE 'not_paid'
      END,
      paid_at = CASE WHEN next_paid >= o.total_cents THEN o.paid_at ELSE NULL END,
      updated_at = now()
  WHERE o.id = _order_id;

  RETURN QUERY
    SELECT o.payment_status, o.amount_paid_cents, o.balance_cents
    FROM public.orders o WHERE o.id = _order_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_order_payment(uuid, integer, text, text, text, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_order_payment(uuid, integer, text, text, text, jsonb)
  TO service_role;
REVOKE ALL ON FUNCTION public.refund_order_payment(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_order_payment(uuid, text, text)
  TO service_role;

COMMIT;
