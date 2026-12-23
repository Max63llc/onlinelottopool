-- REVIEW DRAFT ONLY. Not a migration. Do not apply to existing unrelated projects.
-- Dedicated project required; test RLS, concurrency, retention and advisors before activation.
begin;
create schema olp_private;
revoke all on schema olp_private from public, anon, authenticated;
create table olp_private.pools (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (char_length(trim(name)) between 1 and 100),
 game text not null check (char_length(trim(game)) between 1 and 80),
 drawing_date date not null,
 deadline timestamptz not null,
 contribution_cents integer not null check (contribution_cents between 0 and 10000000),
 participant_limit integer not null default 25 check (participant_limit between 1 and 25),
 closed_at timestamptz,
 created_at timestamptz not null default now()
);
create unique index olp_one_active_pool on olp_private.pools(owner_id) where closed_at is null;
create table olp_private.invitations (
 id uuid primary key default gen_random_uuid(),
 pool_id uuid not null references olp_private.pools(id) on delete cascade,
 token_hash bytea not null unique check (octet_length(token_hash)=32),
 expires_at timestamptz not null,
 revoked_at timestamptz,
 created_at timestamptz not null default now(),
 check (expires_at > created_at)
);
create table olp_private.requests (
 id uuid primary key default gen_random_uuid(),
 pool_id uuid not null references olp_private.pools(id) on delete cascade,
 name text not null check (char_length(trim(name)) between 1 and 100),
 email text not null check (char_length(email) between 3 and 254 and email=lower(trim(email))),
 verified_at timestamptz,
 status text not null default 'pending' check (status in ('pending','approved','declined')),
 paid boolean not null default false,
 created_at timestamptz not null default now(),
 unique(pool_id,email),
 check (status <> 'approved' or verified_at is not null),
 check (not paid or status='approved')
);
create table olp_private.preferences (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 share_contact boolean not null default false,
 notify_requests boolean not null default true
);
alter table olp_private.pools enable row level security;
alter table olp_private.invitations enable row level security;
alter table olp_private.requests enable row level security;
alter table olp_private.preferences enable row level security;
revoke all on all tables in schema olp_private from public, anon, authenticated;
-- Intentionally no client grants or policies. No public API is enabled.
-- Future transactional endpoints must enforce ownership, verified email,
-- invitation expiry <= deadline, active pool, and participant cap under pool row lock.
-- Never expose raw token, email list or service credentials.
commit;
