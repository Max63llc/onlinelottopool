-- Review only. Owner UUID from verified session.
begin;
create function olp_private.decide_request(p_owner uuid,p_pool uuid,p_request uuid,p_approve boolean) returns boolean
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_limit integer; v_deadline timestamptz;
begin
 if p_approve is null then return false; end if;
 select participant_limit,deadline into v_limit,v_deadline from olp_private.pools where id=p_pool and owner_id=p_owner and closed_at is null for update;
 if not found or v_deadline<=clock_timestamp() then return false; end if;
 if p_approve and (select count(*) from olp_private.requests where pool_id=p_pool and status='approved')>=v_limit then return false; end if;
 update olp_private.requests set status=case when p_approve then 'approved' else 'declined' end where id=p_request and pool_id=p_pool and verified_at is not null and status='pending' and v_deadline>clock_timestamp();
 if not found then return false; end if;
 insert into olp_private.notification_outbox(request_id,event) values(p_request,case when p_approve then 'request_approved' else 'request_declined' end) on conflict(request_id,event) do nothing;
 return true;
end $$;
revoke all on function olp_private.decide_request(uuid,uuid,uuid,boolean) from public,anon,authenticated;
commit;
-- All approval writers must use the same pool lock.
