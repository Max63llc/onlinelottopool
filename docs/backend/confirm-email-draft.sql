-- Review-only server function; requires both membership schema drafts.
begin;
create function olp_private.confirm_email(p_hash bytea) returns boolean
language plpgsql security invoker set search_path = pg_catalog, olp_private as $$
declare v_request uuid; v_pool uuid; v_owner uuid; v_now timestamptz;
begin
 if p_hash is null or octet_length(p_hash)<>32 then return false; end if;
 select r.id,r.pool_id into v_request,v_pool from olp_private.email_challenges c join olp_private.requests r on r.id=c.request_id where c.token_hash=p_hash;
 if not found then return false; end if;
 select owner_id into v_owner from olp_private.pools where id=v_pool and closed_at is null and deadline>clock_timestamp() for update;
 if not found then return false; end if;
 perform 1 from olp_private.requests where id=v_request and pool_id=v_pool and status='pending' and verified_at is null for update;
 if not found then return false; end if;
 v_now:=clock_timestamp();
 update olp_private.email_challenges set consumed_at=v_now where request_id=v_request and token_hash=p_hash and consumed_at is null and expires_at>v_now and exists(select 1 from olp_private.pools where id=v_pool and deadline>v_now);
 if not found then return false; end if;
 update olp_private.requests set verified_at=v_now where id=v_request;
 if coalesce((select notify_requests from olp_private.preferences where owner_id=v_owner),true) then
 insert into olp_private.notification_outbox(request_id,event) values(v_request,'request_verified') on conflict(request_id,event) do nothing;
 end if;
 return true;
end $$;
revoke all on function olp_private.confirm_email(bytea) from public,anon,authenticated;
commit;
