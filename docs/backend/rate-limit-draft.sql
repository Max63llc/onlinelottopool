-- Review only. Server derives HMAC keys from trusted IP or normalized email.
begin;
create table olp_private.rate_windows (
 scope text not null check(scope in ('join_ip','join_email','resend_ip','resend_email','confirm_ip','lookup_ip')),
 subject_hash bytea not null check(octet_length(subject_hash)=32),
 window_start timestamptz not null,
 hits integer not null check(hits between 1 and 60),
 primary key(scope,subject_hash,window_start)
);
alter table olp_private.rate_windows enable row level security;
revoke all on olp_private.rate_windows from public,anon,authenticated;
create function olp_private.take_rate_slot(p_scope text,p_hash bytea) returns boolean
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_limit integer; v_window timestamptz;
begin
 v_limit:=case p_scope when 'join_ip' then 20 when 'join_email' then 5 when 'resend_ip' then 20 when 'resend_email' then 5 when 'lookup_ip' then 60 when 'confirm_ip' then 60 else null end;
 if v_limit is null or p_hash is null or octet_length(p_hash)<>32 then return false; end if;
 v_window:=date_trunc('hour',clock_timestamp(),'UTC');
 insert into olp_private.rate_windows(scope,subject_hash,window_start,hits) values(p_scope,p_hash,v_window,1)
 on conflict(scope,subject_hash,window_start) do update set hits=rate_windows.hits+1 where rate_windows.hits<v_limit;
 return found;
end $$;
revoke all on function olp_private.take_rate_slot(text,bytea) from public,anon,authenticated;
commit;
-- Commit rate consumption even when later validation fails.
-- Require both applicable IP and email slots; use trusted proxy metadata.
-- Schedule deletion of windows older than 48 hours before launch.
-- Fixed windows permit boundary bursts; layer with CAPTCHA and edge limits.
