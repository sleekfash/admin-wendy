# WB-A06 — staging and checkout verification report

**Updated:** 13 December 2026  
**Repository:** `sleekfash/admin-wendy`  
**Production code release:** main `ef1c2e0e22baa947850bd10f519a9039809ff6f3`  
**Scope:** Verify restored staging access, migration 15 rehearsal evidence, pricing state, existing checkout snapshots, Preview isolation, owner-confirmed hosted Preview acceptance, and remaining Production release gates.

## Executive result

Staging access is restored and the staging database is active. Its migration ledger records the migration-15 apply, targeted rollback, and reapplication sequence. The final canonical custom-cake data matches the required zero-base and nine complete size/layer prices.

The source-level tests and prior CI checks cover the CAD $70 deposit/full-payment rules and CAD $130/CAD $280 finish minimums. Two existing staging bank-transfer records also contain the expected persisted pricing and payment snapshots.

**Hosted Preview acceptance — owner-confirmed.** On 13 December 2026, the owner confirmed: “Preview testing worked fine.” The tested custom-cake feature Preview has branch-scoped Staging credentials; the documentation branch's general Preview does not have a service-role credential and is not the checkout-test target. This report records the successful Preview test as owner-confirmed, not independently browser-observed in this session: the browser extension could not read the authenticated Supabase/Preview tabs. The exact individual cases were not itemised in the owner's message, so this report does not claim separate tool-verified results for each matrix item. No new order or payment was created during this follow-up.

Production was inspected read-only. Migration 15 was not applied to Production. Migration 14 was not executed.

## 1. Staging project and database

Supabase project:

- Name: `wendys-bakehouse-staging`
- Project ID: `zwvyzfsfvfffvcfrumfa`
- Account connection: `Sleek-vercel`
- Organisation ID: `vercel_icfg_RPIRcRkyh3B3ihRMsRqrlncf`
- Region: `eu-west-2`
- Status at verification: `ACTIVE_HEALTHY`
- PostgreSQL: `17.11.0.018`

The connected `Sleekfash` account still does not have access to this project; the `Sleek-vercel` connection does. No project restore, plan upgrade, project pause, or deletion was required during this check.

Read-only staging counts at verification: 21 products, 2 orders, 2 order items, and 0 pricing-change audit rows.

## 2. Migration 15 rehearsal evidence

The staging Supabase migration ledger contains 13 entries. Its final three entries are recorded sequentially as:

1. `staging_rehearsal_15_canonical_cake_pricing_fix` — version `20261212163744`
2. `staging_rehearsal_15_targeted_rollback` — version `20261212163757`
3. `staging_rehearsal_15_reapplication` — version `20261212163801`

This is evidence of the recorded apply/rollback/reapply sequence. The final live data checks below confirm the reapplication result. The report does not claim a full physical backup-restore exercise; that is not evidenced by the migration ledger alone.

## 3. Canonical custom-cake configuration

The staging canonical product is `tiered-celebration-cake`, ID `44ded383-6c8e-4cbd-a8a4-e42da64c0c8b`.

Verified live product state:

- `price_cents = 0`
- `deposit_percent = 70`
- `payment_rule = deposit`
- `pricing_mode = deposit`
- `status = available`, `available = true`
- Category is visible `celebration-cakes`.

All nine size/layer choices are available and hold the complete base price:

| Choice | Price |
| --- | ---: |
| 6 inch — 1 layer | CAD $70 |
| 6 inch — 2 layers | CAD $130 |
| 6 inch — 3 layers | CAD $180 |
| 8 inch — 1 layer | CAD $100 |
| 8 inch — 2 layers | CAD $180 |
| 8 inch — 3 layers | CAD $250 |
| 10 inch — 1 layer | CAD $150 |
| 10 inch — 2 layers | CAD $250 |
| 10 inch — 3 layers | CAD $320 |

The size/layer group is required and single-select. The design add-ons (12 choices), extra tiers (6), fondant covering (3), and tiering fee (2) groups are present and enabled; all listed choices were reported available.

The staging product's `buttercream_minimum_cents` and `fondant_minimum_cents` columns are NULL. The current server pricing engine instead uses fixed source constants: CAD $130 (13,000 cents) for buttercream and CAD $280 (28,000 cents) for fondant. `customCakeMinimumAdjustmentCents` applies any shortfall to each configured cake before quantity multiplication, and `pricing.server.ts` stores the adjustment in the option snapshot. The regression suite `tests/custom-cake-minimum-price.test.ts` covers both minimums and per-cake quantity behaviour. Do not confuse the nullable staging columns with the authoritative pricing logic.

## 4. Existing staging checkout snapshots

Two pre-existing staging orders were inspected read-only. Both are unpaid bank-transfer records. They were not created during this verification pass.

| Existing configured cake | Saved line total | Due now | Balance |
| --- | ---: | ---: | ---: |
| 6-inch, 1-layer buttercream; minimum adjustment applied | CAD $130 | CAD $70 | CAD $60 |
| 6-inch, 2-layer, bow, 1-tier fondant; minimum adjustment applied | CAD $280 | CAD $70 | CAD $210 |

The persisted order-item snapshots show a zero base price, selected option deltas, the appropriate buttercream/fondant minimum adjustment, and a CAD $70 due-now amount. This is useful evidence that those snapshots were persisted in staging. It is not a new end-to-end test run, and the records remain `not_paid`.

