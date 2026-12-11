# Automatic Vercel deployment workflow

Use this template to give future Bun/TanStack projects consistent preview and production deployments.

## What runs automatically

- Pull requests and non-production branches deploy to Vercel Preview.
- Pushes to the configured production branch pass validation and wait for the protected `production` GitHub Environment when production deployment is enabled.
- Validation uses the exact commit and stops on test, type-check, build, or read-only preflight failure.
- Production deployment does not apply Supabase migrations or change product, order, payment, or other live records.

## Required setup

1. Configure a Vercel project and add the Supabase/public variables for each Vercel environment.
2. Create a Vercel token that is allowed to deploy the project.
3. Record these GitHub repository or organization secrets:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
4. Create protected GitHub Environments named `preview` and `production`.
5. Add required reviewers to `production`; do not bypass the environment approval.
6. Copy `deploy-project.yml.template` to `.github/workflows/deploy.yml`.
7. Replace the reusable-workflow owner, repository, ref, test commands, and production branch.

For projects that use a staging preflight, add environment-scoped public/staging values and pass only the service-role credential as `SUPABASE_SERVICE_ROLE_KEY`. The preflight command must be read-only and must verify the exact Supabase project.

## Caller example

```yaml
jobs:
  deploy:
    uses: YOUR-GITHUB-OWNER/YOUR-REPOSITORY/.github/workflows/reusable-deployment.yml@main
    with:
      production_branch: main
      deploy_production: true
      environment_name: production
      preview_environment_name: preview
      build_command: bun run build
      typecheck_command: bunx tsc --noEmit
      test_commands: |
        bun test tests/checkout.test.ts
        bun test tests/pricing.test.ts
    secrets:
      VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
      VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
      VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}
```

## Environment rules

- Preview deployments use Vercel Preview variables and must not receive production secrets.
- Production deployments use Vercel Production variables and a protected GitHub Environment.
- Public Vite/Supabase values may be environment variables. `SUPABASE_SERVICE_ROLE_KEY`, Stripe secrets, payment secrets, and webhook secrets must remain server-only.
- Staging and production Supabase credentials must be isolated; do not reuse a production credential for staging.

## Live changes remain separate

Database migrations, Supabase data changes, product activation, image publication, Stripe live-key changes, domain changes, and order/payment writes are not included in this workflow. Each requires the repository's deployment checklist, isolated verification, and explicit release approval.

## Rollback

If a preview or production deployment fails:

1. Stop further pushes or promotion.
2. Inspect the failing GitHub step and Vercel deployment logs.
3. Redeploy a known-good commit through Vercel or restore the previous Vercel deployment.
4. Do not use a destructive Git reset or force-push to repair published history.
5. Record the incident and the next action in the project work checklist.
