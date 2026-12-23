-- Review-only; server must validate inputs, rate-limit and verify abuse challenge first.
begin;
create function olp_private.create_request(p_hash bytea,p_name text,p_email text) returns uuid
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_pool uuid; v_id uuid;
begin
 if p_hash is null or octet_length(p_hash)<>32 or p_name is null or p_email is null then return null; end if;
 select pool_id into v_pool from olp_private.invitations where token_hash=p_hash;
 if not found then return null; end if;
 perform 1 from olp_private.pools where id=v_pool and closed_at is null and deadline>clock_timestamp() for update;
 if not found then return null; end if;
 perform 1 from olp_private.invitations where pool_id=v_pool and token_hash=p_hash and revoked_at is null and expires_at>clock_timestamp() for update;
 if not found then return null; end if;
 if not exists(select 1 from olp_private.pools where id=v_pool and deadline>clock_timestamp()) then return null; end if;
 -- Bound outstanding requests under the existing pool lock; separate from approved member limit.
 if (select count(*) from olp_private.requests where pool_id=v_pool and status='pending')>=50 then return null; end if;
 insert into olp_private.requests(pool_id,name,email) values(v_pool,trim(p_name),lower(trim(p_email)))
 on conflict(pool_id,email) do nothing returning id into v_id;
 return v_id;
end $$;
revoke all on function olp_private.create_request(bytea,text,text) from public,anon,authenticated;
commit;
-- Return value is internal only; public response must not reveal duplicate email or membership status.
-- All invitation revocation and replacement operations must lock pool before invitation.
-- Challenge issuance, email queue and abuse controls must be integrated before exposure.
