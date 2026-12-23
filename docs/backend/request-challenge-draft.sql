-- Review only. Apply after create-request and email-verification drafts.
begin;
create function olp_private.request_with_challenge(p_invitation_hash bytea,p_name text,p_email text,p_challenge_hash bytea) returns uuid
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_request uuid; v_deadline timestamptz; v_now timestamptz;
begin
 if p_challenge_hash is null or octet_length(p_challenge_hash)<>32 or p_challenge_hash=p_invitation_hash then return null; end if;
 v_request:=olp_private.create_request(p_invitation_hash,p_name,p_email);
 if v_request is null then return null; end if;
 select p.deadline into strict v_deadline from olp_private.pools p join olp_private.requests r on r.pool_id=p.id where r.id=v_request;
 v_now:=clock_timestamp();
 if v_deadline<=v_now then raise exception 'Request deadline elapsed'; end if;
 insert into olp_private.email_challenges(request_id,token_hash,created_at,expires_at)
 values(v_request,p_challenge_hash,v_now,least(v_deadline,v_now+interval '15 minutes'));
 return v_request;
end $$;
revoke all on function olp_private.request_with_challenge(bytea,text,text,bytea) from public,anon,authenticated;
commit;
-- Server generates independent cryptographically random token, passes hash only.
-- Send verification email after commit; never disclose internal request id or duplicate status.
-- Delivery failures require a rate-limited resend flow before public launch.
