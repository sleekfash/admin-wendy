export const UNIVERSAL_DEPOSIT_PERCENT = 70;
export type CheckoutPaymentChoice = "full" | "deposit";

type PaymentLine = {
  product_id: string;
  quantity: number;
  payment_rule: "full" | "deposit";
  line_total_cents: number;
  line_due_now_cents: number;
  deposit_percent?: number | null;
  deposit_cents?: number | null;
};

/**
 * Apply the universal merchandise deposit to server-priced lines.
 * The order-level target is rounded once, then allocated by largest remainder
 * so line snapshots always sum exactly to 70% of the merchandise subtotal.
 * Delivery is deliberately excluded and is added in full by priceCart.
 */
export function applyCheckoutPaymentChoice<T extends PaymentLine>(
  lines: T[],
  choice: CheckoutPaymentChoice,
): T[] {
  if (choice === "full") {
    return lines.map((line) => ({
      ...line,
      payment_rule: "full",
      deposit_percent: null,
      deposit_cents: null,
      line_due_now_cents: line.line_total_cents,
    }));
  }

  const target = Math.round(
    (lines.reduce((sum, line) => sum + line.line_total_cents, 0) *
      UNIVERSAL_DEPOSIT_PERCENT) /
      100,
  );
  const allocations = lines.map((line, index) => ({
    index,
    base: Math.floor((line.line_total_cents * UNIVERSAL_DEPOSIT_PERCENT) / 100),
    remainder: (line.line_total_cents * UNIVERSAL_DEPOSIT_PERCENT) % 100,
  }));
  let centsLeft = target - allocations.reduce((sum, item) => sum + item.base, 0);
  allocations
    .slice()
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
    .forEach((item) => {
      if (centsLeft > 0) {
        allocations[item.index]!.base += 1;
        centsLeft -= 1;
      }
    });

  return lines.map((line, index) => ({
    ...line,
    payment_rule: "deposit",
    deposit_percent: UNIVERSAL_DEPOSIT_PERCENT,
    deposit_cents: null,
    line_due_now_cents: allocations[index]!.base,
  }));
}

/** Merchandise deposit plus the complete delivery fee. */
export function dueNowIncludingDelivery(merchandiseDueNowCents: number, deliveryFeeCents: number): number {
  if (!Number.isSafeInteger(merchandiseDueNowCents) || merchandiseDueNowCents < 0) {
    throw new RangeError("Merchandise due-now amount must be non-negative integer cents.");
  }
  if (!Number.isSafeInteger(deliveryFeeCents) || deliveryFeeCents < 0) {
    throw new RangeError("Delivery fee must be non-negative integer cents.");
  }
  return merchandiseDueNowCents + deliveryFeeCents;
}
