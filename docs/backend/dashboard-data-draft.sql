-- Review only. Owner UUID must come from verified server session.
begin;
create function olp_private.dashboard_data(p_owner uuid,p_pool uuid) returns jsonb
language sql stable security invoker set search_path=pg_catalog,olp_private as $$
 select jsonb_build_object(
 'pool',jsonb_build_object('id',p.id,'name',p.name,'game',p.game,'drawing_date',p.drawing_date,'deadline',p.deadline,'contribution_cents',p.contribution_cents,'participant_limit',p.participant_limit,'closed_at',p.closed_at),
 'participants',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'email',r.email,'status',r.status,'paid',r.paid) order by r.id) from olp_private.requests r where r.pool_id=p.id and r.verified_at is not null and r.status in ('pending','approved')),'[]'::jsonb),
 'summary',(select jsonb_build_object('approved',count(*) filter(where r.status='approved'),'pending',count(*) filter(where r.status='pending' and r.verified_at is not null),'paid',count(*) filter(where r.status='approved' and r.paid),'expected_cents',count(*) filter(where r.status='approved')*p.contribution_cents,'collected_cents',count(*) filter(where r.status='approved' and r.paid)*p.contribution_cents,'outstanding_cents',count(*) filter(where r.status='approved' and not r.paid)*p.contribution_cents) from olp_private.requests r where r.pool_id=p.id)
 ) from olp_private.pools p where p.id=p_pool and p.owner_id=p_owner;
$$;
revoke all on function olp_private.dashboard_data(uuid,uuid) from public,anon,authenticated;
commit;
-- Endpoint must return Cache-Control: no-store and avoid logging response bodies.
