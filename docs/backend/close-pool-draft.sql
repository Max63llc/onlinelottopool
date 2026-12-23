-- Review only. Owner UUID must be obtained from verified session.
begin;
create function olp_private.close_pool(p_owner uuid,p_pool uuid) returns boolean
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_now timestamptz;
begin
 perform 1 from olp_private.pools where id=p_pool and owner_id=p_owner and closed_at is null for update;
 if not found then return false; end if;
 v_now:=clock_timestamp();
 update olp_private.pools set closed_at=v_now where id=p_pool;
 update olp_private.invitations set revoked_at=v_now where pool_id=p_pool and revoked_at is null;
 return true;
end $$;
revoke all on function olp_private.close_pool(uuid,uuid) from public,anon,authenticated;
commit;
-- Closing is irreversible in the free plan. Existing records remain available to owner.
