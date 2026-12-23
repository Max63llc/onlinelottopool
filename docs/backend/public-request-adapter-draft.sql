begin;
create function olp_private.join_with_pool_name(h bytea,n text,e text,c bytea) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare r uuid; v text;
begin
 r:=olp_private.request_with_challenge(h,n,e,c);
 if r is null then return null; end if;
 select p.name into strict v from olp_private.requests q join olp_private.pools p on p.id=q.pool_id where q.id=r;
 return jsonb_build_object('poolName',v);
end $$;
create function olp_private.resend_with_pool_name(h bytea,e text,c bytea) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare r uuid; v text;
begin
 r:=olp_private.resend_challenge(h,e,c);
 if r is null then return null; end if;
 select p.name into strict v from olp_private.requests q join olp_private.pools p on p.id=q.pool_id where q.id=r;
 return jsonb_build_object('poolName',v);
end $$;
revoke all on function olp_private.join_with_pool_name(bytea,text,text,bytea),olp_private.resend_with_pool_name(bytea,text,bytea) from public,anon,authenticated;
commit;
