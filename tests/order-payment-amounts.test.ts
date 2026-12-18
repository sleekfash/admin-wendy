import assert from "node:assert/strict";
import { test } from "node:test";
import { getOrderPaymentAmounts } from "../src/lib/order-payment-amounts.ts";

test("unpaid deposit order separates the initial payment from the later balance", () => {
  assert.deepEqual(
    getOrderPaymentAmounts({
      amount_paid_cents: 0,
      due_now_cents: 7_000,
      balance_cents: 3_000,
    }),
    { dueNowCents: 7_000, balanceLaterCents: 3_000 },
  );
});

test("partially paid order shows the remaining balance as due now", () => {
  assert.deepEqual(
    getOrderPaymentAmounts({
      amount_paid_cents: 7_000,
      due_now_cents: 7_000,
      balance_cents: 3_000,
    }),
    { dueNowCents: 3_000, balanceLaterCents: 0 },
  );
});

test("a further instalment reduces the remaining amount due", () => {
  assert.deepEqual(
    getOrderPaymentAmounts({
      amount_paid_cents: 8_500,
      due_now_cents: 7_000,
      balance_cents: 1_500,
    }),
    { dueNowCents: 1_500, balanceLaterCents: 0 },
  );
});

test("fully paid order has no amount due now or later", () => {
  assert.deepEqual(
    getOrderPaymentAmounts({
      amount_paid_cents: 10_000,
      due_now_cents: 7_000,
      balance_cents: 0,
    }),
    { dueNowCents: 0, balanceLaterCents: 0 },
  );
});

test("unpaid full-payment order shows the complete total due now", () => {
  assert.deepEqual(
    getOrderPaymentAmounts({
      amount_paid_cents: 0,
      due_now_cents: 10_000,
      balance_cents: 0,
    }),
    { dueNowCents: 10_000, balanceLaterCents: 0 },
  );
});
