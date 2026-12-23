# Online pool membership — Phase 1
Status: design only; disabled in production.
## Product
Existing anonymous organizer, print, calculators and local drafts remain free. Registered organizers get one active online pool and 25 approved participants. Invitees do not need accounts. Premium billing is not enabled. No ticket purchases, payment processing or public pool marketplace.
## Data model
Pools: owner UUID, private group name, game, draw date, payment deadline, contribution in integer cents, status. Invitations: pool ID, cryptographically random token hash, expiry, revoked timestamp. Requests: pool ID, verified email, display name, pending/approved/declined status. Memberships: pool ID, approved request ID, manually recorded payment status. Notification outbox: event, recipient, deduplication key, delivery state. Keep organizer email private.
## API boundaries
Authenticated owner endpoints create/edit/close pools, issue/revoke invitations, list requests, approve/decline, record payment, delete data. Public invitation lookup returns only group, game, date, deadline and contribution. Public request submission requires valid invitation, CAPTCHA, rate limits and email verification; no public table reads or writes. Use server-side token hashing, expiration and generic responses. Never expose service credentials. No personal information in URLs or analytics. Do not send unsolicited reminders.
## Database controls
Dedicated project only. Enable RLS on all exposed tables; owner-scoped SELECT and UPDATE with both USING and WITH CHECK. No anonymous grants to private tables. Server-side endpoints enforce ownership and transactional limits, including concurrent approvals and pool creation. Unique normalized email per pool. Enforce request expiry, deletion and retention. No client-controlled premium entitlement. No privileged function exposed publicly.
## Launch gates
Confirm free project availability and email quotas; verify provider documentation; provision isolated development database; implement migrations and test cross-owner isolation, anonymous access, revoked tokens, duplicate requests, concurrent capacity, spam prevention, account deletion and mobile accessibility. Review privacy policy and lottery-related legal requirements. Configure verified sender and email delivery. Keep routes disabled until tests pass. No billing or paid resources without approval.
