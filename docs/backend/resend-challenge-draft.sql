-- Review only. Trusted server must validate invitation/email and abuse controls.
begin;
alter table olp_private.email_challenges add column resend_count integer not null default 0 check(resend_count between 0 and 3);
create function olp_private.resend_challenge(p_invitation bytea,p_email text,p_new_hash bytea) returns uuid
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_pool uuid; v_request uuid; v_deadline timestamptz; v_now timestamptz;
begin
 if p_new_hash is null or octet_length(p_new_hash)<>32 or p_new_hash=p_invitation then return null; end if;
 select pool_id into v_pool from olp_private.invitations where token_hash=p_invitation;
 if not found then return null; end if;
 select deadline into v_deadline from olp_private.pools where id=v_pool and closed_at is null and deadline>clock_timestamp() for update;
 if not found then return null; end if;
 perform 1 from olp_private.invitations where pool_id=v_pool and token_hash=p_invitation and revoked_at is null and expires_at>clock_timestamp() for update;
 if not found then return null; end if;
 select id into v_request from olp_private.requests where pool_id=v_pool and email=lower(trim(p_email)) and status='pending' and verified_at is null for update;
 if not found then return null; end if;
 v_now:=clock_timestamp();
 if v_deadline<=v_now then return null; end if;
 update olp_private.email_challenges set token_hash=p_new_hash,created_at=v_now,expires_at=least(v_deadline,v_now+interval '15 minutes'),resend_count=resend_count+1
 where request_id=v_request and consumed_at is null and token_hash<>p_new_hash and resend_count<3 and created_at<=v_now-interval '60 seconds';
 if not found then return null; end if;
 return v_request;
end $$;
revoke all on function olp_private.resend_challenge(bytea,text,bytea) from public,anon,authenticated;
commit;
-- Generic public response regardless of match; send only after commit.
-- Independent IP/email abuse limits and delivery failure recovery remain required.
