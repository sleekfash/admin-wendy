import assert from "node:assert/strict";
import { test } from "node:test";
import { CUSTOM_CAKE_PRODUCT_ID } from "../src/lib/custom-cake-contract.ts";
import {
  applyCheckoutPaymentChoice,
  CUSTOM_CAKE_MINIMUM_DEPOSIT_CENTS,
} from "../src/lib/payment-selection.ts";

const cake = {
  product_id: CUSTOM_CAKE_PRODUCT_ID,
  quantity: 1,
  payment_rule: "deposit" as const,
  line_total_cents: 28_000,
  line_due_now_cents: 19_600,
};

test("custom cake deposit is CAD70, not a percentage of the configured total", () => {
  const [line] = applyCheckoutPaymentChoice([cake], "deposit");
  assert.equal(line?.line_due_now_cents, 7_000);
  assert.equal(CUSTOM_CAKE_MINIMUM_DEPOSIT_CENTS, 7_000);
});

test("custom cake deposit never exceeds a configured total below CAD70", () => {
  const [line] = applyCheckoutPaymentChoice(
    [{ ...cake, line_total_cents: 6_500 }],
    "deposit",
  );
  assert.equal(line?.line_due_now_cents, 6_500);
});

test("full payment charges the complete custom cake total", () => {
  const [line] = applyCheckoutPaymentChoice([cake], "full");
  assert.equal(line?.line_due_now_cents, 28_000);
});

test("ordinary products remain payable in full when custom-cake deposit is selected", () => {
  const other = {
    product_id: "00000000-0000-4000-8000-000000000001",
    quantity: 1,
    payment_rule: "full" as const,
    line_total_cents: 6_000,
    line_due_now_cents: 6_000,
  };
  const [line] = applyCheckoutPaymentChoice([other], "deposit");
  assert.equal(line?.line_due_now_cents, 6_000);
});

test("full payment selection charges every priced line in full", () => {
  const other = {
    product_id: "00000000-0000-4000-8000-000000000001",
    quantity: 1,
    payment_rule: "deposit" as const,
    line_total_cents: 12_000,
    line_due_now_cents: 8_400,
  };
  const [line] = applyCheckoutPaymentChoice([other], "full");
  assert.equal(line?.line_due_now_cents, 12_000);
});

test("quantity does not multiply the order-line minimum deposit", () => {
  const [line] = applyCheckoutPaymentChoice(
    [{ ...cake, quantity: 3, line_total_cents: 84_000, line_due_now_cents: 58_800 }],
    "deposit",
  );
  assert.equal(line?.line_due_now_cents, 7_000);
});
