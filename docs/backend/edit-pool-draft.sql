-- Review only; owner identity derived from verified server session.
begin;
create function olp_private.edit_pool(p_owner uuid,p_pool uuid,p_name text,p_limit integer) returns boolean
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
begin
 if p_name is null or length(trim(p_name)) not between 1 and 100 or p_name ~ '[[:cntrl:]]' or p_limit is null or p_limit not between 1 and 25 then return false; end if;
 perform 1 from olp_private.pools where id=p_pool and owner_id=p_owner and closed_at is null and deadline>clock_timestamp() for update;
 if not found then return false; end if;
 if (select count(*) from olp_private.requests where pool_id=p_pool and status='approved')>p_limit then return false; end if;
 update olp_private.pools set name=trim(p_name),participant_limit=p_limit where id=p_pool and deadline>clock_timestamp();
 return found;
end $$;
revoke all on function olp_private.edit_pool(uuid,uuid,text,integer) from public,anon,authenticated;
commit;
-- Game, draw, deadline and contribution are immutable in this initial version.
