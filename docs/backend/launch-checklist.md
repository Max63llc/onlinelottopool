# Membership launch checklist

Status: development only. Do not enable public membership until every gate passes.

## Infrastructure
- [ ] Confirm a dedicated database project is available within the approved zero-additional-cost budget. Do not reuse another site's database without approval.
- [ ] Configure a dedicated non-login function owner and restricted runtime database identity; review SECURITY DEFINER functions and grants.
- [ ] Apply reviewed migrations to staging and run integrated schema and role tests against the actual provider.
- [ ] Configure verified organizer authentication and exact redirect allowlist.
- [ ] Configure email sender domain, delivery credentials, retry handling and outbox processing.
- [ ] Configure CAPTCHA and trusted platform IP extraction, rate-limit cleanup and retention.
- [ ] Store credentials only in server-side secret bindings.

## Application integration
- [ ] Wire combined router into production worker behind disabled-by-default flag; verify runtime compatibility.
- [ ] Wire invitation, verification, resend, organizer sign-in, dashboard and pool creation pages.
- [ ] Verify actual hosting exclusion of docs/backend and docs/prototypes.
- [ ] Test account isolation, expired and revoked links, concurrent final-slot approvals, duplicate requests, email failures and logout.
- [ ] Review privacy notice, account deletion, retention and applicable lottery-pool rules. No collection of funds or ticket purchases.

## Release
- [ ] Run mobile and desktop end-to-end tests using synthetic accounts in staging.
- [ ] Confirm existing calculators, scratch-off pages and SEO remain unchanged.
- [ ] Confirm provider quotas and no unexpected billing.
- [ ] Obtain release approval; enable feature flag only after all gates pass.
- [ ] Rollback: disable flag, preserve database records, investigate without exposing personal data.
