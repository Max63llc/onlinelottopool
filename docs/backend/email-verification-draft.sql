-- Review only; apply after membership-schema-draft.sql in disposable database.
begin;
create table olp_private.email_challenges (
 request_id uuid primary key references olp_private.requests(id) on delete cascade,
 token_hash bytea not null unique check(octet_length(token_hash)=32),
 expires_at timestamptz not null,
 consumed_at timestamptz,
 created_at timestamptz not null default now(),
 check(expires_at>created_at)
);
create table olp_private.notification_outbox (
 id uuid primary key default gen_random_uuid(),
 request_id uuid not null references olp_private.requests(id) on delete cascade,
 event text not null check(event in ('request_verified','request_approved','request_declined')),
 created_at timestamptz not null default now(),
 sent_at timestamptz,
 unique(request_id,event)
);
alter table olp_private.email_challenges enable row level security;
alter table olp_private.notification_outbox enable row level security;
revoke all on olp_private.email_challenges,olp_private.notification_outbox from public,anon,authenticated;
commit;
-- Server contract: issue a fresh random token bound to the current request email.
-- Request email is immutable after issuance; changing it requires a new request/challenge.
-- Store hash only; use a short expiry and rate-limit issuance and verification.
-- GET must not consume token (mail scanners); require explicit POST confirmation.
-- In one transaction lock pool, then request, then challenge; validate active pool,
-- deadline, pending request, unconsumed challenge, hash and expiry.
-- Set consumed_at and verified_at, enqueue request_verified once if opted in.
-- Never send email within the database transaction. Worker must handle retries,
-- provider idempotency and current notification preferences before delivery.