No new order, transfer, Stripe session, or payment was created during this check.

## 5. Source and CI coverage

The main source contains these relevant automated tests:

- `tests/payment-selection.test.ts`: fixed CAD $70 deposit, cap below CAD $70, full custom-cake payment, non-cake lines due in full, full-payment selection for all lines, and deposit not multiplied by quantity.
- `tests/custom-cake-minimum-price.test.ts`: CAD $130 buttercream floor, CAD $280 fondant floor, and per-configured-cake quantity handling.
- `tests/custom-cake-pricing.test.ts`: nine complete size/layer prices, minimum-aware starting price, ordinary product pricing, fail-closed incomplete configuration, and migration SQL assertions.
- `tests/minimal-checkout.test.ts`: checkout schema accepts full/deposit choices and validates acknowledgement, dates, and delivery fields.

PR #19's checkout-security/build and deploy-validation CI checks passed on its tested head. PR #20's documentation validation check passed on its current head before this report update. These automated checks do not replace hosted browser acceptance.

## 6. Vercel Preview environment and hosted-test blocker

The global Preview values were individually retrieved without exposing credentials. Both `SUPABASE_PROJECT_ID` and `VITE_SUPABASE_PROJECT_ID` resolve to staging `zwvyzfsfvfffvcfrumfa`; both server/client Supabase URLs resolve to that same staging host. This verifies the default Preview database destination is not Production.

A separate check of environment-variable metadata found:

- There is **no global Preview `SUPABASE_SERVICE_ROLE_KEY`**.
- The server client in `src/integrations/supabase/client.server.ts` throws during initialisation if `SUPABASE_SERVICE_ROLE_KEY` is absent.
- A staging service-role credential is configured only as a branch-scoped Preview variable on `fix/custom-cake-cad70-minimum-deposit-2026-12-main-sync`. Do not copy this privileged value into global Preview settings. Keep privileged credentials branch-scoped and staging-only.
- The PR #20 documentation Preview is READY, but it has no branch-scoped service-role variable and therefore is not configured for server-side order creation.
- The latest READY Preview on the custom-cake feature branch is deployment `dpl_6s31gwupWarUy6yRfSXHc8JJPsRm`, commit `35557274b37f745a0a8a30210bc0f6a37d679364`. It has the branch-specific staging settings, but remains behind Vercel deployment protection.
- The Supabase Preview check on PR #20 was skipped because automatic per-PR Supabase database branching is disabled. The manually maintained staging project remains separately accessible.

The owner subsequently confirmed that Preview testing worked fine. The successful test outcome is therefore recorded as owner-confirmed hosted acceptance. Independent visual inspection from this session remains unavailable because the browser extension lacks permission to read the authenticated protected Preview tab. No deployment-protection bypass was created. The owner did not itemise every tested scenario in the confirmation, so the release record deliberately avoids attributing individual per-case results beyond the owner's overall confirmation.

## 7. Staging advisor findings

Read-only Supabase advisors returned no health findings. They did report security/performance items requiring separate review:

- Security: `public.is_admin()` and `public.is_staff()` are `SECURITY DEFINER` functions executable by `anon` and `authenticated`; `public.pricing_change_audit` has RLS enabled but no policies.
- Performance: four unindexed foreign keys, one auth RLS initialisation-plan warning, two unused-index notices, and six multiple-permissive-policy warnings.

No policy, function, index, or schema changes were made. Do not make unrelated security changes without reviewing their intended access model and testing effects on the storefront/admin.

## 8. Production guardrails and next gates

Production project `admin-wendy` (`rrgusprzsfdmlzsnjixz`) remains `ACTIVE_HEALTHY`. Its canonical product still has a CAD $70 product base and legacy additive size/layer deltas. Its product row contains CAD $130/CAD $280 minimum fields. Production's migration-list response is empty; prior inspection found no standard `supabase_migrations.schema_migrations` relation. Migration 14's application status is therefore **UNKNOWN**. Do not execute migration 14.

The Vercel Production deployment remains READY on main commit `ef1c2e0e22baa947850bd10f519a9039809ff6f3`. No production DB, application, or environment settings were changed during this check.

Before applying the already-approved Production migration:

1. Obtain a full logical Production database export or establish an available, recoverable restore point. The current Production organisation is on the Free plan; no automated daily backup was evidenced in this review. A row-level rollback script is available but is not a full database backup.
2. Retain the pre-migration snapshot of the canonical product, all five option groups, and the nine size/layer choices; compare it immediately before execution.
3. Apply only the exact `deploy/supabase/15-canonical-cake-pricing-fix.sql` file. Do not execute Migration 14 or a bulk migration push.
4. Immediately verify the zero product base, all nine complete size/layer prices, required/single-select behaviour, product availability and preservation of the other option groups.
5. Run read-only Production storefront/quote checks. Do not create artificial Production orders or submit card payments.
6. Monitor Vercel and Supabase logs, and record the final database state. The approved Migration 15 remains held until the full backup/restore gate is satisfied; Migration 14 remains excluded.

**Current disposition (13 December 2026):** owner-confirmed Preview testing passed; source-level payment/minimum regression coverage and the Staging Migration 15 rehearsal are recorded. Production application code is already deployed from `main`. Production DB remains unchanged. The owner approved Migration 15, but execution remains held until a full logical backup or recoverable restore point is verified. Migration 14 remains excluded.
