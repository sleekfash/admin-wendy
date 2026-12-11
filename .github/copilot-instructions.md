# Copilot instructions for Wendy's Bakehouse

## Project context

- Read `deploy/WORK-CHECKLIST.md` before resuming work, proposing milestones, merging, publishing, or changing live records. It is the release authority and records the owner-approved scope, verification evidence, blockers, and next action.
- This is Wendy's Bakehouse, a TanStack Start storefront and authenticated admin console. The package name remains `tanstack_start_ts`; do not rename or rebrand it mechanically.
- This repository is connected to Lovable. Do not rewrite or force-push published history. Lovable commits pushed to `main` back into the Lovable project.
- The Lovable project is a separate publishing/editing surface. Never infer browser, live database, or production release readiness from local builds or isolated tests.

## Stack and commands

- Runtime/package manager: Bun. Use `bun.lock` and `bun` commands; `README.md` and `vercel.json` contain stale npm guidance.
- Development server: `bun run dev`
- Production build: `bun run build`
- Development-mode build: `bun run build:dev`
- Preview a build: `bun run preview`
- ESLint: `bun run lint`
- Prettier: `bun run format`
- TypeScript: `bunx tsc --noEmit`
- There is no `test` package script and no test directory framework wrapper. Tests are Node/Bun test files under `tests/`.
- Run one test file with Bun, for example:
  - `bun test tests/custom-cake-pricing.test.ts`
  - `bun test tests/minimal-checkout.test.ts`
- Node 22 is used in CI for Node test and staging utilities:
  - `node --experimental-strip-types --test tests/order-access.test.ts`
  - `node --experimental-strip-types --test tests/staging-preflight.test.ts`
  - `node --experimental-strip-types scripts/verify-staging-preflight.ts`
- CI also runs targeted semantic ESLint with Prettier disabled for checkout-related files. See `.github/workflows/checkout-security.yml` before changing the full lint/build validation setup.
- Dependency changes require `bun install --frozen-lockfile`-compatible lock updates. `bunfig.toml` enforces a 24-hour package age guard; any exception needs explicit confirmation before editing it.

## Validation matrix

- Install exactly as CI does: `bun install --frozen-lockfile`.
- Run the focused test file(s) relevant to the change:
  - `bun test tests/custom-cake-pricing.test.ts`
  - `bun test tests/minimal-checkout.test.ts`
  - `node --experimental-strip-types --test tests/order-access.test.ts`
  - `node --experimental-strip-types --test tests/staging-preflight.test.ts`
- Use `bunx tsc --noEmit` and `bun run build` before finishing ordinary source changes.
- Pricing or checkout changes require all four focused test files plus the checkout semantic ESLint command in `.github/workflows/checkout-security.yml`.
- Repository-wide Prettier is not a clean baseline: use targeted formatting and the semantic ESLint list rather than expecting `bun run format` or `bun run lint` to pass uniformly.
- `.github/workflows/staging-preflight.yml` verifies the exact staging Supabase project and performs no checkout writes. Do not turn it into an integration or data-write workflow.
- Browser/payment smoke checks may only use isolated staging and synthetic data. Do not submit real orders, payments, emails, migrations, or live-record writes during verification.

## Architecture

- TanStack Start with file-based routing in `src/routes/`. `src/routes/__root.tsx` is the only root layout.
- Route files use TanStack route conventions and generate `src/routes/routeTree.gen.ts`. Never edit the generated route tree by hand. Dynamic segments use `$` names such as `$id` and splats use `$.tsx`; see `src/routes/README.md`.
- Public storefront routes live alongside authenticated admin routes. `_authenticated/route.tsx` checks Supabase auth in `beforeLoad`; `_authenticated/admin.tsx` provides the admin outlet/navigation shell.
- Server/client code is split by convention:
  - `src/lib/*.functions.ts` exposes TanStack `createServerFn` operations.
  - `src/lib/*.server.ts` contains trusted server-only logic.
  - Route files and `*.functions.ts` ship client code, so do not top-level import `.server.ts` modules there. Dynamically import server modules inside handlers.
- `src/start.ts` explicitly restores CSRF middleware and error middleware. Preserve it; deleting it silently removes server-function CSRF protection.
- `src/server.ts` is the SSR entry wrapper that normalizes HTTP 500 handling.
- Supabase is the data/auth/storage backend. Real SQL schema and migrations live in `deploy/supabase/*.sql`; `drizzle/schema.ts` is intentionally blank and must not be treated as schema authority.
- For a fresh database, the repository documents loading `01-schema.sql` through `04-admin-user.sql`. Existing projects apply `05-cake-pricing.sql` before rerunning the idempotent `02-data.sql` seed. Later migrations must be applied in the order/version documented by the deploy checklist and migration manifests.
- `src/integrations/supabase/*` is auto-generated. Do not edit it. `client.server.ts` creates the service-role client and must only be used on the server.

The main cross-module flow is:

