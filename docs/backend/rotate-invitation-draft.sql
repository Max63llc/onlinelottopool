-- Review only. Verified owner identity and random token hash supplied by trusted server.
begin;
create function olp_private.rotate_invitation(p_owner uuid,p_pool uuid,p_hash bytea,p_hours integer) returns uuid
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_deadline timestamptz; v_now timestamptz; v_id uuid;
begin
 if p_hash is null or octet_length(p_hash)<>32 or p_hours is null or p_hours not in (24,72,168) then return null; end if;
 select deadline into v_deadline from olp_private.pools where id=p_pool and owner_id=p_owner and closed_at is null and deadline>clock_timestamp() for update;
 if not found then return null; end if;
 v_now:=clock_timestamp();
 if v_deadline<=v_now then return null; end if;
 update olp_private.invitations set revoked_at=v_now where pool_id=p_pool and revoked_at is null;
 insert into olp_private.invitations(pool_id,token_hash,created_at,expires_at)
 values(p_pool,p_hash,v_now,least(v_deadline,v_now+make_interval(hours=>p_hours))) returning id into v_id;
 return v_id;
end $$;
revoke all on function olp_private.rotate_invitation(uuid,uuid,bytea,integer) from public,anon,authenticated;
commit;
-- Return raw token to authenticated organizer only after successful commit.
-- Replacing an invitation does not cancel previously submitted membership requests.
