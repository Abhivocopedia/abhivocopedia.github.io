# Portfolio Certification Manager setup

The portfolio stays on GitHub Pages. The certificate manager uses the existing Methefit Supabase project and does not need a separate server or a service-role key in the browser.

## 1. Run the database migration

Open the existing Methefit Supabase project (the project reference in the Methefit lockdown script is eplczkmlxnhbqdpeagbf).

Open SQL Editor and run the complete file:

supabase/migrations/202612060001_portfolio_certificates.sql

This creates only:
- portfolio_admins
- portfolio_certificates
- portfolio_is_admin()
- portfolio_certificates_set_updated_at()
- the private portfolio-certificates Storage bucket and its policies

It does not alter Methefit's existing tables, policies, push subscriptions, or cron configuration. Do not rerun the Methefit lockdown script as part of this setup.

## 2. Create the administrator

In Supabase Dashboard, open Authentication > Users and create an email/password user for the portfolio administrator. Keep public sign-ups disabled.

Then return to SQL Editor and run the bootstrap statement at the bottom of the migration, replacing YOUR_ADMIN_EMAIL with the exact administrator email. This inserts that Auth user's UUID into portfolio_admins.

## 3. Add the public client credentials

In Supabase Dashboard, open Project Settings > API. Copy:
- Project URL
- publishable API key (recommended; begins with sb_publishable_)

For older projects that only have the legacy anon/public key, the app also supports that key.

Locally, create .env.local in the portfolio repository root:

VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

Do not use the service_role key, secret API key, database password, or access token here.

## 4. Add GitHub Actions secrets

In the portfolio repository, open Settings > Secrets and variables > Actions > New repository secret.

Create these two repository secrets with the same values:
- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY

Both the professional build workflow and Pages deployment workflow read these secrets. Vite embeds the public key in the client bundle; it is designed for browser use and is safe only because the SQL migration enforces RLS. Never add a service-role/secret key as a VITE_ variable. If you are still using only the legacy anon key, set the optional VITE_SUPABASE_ANON_KEY environment variable instead.

## 5. Open the private manager

After the new portfolio build is deployed, open this URL directly:

https://abhivocopedia.github.io/admin/certifications

There is intentionally no admin link in the navigation, public portfolio, or footer. The route is protected by Supabase email/password authentication and the portfolio_admins allow-list. A login alone does not grant certificate-management permissions.

## File rules

- Accepted formats: PDF, PNG, JPG/JPEG
- Maximum size: 20 MB per certificate
- New records are drafts by default
- Published records appear in the public Certifications section
- Editing, unpublishing, publishing, and deleting are available in the private manager

## Same-project isolation

Methefit tables keep their existing methefit_* names. This feature uses portfolio_* names and its own Storage bucket. Developer Connect's developer_ratings and developer_donations tables are untouched. Its README recommends a dedicated Supabase project for the rating backend; this migration does not change that backend.


## Rebuild after adding GitHub secrets

After saving `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under repository Settings > Secrets and variables > Actions, trigger the Professional portfolio build workflow from the Actions tab using the `professional-master` branch. A normal push to `professional-master` also runs this build and triggers the Pages deployment after a successful build.

The GitHub Pages deploy workflow is stored on the `main` branch. Its build step also receives the two public Supabase configuration secrets, so the published Vite bundle is configured as well as the source-branch validation build.
