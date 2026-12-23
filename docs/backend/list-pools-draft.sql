-- Review only. Owner UUID derived from verified session.
begin;
create function olp_private.list_pools(p_owner uuid,p_before timestamptz,p_before_id uuid,p_limit integer) returns jsonb
language sql stable security invoker set search_path=pg_catalog,olp_private as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id desc),'[]'::jsonb)
 from (select id,name,game,drawing_date,deadline,contribution_cents,participant_limit,closed_at,created_at
 from olp_private.pools where owner_id=p_owner
 and ((p_before is null and p_before_id is null) or (created_at,id)<(p_before,p_before_id))
 order by created_at desc,id desc limit least(50,greatest(1,coalesce(p_limit,20)))) q;
$$;
revoke all on function olp_private.list_pools(uuid,timestamptz,uuid,integer) from public,anon,authenticated;
commit;
