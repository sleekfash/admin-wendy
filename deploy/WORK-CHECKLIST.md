# Wendy’s Bakehouse — authoritative work checklist

Updated: 13 December 2026. Historical milestone entries below retain their original dates; the latest release evidence and blockers are in [WB-A06 staging and checkout verification](WB-A06-STAGING-CHECKOUT-REPORT.md).

Batches 1–2: twenty original photographs saved as twenty available products (sort 201–220); database total 40 products. Batch 2 contains six Custom cakes and four Cupcakes. All twenty uploaded images render in the authenticated admin list. Names, descriptions, categories and draft prices/pack sizes verified against the prepared mapping. Original backgrounds retained; zero crop and no regeneration used.

Batch 2 cupcake draft recommendations: Pink Doll Party CAD72 per12; Pink Rosette, Blush & Ivory, Champagne & Ivory CAD60 per12. These are provisional product-entry recommendations, not cost-validated bakery prices. Owner approved required procedures and then explicitly requested storefront visibility. All twenty exact product IDs were enabled; cupcake prices remain CAD60/CAD72 per12 and their customer-facing notes now describe the pack and confirmation of flavours/toppers. Exact celebration-cake prices, flavours, dimensions and servings are not inferred. Celebration designs inherit canonical pricing; CAD130 buttercream / CAD280 fondant minimums are not exact quotes for the photographs. Heart/doll construction, modelled elephant decorations and topper extras require business confirmation before activation. No pricing-engine rule was changed to accommodate them.

Owner approval at approximately 18:03 Lagos: "All required approvals have been approved, complete all necessary procedures/processes." Apply this to the current authorised work without repeated routine approval requests. It does not establish missing product facts, verify mobile QA or establish that all photo batches have been supplied. Preserve milestone order; production publication has not occurred.

Menu/listing price removal and embedded admin pricing editor are implemented in source, TypeScript and Sites build pass. These changes remain unpublished and their deployed browser verification remains pending. Product metadata saves separately from the embedded audited pricing editor; design pricing edits affect the shared canonical cake and explicitly warn the administrator.



## Current authoritative staging and checkout status — 13 December 2026

See [WB-A06 staging and checkout verification](WB-A06-STAGING-CHECKOUT-REPORT.md). Staging project `zwvyzfsfvfffvcfrumfa` is now `ACTIVE_HEALTHY` and accessible through the `Sleek-vercel` Supabase connection. Its migration ledger records migration-15 apply, targeted rollback and reapplication; current live product and option rows match the zero-base/nine-complete-price contract. Existing unpaid staging snapshots show CAD $130 buttercream and CAD $280 fondant configured totals with CAD $70 due now. Those are pre-existing records, not orders created by this verification pass.

The default/global Vercel Preview database identity points to the isolated staging project; global Preview has no `SUPABASE_SERVICE_ROLE_KEY`, while the custom-cake feature Preview has its own branch-scoped staging secret. The owner confirmed on 13 December 2026 that Preview testing worked fine. Record this as owner-confirmed hosted acceptance; the exact individual scenarios were not itemised in the confirmation, and this session could not independently inspect the protected Preview tab. The Supabase Preview check remains skipped because automatic per-PR branching is disabled. PR #20 now records this acceptance and the separate Production backup gate.

Staging advisors also flag publicly executable `SECURITY DEFINER` role helpers, the RLS-enabled/no-policy pricing audit table, and performance findings; see WB-A06. No staging advisor remediation or production DB change was made. The owner has approved Production Migration 15, but execution remains gated on a full logical backup or verified recoverable restore point. Migration 14's application status remains UNKNOWN and it must not be executed.

## Resume procedure

1. Read this file before acting, proposing a next milestone, merging or publishing. Reconcile it with the latest user instructions and actual repository/deployment state.
2. Preserve the agreed order. Do not silently reorder, omit or replace tasks. If prior context is missing, recover it before making a claim; keep uncertainty explicit.
3. Record each task’s scope, approval and evidence. A passed custom-cake test does not verify other product categories; source/build checks do not establish browser behavior.
4. Update this checklist after meaningful changes and before pausing for authentication, approval or handoff. Record the next pending action and any blocker.
5. Before proposing publication, inspect every pending prerequisite. Do not infer release readiness from the most recent successful test. User authorization persists within its actual scope; ask only for necessary live-record changes or materially changed scope.
6. Never claim ChatGPT system memory was updated without a successful supported memory-write operation. This file and the AGENTS.md pointer are durable project instructions, not global system memory.

## Agreed milestone order

