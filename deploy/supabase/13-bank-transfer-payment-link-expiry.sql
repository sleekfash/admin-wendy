-- WB-13: Server-enforced three-hour expiry for bank-transfer payment links.
-- Additive and safe to apply more than once. Does not modify order totals,
-- payment state, existing receipt paths, products, or any Production project.

BEGIN;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_link_expires_at timestamptz;

-- Give existing unpaid transfer orders the same three-hour window measured
-- from their original creation time. Already-submitted slips remain pending
-- verification and are not reset.
UPDATE public.orders
SET payment_link_expires_at = created_at + interval '3 hours'
WHERE checkout_method = 'bank_transfer'
  AND payment_status = 'not_paid'
  AND payment_link_expires_at IS NULL;

CREATE OR REPLACE FUNCTION public.set_bank_transfer_payment_link_expiry()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.checkout_method = 'bank_transfer'
     AND NEW.payment_link_expires_at IS NULL THEN
    NEW.payment_link_expires_at := clock_timestamp() + interval '3 hours';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS orders_set_bank_transfer_payment_link_expiry ON public.orders;
CREATE TRIGGER orders_set_bank_transfer_payment_link_expiry
BEFORE INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.set_bank_transfer_payment_link_expiry();

CREATE INDEX IF NOT EXISTS orders_unpaid_transfer_link_expiry_idx
  ON public.orders (payment_link_expires_at)
  WHERE checkout_method = 'bank_transfer' AND payment_status = 'not_paid';

-- Payment must be verified before an order can become confirmed.
CREATE OR REPLACE FUNCTION public.require_paid_before_order_confirmation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'confirmed'
     AND OLD.status IS DISTINCT FROM NEW.status
     AND NEW.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'Order payment must be verified before confirmation';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS orders_require_paid_before_confirmation ON public.orders;
CREATE TRIGGER orders_require_paid_before_confirmation
BEFORE UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.require_paid_before_order_confirmation();

COMMIT;
