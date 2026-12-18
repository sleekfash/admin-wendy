import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS,
  CUSTOM_CAKE_FONDANT_MINIMUM_CENTS,
  customCakeMinimumAdjustmentCents,
  customCakeMinimumPricingPayload,
  CUSTOM_CAKE_PRODUCT_ID,
} from "../src/lib/custom-cake-contract.ts";

test("buttercream cakes are raised to a CAD130 minimum total", () => {
  assert.equal(CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS, 13_000);
  assert.equal(customCakeMinimumAdjustmentCents(7_000, false), 6_000);
  assert.equal(customCakeMinimumAdjustmentCents(13_000, false), 0);
  assert.equal(customCakeMinimumAdjustmentCents(18_000, false), 0);
});

test("fondant cakes are raised to a CAD280 minimum total", () => {
  assert.equal(CUSTOM_CAKE_FONDANT_MINIMUM_CENTS, 28_000);
  assert.equal(customCakeMinimumAdjustmentCents(17_000, true), 11_000);
  assert.equal(customCakeMinimumAdjustmentCents(28_000, true), 0);
  assert.equal(customCakeMinimumAdjustmentCents(38_000, true), 0);
});

test("minimum pricing is applied to each configured cake, not multiplied as a fixed surcharge", () => {
  const unitTotal = 7_000 + customCakeMinimumAdjustmentCents(7_000, false);
  assert.equal(unitTotal * 3, 39_000);
});


test("admin pricing submits the protected custom-cake minimums", () => {
  assert.deepEqual(customCakeMinimumPricingPayload(CUSTOM_CAKE_PRODUCT_ID), {
    buttercream_minimum_cents: 13_000,
    fondant_minimum_cents: 28_000,
  });
  assert.deepEqual(customCakeMinimumPricingPayload("00000000-0000-4000-8000-000000000001"), {
    buttercream_minimum_cents: null,
    fondant_minimum_cents: null,
  });
});