The original accepted sequence on 17 October was **admin alignment → product images in batches → production publication**. The 18 October migration/test/publish reconstruction incorrectly moved the image pilot after publication. It does not supersede the original sequence.

| Order | Task | Status | Evidence / remaining work |
| --- | --- | --- | --- |
| 1a | Preserve homepage and brand requests | Implemented; browser review incomplete | Homepage prices removed; Browse cakes / Customize your cake; Featured cakes; automatic booking month retained; footer logo treatment; distinct custom-cake art; catalogue retry/contact fallback; Chat labels; Home/Menu/Pricing/Our story. Builds passed. See release and brand notes. |
| 1b | Align cake designs and authoritative pricing | Implemented and partly verified | All designs use the canonical configurator; new custom-cake design form hides independent pricing. Pricing-engine and catalogue fixtures pass. $70 is the canonical base; $130 buttercream / $280 fondant are minimum totals, not interchangeable base prices. Browser verification across actual configurations remains open. |
| 1c | Apply additive pricing migration | Complete; owner approved | Migration 08 applied to project rrgusprzsfdmlzsnjixz. RPC execute denied to anon/authenticated, allowed to service_role; audit RLS enabled. No seed/reset/optional migration 09 executed. |
| 1d | Authenticated disposable crop/upload/save test and cleanup | Complete; owner approved | Created unavailable design through preview admin. 600×600 fixture trimmed 20% top/bottom; reopened persisted 600×360 JPEG. Null independent price; shared pricing message. Anonymous read excluded it. Deleted test product and image through app; verified zero remaining records/objects. |
| 1e | Pastries, Drinks and Cake loaves alignment | DEFERRED by owner at 17:00 | Owner said to ignore these for now; no storefront implementation is needed yet. Retain all records and current exclusion. Read-only audit before deferral found their nine direct product pages unavailable, admin records retained, and isolated pricing-engine tests rejecting all nine even with available/visible fixture flags. No live records changed. |
| 1f | Header/mobile navigation and interactions | Desktop checked; source fix unpublished; mobile BLOCKED | Desktop navigation destinations, hero actions, logo/footer blending and empty-basket cleanup verified. Menu link lacked aria-current on the settled /menu page. Corrected both navigation maps to match exact paths independently of category search using includeSearch:false; TypeScript and Sites build passed. Deployed verification of this correction is still pending. Mobile browser QA remains unverified: managed preview cannot start (bwrap cannot mount /newroot/proc: Operation not permitted); status confirms preview stopped. Do not bypass managed infrastructure or count desktop as mobile verification. |
| 1g | Admin settings, uploaded-image precedence and gallery | Partly verified | Implementation exists; saved disposable image reopened correctly. Complete public/admin consistency review; contact-setting writes and other live edits need appropriate approval. |
| 2 | Product-image pilot, then batches | First twenty complete; further uploads PAUSED by owner | Owner reviewed Red Racing sample and instructed Continue. Batches 1 and 2 saved as twenty unavailable drafts; six celebration cakes and four cupcake sets added in batch 2. Database verifies exact copy, price values, pack sizes, categories and image references; all twenty new images load in admin. Shared cake pricing retained; cupcake values are provisional. Ask for next ten. |
| 3 | Production release to Vercel and selected private Site | AUTHORISED; in progress | Owner explicitly instructed shipping on 18 October at18:07 Lagos, superseding the publishing hold. Reconcile five later application edits into PR2, run checks, merge exact tested head and verify Vercel deployment. Update the explicitly selected owner-private review Site with its review-only wrapper/access retained; do not broaden audience or repurpose another Site. |

## Preservation and verification evidence

