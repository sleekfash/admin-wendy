import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyCheckoutPaymentChoice,
  UNIVERSAL_DEPOSIT_PERCENT,
  dueNowIncludingDelivery,
} from "../src/lib/payment-selection.ts";

const customCake = {
  product_id: "44ded383-6c8e-4cbd-a8a4-e42da64c0c8b",
  quantity: 1,
  payment_rule: "deposit" as const,
  line_total_cents: 28_000,
  line_due_now_cents: 28_000,
};
const cupcake = {
  product_id: "00000000-0000-4000-8000-000000000001",
  quantity: 2,
  payment_rule: "full" as const,
  line_total_cents: 6_000,
  line_due_now_cents: 6_000,
};

// These tests cover merchandise only; the delivery fee is added in full by the server pricing engine.
test("the universal deposit rate is 70 percent", () => {
  assert.equal(UNIVERSAL_DEPOSIT_PERCENT, 70);
});

test("custom cakes and ordinary bakery products both use 70 percent", () => {
  const lines = applyCheckoutPaymentChoice([customCake, cupcake], "deposit");
  assert.deepEqual(lines.map((line) => line.line_due_now_cents), [19_600, 4_200]);
  assert.equal(lines.reduce((sum, line) => sum + line.line_due_now_cents, 0), 23_800);
  assert.ok(lines.every((line) => line.payment_rule === "deposit"));
  assert.ok(lines.every((line) => line.deposit_percent === 70));
});

test("a small product has no CAD 70 minimum deposit", () => {
  const [line] = applyCheckoutPaymentChoice(
    [{ ...cupcake, line_total_cents: 5_000 }],
    "deposit",
  );
  assert.equal(line?.line_due_now_cents, 3_500);
});

test("deposit allocation rounds the combined merchandise subtotal once", () => {
  const lines = applyCheckoutPaymentChoice(
    [
      { ...cupcake, line_total_cents: 1 },
      { ...cupcake, product_id: "00000000-0000-4000-8000-000000000002", line_total_cents: 1 },
      { ...cupcake, product_id: "00000000-0000-4000-8000-000000000003", line_total_cents: 1 },
    ],
    "deposit",
  );
  assert.equal(lines.reduce((sum, line) => sum + line.line_due_now_cents, 0), 2);
});

test("full payment charges every merchandise line in full", () => {
  const lines = applyCheckoutPaymentChoice([customCake, cupcake], "full");
  assert.deepEqual(lines.map((line) => line.line_due_now_cents), [28_000, 6_000]);
  assert.ok(lines.every((line) => line.payment_rule === "full"));
  assert.ok(lines.every((line) => line.deposit_percent === null));
});

test("delivery is collected in full on top of the 70 percent merchandise deposit", () => {
  assert.equal(dueNowIncludingDelivery(14_000, 2_500), 16_500);
});

test("full payment includes all merchandise and the full delivery fee", () => {
  assert.equal(dueNowIncludingDelivery(20_000, 2_500), 22_500);
});
