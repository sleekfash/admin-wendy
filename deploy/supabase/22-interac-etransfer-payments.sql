-- WB-22: Interac e-Transfer payment method.
-- Replaces the bank-transfer checkout option. No new payment table: interac
-- orders reuse the orders row (reference code = order reference, status =
-- payment_status, expiry = payment_link_expires_at) and the existing payment
-- ledger. Additive and safe to apply more than once.

BEGIN;

-- Settings: payout details for Interac e-Transfer.
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS etransfer_payout_email text,
  ADD COLUMN IF NOT EXISTS etransfer_recipient_name text;

-- Make the existing three-hour payment-link expiry trigger also cover interac.
CREATE OR REPLACE FUNCTION public.set_bank_transfer_payment_link_expiry()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.checkout_method IN ('bank_transfer', 'interac_etransfer')
     AND NEW.payment_link_expires_at IS NULL THEN
    NEW.payment_link_expires_at := clock_timestamp() + interval '3 hours';
  END IF;
  RETURN NEW;
END;
$function$;

-- Rename for clarity is optional; keep the existing trigger name.
DROP TRIGGER IF EXISTS orders_set_bank_transfer_payment_link_expiry ON public.orders;
CREATE TRIGGER orders_set_bank_transfer_payment_link_expiry
BEFORE INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.set_bank_transfer_payment_link_expiry();

CREATE INDEX IF NOT EXISTS orders_unpaid_interac_link_expiry_idx
  ON public.orders (payment_link_expires_at)
  WHERE checkout_method = 'interac_etransfer' AND payment_status = 'not_paid';

COMMIT;

-- Allow the payment ledger to record Interac e-Transfer payments.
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

  IF _provider IS NULL OR _provider NOT IN ('stripe', 'bank_transfer', 'interac_etransfer', 'manual', 'cash', 'whatsapp') THEN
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