- Private review project: appgprj_6ad22cdd08548191861c8d85c5c3fe61. Owner-only audience. Private wrapper intentionally blocks admin/auth/checkout/write requests.
- Production source repository: sleekfash/admin-wendy. Draft PR: https://github.com/sleekfash/admin-wendy/pull/2. Do not modify the separate fashion repository.
- Verified admin preview: https://admin-wendy-git-reconcile-admin-storefr-025b4c-sleekgith-vercel.vercel.app.
- Canonical cake: 44ded383-6c8e-4cbd-a8a4-e42da64c0c8b. Custom cakes collection: 382b2742-6d74-4a4c-9a1f-dabaf5755a2d. Preserve IDs, shared options, prices and referenced photographs.
- After migration and disposable test cleanup: 20 products; full products hash 9771a5763f0c3392b8727688bd7dda57; choices hash 9c29a9cd579acab1df5dd0e7f5b2ecaa; categories hash ca576a7f25a40a5a0852fd7272306cfd. All match the pre-migration baseline. Audit rows: 0.
- Completed automated checks: TypeScript, Sites/Vercel builds, 13 actual-engine pricing regressions, catalogue inheritance fixtures, isolated PostgreSQL RPC validation, browser crop fixture and authenticated crop/upload/save/cleanup.
- Read-only category audit on 18 October: Cake loaf CAD28, Cocktail drinks CAD25, Meat/Chicken pie packs CAD28 per12, Scotch eggs CAD26 per6, Sausage rolls CAD25 per12, Samosa/Spring rolls CAD25 per20, Small chops CAD28 (no structured pack size). All nine lack uploaded image_url; preserve existing image_key and records. Owner subsequently deferred these categories; do not treat image/pack-field gaps as current storefront work.
- Desktop pricing and basket browser checks: 6-inch two-layer buttercream CAD130 / CAD91 due / CAD39 balance; 6-inch three-layer plus one-tier fondant CAD280 / CAD196 due / CAD84 balance. Basket retained selections and server totals. Test basket cleared; no order, payment, reset email or database write was submitted.
- Desktop homepage screenshot confirmed static three-cake hero, differentiated Browse/Customize actions and readable header; footer screenshot confirmed white transparent logo on cocoa. Menu lists eleven cake entries with CAD130 starting prices. No mobile claim is made.
- Historical orders are not a preservation priority, but this is not authorization for unrelated deletion. The user cancelled the catalogue wipe; retain necessary production/pricing/image dependencies.

## Uncertainties and limits

- This is a reconciliation of recovered conversation and repository evidence; do not describe all admin/category checks as completed.
- Both new batch mappings are recorded in deploy/catalogue-batches/batch-01-product-details.json/.md and batch-02-product-details.json/.md. The ten older designs remain distinct records and were not overwritten. Full perceptual duplicate review of future batches remains necessary.
- Password-recovery UI exists; email delivery and redirect configuration remain unverified. No reset email or financial transaction was sent during these tests.
- Security advisors flagged the pre-existing rls_auto_enable function grants and disabled leaked-password protection. Performance advisors flagged audit-table foreign-key indexes and existing policy/index findings. No unrelated security configuration was changed.
- Older release notes describe the state at their creation and include stale verification/publishing order. This checklist governs current work; preserve historical notes with a pointer rather than treating them as current readiness evidence.

## Next pending action

Reusable Vercel deployment automation is being prepared as a template for future projects. The reusable workflow will be preview-first, require protected production approval, and exclude migrations and live database/payment/order writes. Live release, staging activation and production publication remain separately gated.

On 11 December 2026, PR #14 was prepared to activate deployment automation for `fix/recreate-design-internal-configurator-2026-12`. Frozen dependencies, all four focused test files, TypeScript, the production build, and checkout semantic lint passed. A reusable preview deployment attempt failed because GitHub Actions has no `VERCEL_TOKEN` value. The caller was therefore replaced with validation-only CI so the already-connected Vercel GitHub integration remains responsible for preview and production deployments. No production deployment or live data write occurred.

Read-only production diagnosis on 11 December 2026 found the deployed storefront and database out of sync. The public production alias returned the canonical cake with `price_cents: 7000`, `deposit_percent: 70`, and incorrect direct size values; migration 14 and the seed contract require `price_cents: 0`, 70 percent deposit, and the nine size/layer choices. This reproduces the exact fail-closed message and is not a cache response: production headers use `cache-control: public, max-age=0, must-revalidate`, repeated read-only menu requests returned the same mismatch, and the focused custom-cake test passes. Migration 14 remains unapplied/pending explicit authorization and isolated hosted verification. No live record or migration was changed during diagnosis.

On 11 December 2026, a narrow idempotent migration fix was prepared as [15-canonical-cake-pricing-fix.sql](supabase/15-canonical-cake-pricing-fix.sql). It changes only the canonical custom-cake product and its nine size/layer choices, sets the base to zero cents and the 70 percent deposit, and preserves order snapshots. It has not been applied because this session has no Supabase write credential or direct database connection.

On 11 December 2026, PR #16 hardened migration 15 to remove stale size/layer choices and verify the canonical product and exact nine price values inside the transaction. GitHub validation, the focused pricing tests, and Vercel preview passed. The merge deployed the source to production, but the live Supabase database still returns `price_cents: 7000` for the canonical cake. Migration 15 remains pending application in the production SQL editor or through a temporary authorized database credential.

On 11 December 2026, the cake catalogue implementation reconciled the source seed and reusable migration for the nine size/layer prices, 6/12/20 cupcake packs, 70% custom-cake deposits, fixed Etobicoke/GTA delivery zones, archived pastry visibility, dynamic booking month copy, complete policies, and server-validated policy acknowledgement. No live Supabase records or migrations were changed. The exact migration must still receive isolated staging approval and execution before any hosted verification or release.

