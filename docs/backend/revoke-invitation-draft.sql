-- Review only. Owner identity must come from verified server session.
begin;
create function olp_private.revoke_invitation(p_owner uuid,p_pool uuid,p_invitation uuid) returns boolean
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
begin
 perform 1 from olp_private.pools where id=p_pool and owner_id=p_owner and closed_at is null for update;
 if not found then return false; end if;
 update olp_private.invitations set revoked_at=clock_timestamp() where id=p_invitation and pool_id=p_pool and revoked_at is null;
 return found;
end $$;
revoke all on function olp_private.revoke_invitation(uuid,uuid,uuid) from public,anon,authenticated;
commit;
-- Existing requests and verified email challenges remain intact.
