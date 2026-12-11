import { isCustomCakeProduct } from "./custom-cake-contract";

export const CUSTOM_CAKE_MINIMUM_DEPOSIT_CENTS = 7_000;
export type CheckoutPaymentChoice = "full" | "deposit";

type PaymentLine = {
  product_id: string;
  quantity: number;
  payment_rule: "full" | "deposit";
  line_total_cents: number;
  line_due_now_cents: number;
};

/**
 * Apply the customer's checkout payment choice to server-priced lines.
 * The browser supplies only the choice; product identity, quantity and line
 * totals have already been validated and priced from database records.
 *
 * A custom-cake deposit is a CAD 70 minimum per configured cake order line.
 * Other products and delivery remain payable in full. Selecting full payment
 * always charges every line.
 */
export function applyCheckoutPaymentChoice<T extends PaymentLine>(
  lines: T[],
  choice: CheckoutPaymentChoice,
): T[] {
  return lines.map((line) => {
    const customCakeDeposit =
      choice === "deposit" &&
      line.payment_rule === "deposit" &&
      isCustomCakeProduct(line.product_id);

    const dueNow = customCakeDeposit
      ? Math.min(line.line_total_cents, CUSTOM_CAKE_MINIMUM_DEPOSIT_CENTS)
      : line.line_total_cents;

    return { ...line, line_due_now_cents: dueNow };
  });
}
