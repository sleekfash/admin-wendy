-- Migration 17: support deposit-backed order confirmation and payment transitions.
-- Additive function replacements only. Migration 14 remains excluded.

BEGIN;

CREATE OR REPLACE FUNCTION public.enforce_order_payment_transition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  allowed boolean := false;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.checkout_method IN ('bank_transfer', 'whatsapp')
       AND NEW.payment_status <> 'not_paid' THEN
      RAISE EXCEPTION 'Non-card orders must start unpaid';
    END IF;
    IF NEW.checkout_method NOT IN ('bank_transfer', 'whatsapp', 'card') THEN
      RAISE EXCEPTION 'Unknown checkout method';
    END IF;
    IF NEW.checkout_method = 'card' AND NEW.payment_status <> 'pending' THEN
      RAISE EXCEPTION 'Card orders must start pending';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.payment_status IS NOT DISTINCT FROM OLD.payment_status THEN
    RETURN NEW;
  END IF;

  allowed :=
    (OLD.payment_status = 'not_paid'
      AND NEW.payment_status IN ('pending_verification', 'partially_paid', 'paid')
      AND (NEW.payment_status <> 'pending_verification' OR NEW.slip_path IS NOT NULL))
    OR (OLD.payment_status = 'pending_verification'
      AND NEW.payment_status IN ('partially_paid', 'paid', 'not_paid'))
    OR (OLD.payment_status = 'pending'
      AND NEW.payment_status IN ('partially_paid', 'paid', 'expired', 'failed', 'not_paid'))
    OR (OLD.payment_status = 'partially_paid'
      AND NEW.payment_status IN ('pending_verification', 'paid', 'not_paid', 'refunded')
      AND (NEW.payment_status <> 'pending_verification' OR NEW.slip_path IS NOT NULL))
    OR (OLD.payment_status IN ('expired', 'failed')
      AND NEW.payment_status IN ('not_paid', 'partially_paid', 'paid'))
    OR (OLD.payment_status = 'paid' AND NEW.payment_status = 'refunded');

  IF NOT allowed THEN
    RAISE EXCEPTION 'Disallowed payment transition: % -> %', OLD.payment_status, NEW.payment_status;
  END IF;

  IF NEW.payment_status = 'pending_verification'
     AND OLD.checkout_method = 'card' THEN
    RAISE EXCEPTION 'Card orders cannot enter bank-transfer verification';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.require_paid_before_order_confirmation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'confirmed'
     AND OLD.status IS DISTINCT FROM NEW.status
     AND NEW.payment_status NOT IN ('paid', 'partially_paid') THEN
    RAISE EXCEPTION 'The required deposit or full payment must be verified before confirming the order';
  END IF;
  RETURN NEW;
END;
$function$;

COMMIT;
