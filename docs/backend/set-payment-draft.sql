-- Review only. Records externally received payments; never transfers money.
begin;
create function olp_private.set_payment(p_owner uuid,p_pool uuid,p_request uuid,p_paid boolean) returns boolean
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
begin
 if p_paid is null then return false; end if;
 perform 1 from olp_private.pools where id=p_pool and owner_id=p_owner and closed_at is null for update;
 if not found then return false; end if;
 update olp_private.requests set paid=p_paid where id=p_request and pool_id=p_pool and status='approved' and verified_at is not null;
 return found;
end $$;
revoke all on function olp_private.set_payment(uuid,uuid,uuid,boolean) from public,anon,authenticated;
commit;