- Route/components collect stable product slugs and choice keys.
- `src/lib/pricing.server.ts` reloads products, options, availability and delivery rules, then returns integer-cent totals.
- `src/lib/order-create.server.ts` is the only server funnel for creating WhatsApp, bank-transfer and card orders.
- `src/lib/order-status.ts` owns order/payment statuses and allowed transitions.
- Supabase RPCs and SQL migrations persist authoritative records; client UI must treat server results and snapshots as the source of truth.

## Pricing, checkout, and order invariants

- Money is integer cents and is authoritative in `src/lib/pricing.server.ts`. Never calculate published prices, totals, deposits, delivery fees, or pricing rule totals in the browser.
- `src/lib/order-create.server.ts` is the server-side funnel for WhatsApp, bank transfer, and card checkout. Every checkout path must use it so product and option prices are reloaded and basket totals are written server-side.
- `src/lib/order-status.ts` is the single order/payment state machine. Admin UI and server handlers must use its allowed transitions rather than duplicating status arrays or transitions.
- The Stripe webhook at `src/routes/api/public/stripe-webhook.ts` marks card orders paid; a customer's browser redirect is not payment proof.
- Preserve option snapshots and historical order pricing fields. Cake designs can share canonical product pricing; do not reintroduce independent design prices or silently overwrite a design's shared catalogue relationship.
- Lead time, availability, category visibility, and checkout fulfillment requirements are fail-closed server checks. Do not weaken validation to match a permissive UI.
- Admin roles come from server-side `is_admin` / `is_staff` RPC checks. Never infer authorization from client state or a hidden UI control.
- The canonical custom-cake product and cake-design catalogue contract are split across `src/lib/custom-cake-contract.ts`, `src/lib/cake-designs.ts`, `src/lib/cake-only-catalog.ts`, and `src/lib/catalog.functions.ts`; inspect those together before changing category or configurator behavior.
- Public catalogue ranges intentionally distinguish celebration cakes and cupcakes via `CAKE_COLLECTION_SLUGS`; historical or deferred categories must not be silently re-enabled or repackaged as current storefront work.

## Supabase and environment conventions

- Public variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.
- Server variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID`, and secret `SUPABASE_SERVICE_ROLE_KEY`.
- Keep `SUPABASE_SERVICE_ROLE_KEY` out of client code and public variables. The public/client Supabase client must not gain privileged capabilities.
- `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` control card payments. Omitting them intentionally hides card checkout.
- `GOOGLE_MAPS_API_KEY` controls distance delivery. Do not add fallback pricing or fake delivery fees when it is absent.
- Staging credentials are guarded by `src/lib/staging-preflight.ts` and must match the exact staging Supabase project. Hosted preflight verification is read-only and must not be converted into a checkout/data write.
- Never apply a migration or edit live product/payment/order records without the explicit scope and approval recorded in `deploy/WORK-CHECKLIST.md`.
- `vite.config.ts` delegates the TanStack, React, Tailwind, path, Nitro and dev-server setup to `@lovable.dev/vite-tanstack-config`; do not add duplicate plugins or manually reconfigure the route tree/build toolchain.
- Deployment automation lives in `.github/workflows/reusable-deployment.yml`. Preview deploys come before protected production approval; it does not authorize migrations or live database/payment/order writes.

## UI and routing conventions

- Use TanStack `<Link>`/`redirect`/`createFileRoute` patterns, Tailwind v4, and shadcn/ui components from `src/components/ui/` with the existing new-york style.
- The root layout is `src/routes/__root.tsx`; preserve the `<Outlet />` and provider shell.
- Public and admin navigation must use exact settled routes. Use TanStack route search/path options consistently; do not infer active navigation from category search state.
- Product catalogue behavior distinguishes cake collections, cake designs, and the canonical custom-cake product. Inspect `src/lib/cake-only-catalog.ts`, `src/lib/cake-designs.ts`, `src/lib/custom-cake-contract.ts`, and `src/lib/catalog.functions.ts` together before changing catalogue/category rules.
- Admin pages are under `src/routes/_authenticated/admin.*`; shared admin mutations belong in `src/lib/admin*.functions.ts` or the relevant feature function module.

## Validation and release boundaries

- Before finishing a code change, run the smallest relevant test/runner, then `bunx tsc --noEmit`, and `bun run build`.
- For pricing or checkout changes, include the focused tests in `tests/custom-cake-pricing.test.ts`, `tests/minimal-checkout.test.ts`, `tests/order-access.test.ts`, and the relevant staging guard test.
- CI's `.github/workflows/checkout-security.yml` is the authority for the checkout-change lint list and build gates.
- Repository-wide Prettier currently has pre-existing violations; run targeted formatting/linting rather than treating `bun run format` as a guaranteed clean baseline.
- `.github/workflows/staging-preflight.yml` has no checkout writes. Browser/payment integration tests belong in isolated staging only after credentials and hosted configuration pass.
- Product-image uploads, production migrations, payment writes, orders, emails, and publication require separate authorization and scope checks; do not submit checkout transactions or financial actions for verification.
