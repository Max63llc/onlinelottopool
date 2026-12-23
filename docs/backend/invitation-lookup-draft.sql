begin;
create function olp_private.invitation_lookup(h bytea) returns jsonb
language sql volatile security definer set search_path=pg_catalog,olp_private,pg_temp as $$
select jsonb_build_object('name',p.name,'game',p.game,'drawing_date',p.drawing_date,'deadline',p.deadline,'contribution_cents',p.contribution_cents)
from olp_private.invitations i join olp_private.pools p on p.id=i.pool_id
where octet_length(h)=32 and i.token_hash=h and i.revoked_at is null and i.expires_at>clock_timestamp() and p.closed_at is null and p.deadline>clock_timestamp();
$$;
revoke all on function olp_private.invitation_lookup(bytea) from public,anon,authenticated;
commit;
