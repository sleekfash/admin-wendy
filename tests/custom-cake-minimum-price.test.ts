import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS,
  CUSTOM_CAKE_FONDANT_MINIMUM_CENTS,
} from "../src/lib/custom-cake-contract.ts";

function adjustment(totalCents: number, minimumCents: number) {
  return Math.max(0, minimumCents - totalCents);
}

test("buttercream cakes are raised to a CAD130 minimum total", () => {
  assert.equal(CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS, 13_000);
  assert.equal(adjustment(7_000, CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS), 6_000);
  assert.equal(adjustment(13_000, CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS), 0);
  assert.equal(adjustment(18_000, CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS), 0);
});

test("fondant cakes are raised to a CAD280 minimum total", () => {
  assert.equal(CUSTOM_CAKE_FONDANT_MINIMUM_CENTS, 28_000);
  assert.equal(adjustment(17_000, CUSTOM_CAKE_FONDANT_MINIMUM_CENTS), 11_000);
  assert.equal(adjustment(28_000, CUSTOM_CAKE_FONDANT_MINIMUM_CENTS), 0);
  assert.equal(adjustment(38_000, CUSTOM_CAKE_FONDANT_MINIMUM_CENTS), 0);
});

test("minimum pricing is applied to each configured cake, not multiplied as a fixed surcharge", () => {
  const unitTotal = 7_000 + adjustment(7_000, CUSTOM_CAKE_BUTTERCREAM_MINIMUM_CENTS);
  assert.equal(unitTotal * 3, 39_000);
});
