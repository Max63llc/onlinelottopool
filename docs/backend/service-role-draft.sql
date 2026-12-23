-- Review only. Provision credentials separately; never use the database owner in the web runtime.
begin;
create role olp_membership_service nologin nosuperuser nocreatedb nocreaterole noinherit nobypassrls;
grant usage on schema olp_private to olp_membership_service;
-- Functions currently use security invoker. Do not grant table access or execute until
-- each function is reviewed for a narrowly scoped security-definer owner and fixed search path.
-- This role is deliberately inert until the privilege boundary is implemented.
commit;
