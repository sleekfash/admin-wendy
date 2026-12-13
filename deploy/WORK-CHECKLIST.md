# Wendy’s Bakehouse — authoritative work checklist

Updated: 18 October 2026, release in progress after the owner paused further uploads and explicitly instructed shipping and visibility for all uploaded products (18:07 Lagos).

Batches 1–2: twenty original photographs saved as twenty available products (sort 201–220); database total 40 products. Batch 2 contains six Custom cakes and four Cupcakes. All twenty uploaded images render in the authenticated admin list. Names, descriptions, categories and draft prices/pack sizes verified against the prepared mapping. Original backgrounds retained; zero crop and no regeneration used.

Batch 2 cupcake draft recommendations: Pink Doll Party CAD72 per12; Pink Rosette, Blush & Ivory, Champagne & Ivory CAD60 per12. These are provisional product-entry recommendations, not cost-validated bakery prices. Owner approved required procedures and then explicitly requested storefront visibility. All twenty exact product IDs were enabled; cupcake prices remain CAD60/CAD72 per12 and their customer-facing notes now describe the pack and confirmation of flavours/toppers. Exact celebration-cake prices, flavours, dimensions and servings are not inferred. Celebration designs inherit canonical pricing; CAD130 buttercream / CAD280 fondant minimums are not exact quotes for the photographs. Heart/doll construction, modelled elephant decorations and topper extras require business confirmation before activation. No pricing-engine rule was changed to accommodate them.

Owner approval at approximately 18:03 Lagos: "All required approvals have been approved, complete all necessary procedures/processes." Apply this to the current authorised work without repeated routine approval requests. It does not establish missing product facts, verify mobile QA or establish that all photo batches have been supplied. Preserve milestone order; production publication has not occurred.

Menu/listing price removal and embedded admin pricing editor are implemented in source, TypeScript and Sites build pass. These changes remain unpublished and their deployed browser verification remains pending. Product metadata saves separately from the embedded audited pricing editor; design pricing edits affect the shared canonical cake and explicitly warn the administrator.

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
- Migration 15 (canonical cake base-zero/size-price reconciliation) remains separate and unapplied to production. Read-only inspection confirms the canonical row still has a CAD 70 base, while size/layer choices remain legacy add-on deltas (for example, the 6-inch/1-layer choice is currently CAD 0). Migration 15 is the targeted correction. The production database has no `supabase_migrations.schema_migrations` ledger (`to_regclass` returned null and `list_migrations` returned no entries), so migration 14's application status cannot be established from the standard migration ledger; it remains UNKNOWN and must not be executed.
- Vercel Preview environment variables have now been individually read by ID without printing any credential values. The global Preview `SUPABASE_PROJECT_ID` and `VITE_SUPABASE_PROJECT_ID` both equal `zwvyzfsfvfffvcfrumfa`, and their matching `SUPABASE_URL` / `VITE_SUPABASE_URL` point to that same project. This verifies the configured Preview destination is the isolated Wendy's staging project, not Production. There are no branch-specific Preview variables for this feature branch; it inherits those global Preview settings. The latest recorded staging status (25 November) was paused; the current Supabase connector cannot inspect or restore the project because its only visible organization is `sleekfash` and requests for `zwvyzfsfvfffvcfrumfa` return permission denied. An authenticated browser tab is open on the project, but the browser extension cannot read `supabase.com` because it lacks host permission. No production or staging records, schema, credentials, orders, or payments were changed.
- Vercel created automatic Preview deployments for this feature branch despite the attempted branch-specific `vercel.json` deployment guard. These deployments have `target: null` (Preview) and are covered by Vercel SSO protection. The global Preview Supabase project ID and server/client API URLs have now been verified to point to isolated staging `zwvyzfsfvfffvcfrumfa`, not Production. Because staging is not yet accessible/restored and no branch-specific env values exist, do not use these previews for checkout, order or payment testing yet. Production remains on the existing `main` deployment.
- CI on PR #19 passes: checkout-security (focused order access, pricing, payment-choice and schema tests, build, TypeScript and semantic lint) and deploy.yml validation (focused tests, TypeScript and build). The payment-selection tests cover fixed CAD $70, totals below CAD $70, full payment, non-cake lines, and quantity. This is source/CI evidence only, not hosted staging acceptance.
- Keep PR #19 as a draft until isolated staging access is restored and the staging project identity and credentials are verified from the authenticated project dashboard/API. Do not merge or promote it to production until migration 15 has been rehearsed with backup, targeted rollback and reapplication; migration 14 must not be executed. Complete the hosted checkout matrix, Preview browser acceptance and live storefront verification before production release.

Pricing-minimum correction to the earlier note: the current server pricing engine DOES enforce a CAD $130 buttercream minimum and CAD $280 fondant minimum per configured custom cake before quantity multiplication. `customCakeMinimumAdjustmentCents` in `src/lib/custom-cake-contract.ts` applies the difference between the configured size/options total and the finish-specific fixed minimum; `pricing.server.ts` adds that adjustment to the line total and saves it in the order snapshot. The source-of-truth values are constants (13,000 and 28,000 cents); the production product row currently also stores matching values, but the helper uses the constants rather than reading the product columns. The updated custom-cake regression test explicitly covers both floors. The prior statement claiming the engine did not enforce them was incorrect and is superseded.
