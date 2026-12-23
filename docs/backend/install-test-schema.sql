-- Disposable test database only. Not a production migration.
\set ON_ERROR_STOP on
\ir membership-schema-draft.sql
\ir email-verification-draft.sql
\ir confirm-email-draft.sql
\ir create-request-draft.sql
\ir request-challenge-draft.sql
\ir resend-challenge-draft.sql
\ir rate-limit-draft.sql
\ir create-pool-draft.sql
\ir close-pool-draft.sql
\ir rotate-invitation-draft.sql
\ir revoke-invitation-draft.sql
\ir set-payment-draft.sql
\ir edit-pool-draft.sql
\ir dashboard-data-draft.sql
\ir decide-request-draft.sql
\ir list-pools-draft.sql
\ir public-request-adapter-draft.sql
\ir invitation-lookup-draft.sql