Audit correction: migration 14 and `02-data.sql` were corrected so the canonical custom-cake product retains `price_cents = 0` and `deposit_percent = 70`; the nine size/layer choices remain authoritative. The product admin server now rejects any attempt to change the canonical cake away from the 70% rule, and the product editor labels this deposit explicitly.

Finish authorised shipping: publish the reconciled Vercel build and update the selected private Sites review while preserving its audience. Verify all twenty newly enabled uploads in the deployed storefront, no listing-card prices, correct product-page pricing and admin metadata/embedded pricing editor. Further image batches are paused. Mobile/browser infrastructure limits must be reported accurately. Do not submit orders or payments as part of release smoke checks.

## Custom cake ordering review branch

On 8 November 2026, the owner confirmed `sleekfash/admin-wendy` and authorized storefront and admin changes on `codex/custom-cake-ordering` for a draft pull request. The owner retains the merge decision. Scope is the custom celebration cake configurator, shared pricing and the admin order view.

The review change selects the lowest-priced size that meets the plain cake minimum, reveals extras on demand and derives stacking fees on the server. Existing baskets with a matching fee selection are charged once. Admin order details display the saved item design note and option snapshot. No per-size serving figures were added because the catalog fixture records only “Varies by size.”

Verification used the local catalog fixture. Plain, topper and two-tier cake totals and deposits agreed from product page to checkout in 390 px and 1280 px Chromium. Pricing fixtures also covered fondant, three tiers, legacy baskets and unavailable fees. An ordinary cupcake also reached checkout. An isolated admin fixture verified the editable stacking fee and historical and new order details at both widths. Browser checkout checks stopped before order submission. Production admin writes and publication are outside these results. The next step is the owner's review of the draft pull request.

## Order-first bank-transfer receipt uploads

