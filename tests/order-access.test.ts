import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { issueOrderPaymentAccess, verifyOrderPaymentAccess } from "../src/lib/order-access.server.ts";

const original = process.env.ORDER_PAYMENT_ACCESS_SECRET;
before(() => { process.env.ORDER_PAYMENT_ACCESS_SECRET = "e2e-test-signing-secret-keep-out-of-production-123"; });
after(() => {
  if (original === undefined) delete process.env.ORDER_PAYMENT_ACCESS_SECRET;
  else process.env.ORDER_PAYMENT_ACCESS_SECRET = original;
});

test("issue a 256-bit order-scoped bearer capability", () => {
  const key = issueOrderPaymentAccess("order-1", "WB-260001", "2026-12-10T15:00:00.000Z");
  assert.match(key, /^[a-f0-9]{64}$/);
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260001", key, "2026-12-10T15:00:00.000Z"), true);
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260001", key, "2026-12-10T16:00:00.000Z"), false);
});

test("reject access to a different order or reference", () => {
  const key = issueOrderPaymentAccess("order-1", "WB-260001", "2026-12-10T15:00:00.000Z");
  assert.equal(verifyOrderPaymentAccess("order-2", "WB-260001", key, "2026-12-10T15:00:00.000Z"), false);
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260002", key, "2026-12-10T15:00:00.000Z"), false);
});

test("reject invalid, truncated, and altered capabilities", () => {
  const key = issueOrderPaymentAccess("order-1", "WB-260001", "2026-12-10T15:00:00.000Z");
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260001", "", "2026-12-10T15:00:00.000Z"), false);
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260001", key.slice(1), "2026-12-10T15:00:00.000Z"), false);
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260001", "g".repeat(64), "2026-12-10T15:00:00.000Z"), false);
  assert.equal(verifyOrderPaymentAccess("order-1", "WB-260001", "0".repeat(64), "2026-12-10T15:00:00.000Z"), false);
});