On 8 November 2026, the owner asked to fix the upload on the order-first checkout branch (draft PR #5). The browser uploads JPG, PNG, WebP or HEIC images up to 15 MB directly to the private payment-slips bucket using an order-scoped signed URL. The server checks the stored receipt before attaching it to the order and moving payment to pending verification.

Before release, verify the bucket configuration from `deploy/supabase/10-transfer-receipt-storage.sql` in the intended environment. The staging preview needs its branch-scoped Supabase service-role credential and a fresh deployment before the order, upload, retry and admin-verification flow can be tested. Use synthetic receipts in staging, including an image above Vercel's request limit and a rejected non-image. Verify private receipt access and the admin review queue before promoting the change.

## Floral cake homepage hero

On 8 November 2026, the owner requested replacing the live homepage collage with their floral cake photograph and approved a bold full-width treatment and more direct hero copy. Scope is the homepage hero. Verify the preview and the live page at desktop and mobile widths.

## Release stabilization and isolated staging — 24 November 2026

- Draft PR #9 covers approved pricing and explicit cake selection. Production merge/publication remains gated on verified isolated staging and explicit clearance for production database work.
- Migrations 10 and 11 were rehearsed in PostgreSQL 17.5 against disposable fixtures based on the repository schema and the `main` catalogue seed, with payment/contact settings excluded. Backup restoration, pricing, order preservation and targeted rollback passed. The original migration 11 failed after the documented rollback disabled a newly created 24-pack. The fix re-enables only the matching disabled row and retains its conflicting-price failure. Apply, rollback and reapply passed locally.
- Staging project `zwvyzfsfvfffvcfrumfa` is inactive. Supabase refused restoration because of the free-project quota. Its pause API reported that `bakery` is hibernating while project metadata still lists it as active.
- Automatic Vercel deployment is disabled for `fix/release-stabilization-2026-11` only. Once Supabase is active, configure and verify the branch-scoped staging credentials before removing this temporary setting and redeploying the protected preview.
- Hosted credential preflight, apply/rollback/reapply on isolated staging, and hosted browser verification are pending. Keep production writes and payment-integrity tests behind the existing approvals.


## WB-A03 evidence reconciliation — 25 November 2026

See [WB-A03 reconciliation](WB-A03-EVIDENCE-RECONCILIATION.md) and [migration manifest](supabase/WB-A03-MIGRATION-MANIFEST.json). Evidence is pinned to candidate 7e039d69aafa5aff911f9c7c89d5da430ad499da and main 20b9cb476051d4f4a8d6c089b2cd4835d3db5fad. CI run 45480415061 passed. Latest observed branch preview remains f27be45. Staging is inactive and production metadata access is still denied through both advertised connections. Numeric-prefix-only migration execution is blocked by the two distinct 10 scripts. The manifest inventories full IDs, checksums and dependencies, with actual target application status UNKNOWN. Current source includes server role checks and Stripe webhook controls; the report records their limits and remaining financial risks. Next is WB-A04 staging access/capacity resolution, followed by WB-A05 release remediation and hosted acceptance. This documentation commit establishes no additional runtime verification or production clearance.


## WB-A04 authenticated quota evidence — 25 November 2026

The cloud browser now opens production admin-wendy under organization sleekfash (doswyjpnxxzngbntjcpu), showing Healthy and GitHub sleekfash/admin-wendy. The connected Supabase APIs still deny production metadata access, so dashboard access and connector access have different verified states.

The authorized staging Resume action was rejected. Expanding the dashboard quota dialog identifies the two active Free projects counted against the signed-in Sleek account as admin-wendy (rrgusprzsfdmlzsnjixz, organization sleekfash) and gedhe-couture-production (zjllxxlfsernfyvoolhs, organization sleeky/pwojknyebxtrtklixifm). Earlier assumptions that the ditechICT projects were the specific cause of this Sleek restore failure are superseded by this direct dashboard evidence. Pausing those ditechICT projects alone is not established to clear the Sleek account limit.

Staging zwvyzfsfvfffvcfrumfa remains paused. Resolving the quota now requires an owner decision concerning the two identified production projects or a paid staging organization. No deletion, pause of either production project, subscription upgrade or production database write was performed. Next action is obtain the owner's chosen quota remedy, then resume staging and verify isolated credentials before preview deployment.


## Approved project pause — 25 November 2026

The owner explicitly authorized pausing wendys-bakehouse (njflpholnlxtkcbafhod) in ditechICT. The pause API returned success and polling verified INACTIVE. A subsequent restore attempt for isolated staging zwvyzfsfvfffvcfrumfa was rejected because Sleek still exceeds the two-active-free-project limit. This confirms that the completed ditechICT pause did not clear the Sleek restore blocker. The previously observed Sleek quota dialog identifies production admin-wendy and gedhe-couture-production as its two active projects. Next is an owner decision on that quota or an approved paid staging plan.


## Custom-cake payment choice clarification — 11 December 2026

Owner clarification supersedes the former 70% custom-cake deposit wording:

- The canonical custom-cake product keeps `price_cents = 0`. The selected size/layer choice is the complete base amount; selected tiers, fondant finishes and other priced options are added server-side.
- Checkout offers two payment choices when a custom cake is present: pay the complete order total, or pay a CAD $70 minimum deposit toward the custom cake. The fixed minimum is capped at the configured cake line total; it is not calculated as 70%.
- Under the deposit choice, non-cake items and delivery remain due in full. Any remaining cake balance is due before pickup or delivery. Full payment charges all priced lines and delivery in full.
- The selected amount is recalculated server-side for quote preview, order creation, bank transfer and Stripe. Order-item snapshots record whether a line was paid in full or has a fixed deposit. The browser never supplies monetary amounts.
- Current isolated branch: `fix/custom-cake-cad70-minimum-deposit-2026-12-main-sync`, reviewed in draft PR #19. Earlier draft PR #18 was closed unmerged. This change contains no SQL migration or database execution. Migration 14 is already present in the existing `main` source history from earlier merged work, but its production application status remains unverified. Do not execute migration 14.
- Migration 15 (canonical cake base-zero/size-price reconciliation) remains separate and unapplied to production. The production database was read-only inspected and still has the legacy CAD 70 base plus additive option deltas. Production release therefore remains blocked until the intended database state is safely reconciled and verified.
- The isolated staging project is not accessible through the connected Supabase account. Production was inspected read-only; no production or staging rows, schema, credentials, orders, or payments were changed.
- Vercel created automatic Preview deployments for this feature branch despite the attempted branch-specific `vercel.json` deployment guard. These deployments have `target: null` (Preview), are covered by Vercel SSO protection, and have not been used for browser tests or order/payment testing. No Preview environment variables are specifically scoped to this branch. Global Preview Supabase variables exist but their destination could not be verified safely from the available environment metadata; treat all branch previews as untrusted and do not test them until the project identity and server-side staging guard are explicitly verified. Production remains on the existing `main` deployment.
- CI on PR #19 passes: checkout-security (focused order access, pricing, payment-choice and schema tests, build, TypeScript and semantic lint) and deploy.yml validation (focused tests, TypeScript and build). The payment-selection tests cover fixed CAD $70, totals below CAD $70, full payment, non-cake lines, and quantity. This is source/CI evidence only, not hosted staging acceptance.
- Keep PR #19 as a draft until isolated staging access and environment variables are restored and verified. Do not merge or promote it to production until the SQL release plan, backup/rollback proof, hosted checkout matrix, Preview isolation, and live storefront verification are complete.

Pricing-minimum correction (13 December 2026): the server pricing engine enforces CAD $130 buttercream and CAD $280 fondant minimum finished-cake totals per configured cake through fixed source constants and persists the adjustment in the order-item snapshot. `tests/custom-cake-minimum-price.test.ts` covers both floors. Staging product columns are NULL, but those columns are not the source of these application-level constants. See the WB-A06 report for live staging evidence and remaining hosted acceptance gaps.

## WB-A06 payment release and staging access evidence — 13 December 2026

This section supersedes the earlier WB-A04 and 11 December payment notes where they conflict.

- PR #19 (custom-cake CAD 70 minimum deposit and full-payment checkout) was merged into `main` on 12 December 2026 as `ef1c2e0e22baa947850bd10f519a9039809ff6f3`. The corresponding Vercel Production deployment `dpl_GeX1Q6Pmj2fSQuu7NZDZ5gny5Znn` is READY. This confirms source publication only; it does not confirm database migration or live checkout acceptance.
- No SQL migration was executed during this work. Migration 14 remains prohibited by the owner's instruction. It is present in the earlier `main` source history, but its production application status cannot be established: `list_migrations` returns no entries and `to_regclass('supabase_migrations.schema_migrations')` returns NULL in Production. Do not execute migration 14.
- Production was inspected read-only. The canonical cake still has `price_cents = 7000`, `deposit_percent = 70`, buttercream minimum column 13000 cents and fondant minimum column 28000 cents. The 6-inch/1-layer size choice is still a zero-cent legacy delta, not the full CAD 70 price. Migration 15 is still required to set the canonical base to zero and correct the nine complete size/layer prices. Do not apply it to Production until it has been rehearsed on isolated staging and separately approved.
- The deployed pricing code intentionally fails closed while the canonical product base remains nonzero. The CAD 70 checkout payment choice is present in Production source, but custom-cake checkout acceptance is still blocked by the unresolved database mismatch.
- Minimum finished-cake pricing is already enforced in the current server code: CAD 130 for buttercream and CAD 280 for fondant, per configured cake before multiplying quantity. `customCakeMinimumAdjustmentCents` in `src/lib/custom-cake-contract.ts` applies the difference and `pricing.server.ts` records that adjustment in the order snapshot. These are source constants (13000 and 28000 cents); the product row currently also stores matching values, but the helper uses the constants rather than reading those columns. The earlier note claiming that the current engine did not enforce these minimums is incorrect and superseded. `tests/custom-cake-minimum-price.test.ts` covers both floors and quantity handling.
- Vercel Preview environment variables were individually inspected by ID without displaying credentials. The global Preview `SUPABASE_PROJECT_ID` and `VITE_SUPABASE_PROJECT_ID` both resolve to `zwvyzfsfvfffvcfrumfa`; the corresponding server/client Supabase URLs also point to that same project. This verifies that the global Preview destination is the isolated Wendy's staging project, not Production. There are no Preview environment variables specifically scoped to the new feature branch; it inherits the global Preview values. Automatic Preview deployments still occur despite the branch-specific `vercel.json` setting and remain SSO-protected.
- The last recorded staging status (25 November) was paused. The current Supabase connector only exposes organization `sleekfash`; the staging project returns permission denied to `get_project`. The authenticated browser has a tab open for the staging project, but the browser extension cannot read `supabase.com` because it lacks host permission. The staging project's current status therefore remains unverified in this session. The historical Free-plan restore attempt was rejected because the two active Free projects counted against the Sleek account were Production `admin-wendy` and `gedhe-couture-production`. Neither Production project may be paused or deleted to clear this quota without a separate explicit owner decision.
- No Production or staging database rows, schema, credentials, orders, or payments were changed in this milestone. No browser checkout, test order, payment, or fulfilment action was performed.
- Remaining gate: restore access to the staging organization/project and resolve the Free-plan quota without affecting Production; verify the project status and credentials; rehearse migration 15 with backup, targeted rollback and reapplication; then complete the deposit/full-payment checkout matrix and desktop/mobile browser checks. Only after that may migration 15 be considered for a separately approved Production execution. Migration 14 remains excluded.



## 2026-12-14 — Universal deposit and cake-builder release
- Implement universal 70% merchandise deposit, no minimum; delivery charged in full.
- Record all confirmed instalments in `order_payments`; distinguish `partially_paid` from `paid`.
- Build Your Cake uses the canonical custom-cake product.
- Recreate permits only size/layers, colour specification and decoration character.
- 6-inch single-layer choice is retired without deletion; stale cart requests rejected.
- Staging migrations 16, 17 and 18 are required for universal deposits, payment ledger, partial-payment transitions and RPC fixes.
- Migration 14 remains excluded.
- Delivery distance bands are preloaded but distance mode must not be activated until the bakery origin postal code is verified.


## Preview catalogue loading investigation — 15 December 2026

- Owner reported the catalogue fallback message on the feature Preview, not Production. Production menu endpoint previously returned the catalogue data; this does not prove Preview hydration or browser-side query success.
- Source inspection confirms `/menu` calls `catalogQueryOptions`, whose `getCatalog` server function reads `categories`, `products`, `product_option_groups`, and `product_option_choices` using the public Supabase URL and publishable key. The route loader intentionally catches errors, while React Query retries once; therefore an HTTP 200 page response with skeleton markup is not proof of a successful catalogue request.
- The 13 December WB-A06 evidence records global Vercel Preview URL/project identity as the isolated staging project `zwvyzfsfvfffvcfrumfa`. Current tool access cannot independently read Vercel environment values or Supabase diagnostics. Do not change environment variables or database policies based on inference.
- Commit `d01a564d094877cd03ab02b2dcb80f3c7dd35d3a` adds safe server-side diagnostics for missing/invalid public Supabase configuration and table-specific Supabase query errors (message/code/details/hint only; no credentials or request headers). This is diagnostic hardening, not a confirmed root-cause fix.
- Next: allow CI and Vercel Preview to build the diagnostic commit; reproduce the Preview catalogue request; inspect the new server log entry to distinguish missing configuration, network/timeout, RLS/table access, and query/schema errors. Then make only the evidence-supported correction and verify categories/products/options on desktop and mobile. No Production, database, payment, order or migration changes were made. Migration 14 remains excluded.

- Diagnostic Preview build `dpl_8Jo3gpwHCMcEgNr3jpTcMozHvWZB` reached READY for commit `d01a564d094877cd03ab02b2dcb80f3c7dd35d3a`; its `/menu` route returned HTTP 200. A server-side runtime-log query immediately after the request returned no error/warning records. Because this fetch does not execute browser JavaScript, it did not reproduce the hydrated React Query request and does not clear the catalogue failure.


## Confirmed Preview catalogue failure and corrective migration — 15 December 2026

- Owner screenshot confirmed the diagnostic Preview still showed the catalogue fallback and zero items.
- Vercel runtime logs for deployment `dpl_8Jo3gpwHCMcEgNr3jpTcMozHvWZB` captured repeated `GET /_serverFn/2a45d9b79d4ba9547992f1eac18039c2bae0ddf7df7670a8638b3bf5e0a6962f` failures: `[catalog:query] categories: permission denied for function is_admin; code=42501`.
- Root cause: migration 19 revokes EXECUTE on `public.is_admin()` from `anon`, but the older combined public SELECT policies on `categories` and `products` still call `public.is_admin()`. Anonymous catalogue reads therefore fail before product rendering.
- Added `deploy/supabase/20-public-catalogue-role-policy-fix.sql` in commit `b798762bc13af57a10271520cddf834cda6dbdbc`. It separates anonymous SELECT policies (visible categories / available products only) from authenticated SELECT policies (same public rows plus admin access via `private.is_admin()`). It grants SELECT only on the two public catalogue tables. No data changes or order/customer/payment access changes.
- Migration 14 remains explicitly excluded and is not required for this correction. Migration 20 is a new, narrowly scoped migration; it must be applied only after confirming migration 19 is present on the target Preview Supabase project.
- Deployment of application code alone cannot resolve the database policy mismatch. Before claiming the Preview is fixed, apply migration 20 to the isolated Preview Supabase project, verify anonymous reads of visible categories and available products plus authenticated admin visibility, then reload the Preview and confirm all expected catalogue cards and option data render.
- Do not apply migration 20 to Production without separate owner approval. Do not change production environment variables, live records, Stripe settings, or payment/order data.


## Preview database correction applied and SSR verified — 15 December 2026

- Reconnected Supabase access through the Sleek-vercel connection and confirmed the isolated staging project `zwvyzfsfvfffvcfrumfa` is ACTIVE_HEALTHY (`wendys-bakehouse-staging`, eu-west-2).
- Confirmed migration 19 is already applied. Inspected the live policies and verified the old combined policies on `categories` and `products` call the public `is_admin()` wrapper while anon EXECUTE is revoked.
- Applied migration 20, `20_public_catalogue_role_policy_fix`, to the isolated staging project only. Supabase recorded version `20261215180808`. Migration 14 was not applied.
- Post-migration policy inspection confirms anon policies are limited to `visible = true` categories and `available = true` products, with no role-helper invocation. Authenticated policies use `private.is_admin()` for admin visibility. Existing admin-manage and staff-read policies remain present.
- Re-fetched the latest Preview deployment's `/menu` route after the migration. HTTP 200 response now contains server-rendered catalogue data: 2 categories, 12 products and their option data. The previous 0-item catalogue fallback is absent from the returned HTML.
- Queried Vercel runtime logs for the same deployment after the migration; no error, fatal, or warning records were returned in the checked 10-minute window.
- Remaining acceptance: owner should hard-refresh the mobile/browser Preview page and confirm the hydrated page displays the same catalogue, category filters and images. The server-side response now proves the catalogue request is succeeding; client-side interaction and visual rendering still require browser confirmation.
- Scope: no Production database or deployment changes, no customer/order/payment records changed, no Stripe changes, no merge. Migration 14 remains excluded.


## Catalogue image independence and cake design brief — 15 December 2026

- Verified the ten original JPG cake photographs are committed under `public/product-photos/` in this feature branch. Direct Vercel Preview GETs for representative bundled images (Racing Adventure, Wild One Safari, Black & Gold Graduation) returned HTTP 200 with JPEG payloads. These requests are served by Vercel static assets and do not use Supabase Storage.
- Confirmed staging Supabase `product-images` bucket is private and contains no product image objects. The canonical custom-cake image reference `storage:custom-cakes/cake-example-04.jpg` therefore pointed to a missing object and its Storage image endpoint returned HTTP 500. This is a missing-object reference, not evidence that the Supabase connection is broken; the ten bundled photos are independently reachable.
- Updated `src/lib/product-photo.ts`: ten seeded design references resolve to bundled `/product-photos/<slug>.jpg` paths; the missing canonical hero object now falls back to the bundled Racing Adventure photo. Product catalogue photographs no longer require the product-images bucket for these seeded designs.
- Added private `customer-design-references` Storage bucket (5 MB limit; JPEG/PNG/WebP/HEIC only; public=false) to isolated staging using migration version `20261215191214`; migration file is `deploy/supabase/21-private-customer-design-references.sql`. This bucket is distinct from public catalogue assets and is not publicly readable.
- Added signed-upload preparation for exactly one UUID-named customer inspiration image per cake item, with a 5 MB client and bucket limit. Added file-type checks, private object existence/size/magic-byte validation before order creation, and staff-only short-lived signed URL access in Admin Orders.
- Extended cake design specification metadata with optional occasion/theme, free-text design description (500 chars), and private inspiration object path. These values flow through cart storage, server-side order validation, order-item design_specification JSON, WhatsApp order summary, and Admin Orders.
- Cake builder colour specification and decoration-character fields now appear for both Build and Recreate custom-cake modes; size/layers remain step 1. Existing 6-inch/1-layer exclusion and server-side pricing rules remain unchanged.
- Latest feature branch head at checklist update: `c0b91ad86ab92d9df9335e847421b672ebedef3d`. Preview deployment for that commit is building; GitHub deployment validation is in progress. Earlier checkout-security checks failed because Checkout's local SubmittedOrder type had not yet been extended; the type was corrected in commit `c0b91ad`, and must be revalidated before acceptance.
- Scope: isolated staging only; no Production DB, Production deployment, orders, customer records, Stripe configuration or migration 14 changed.

- Follow-up verification completed on Preview `admin-wendy-qpdogzmt5-sleekgith-vercel.vercel.app` (deployment `dpl_Dk2HNkkVi4VHYtK1gA4KxarXLfwC`, READY, branch head `d7f7941e249de2518c9ea27531b1bf518d098c13`). All ten `/product-photos/<slug>.jpg` requests returned HTTP 200 with `image/jpeg` content type. The `/build-your-cake` server-rendered page contains the bundled hero image, one-image upload control, design description and occasion/theme fields.
- Checkout security workflow for code commit `c0b91ad86ab92d9df9335e847421b672ebedef3d` passed: focused tests, production build, type check and semantic lint. Deployment validation for the same code commit passed focused tests, build and type check. Latest branch head `d7f7941` only adds the evidence record/checklist.
- Browser-level upload test (select a real customer image, upload, add to basket, place a non-production test order, and open it from Admin Orders) remains a manual Preview acceptance step. No test order or customer data was created by this investigation.
