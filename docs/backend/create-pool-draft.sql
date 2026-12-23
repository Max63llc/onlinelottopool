-- Review only. Owner UUID must come from a verified server-side session.
begin;
create function olp_private.create_pool(p_owner uuid,p_name text,p_game text,p_draw date,p_deadline timestamptz,p_cents integer,p_limit integer) returns uuid
language plpgsql security invoker set search_path=pg_catalog,olp_private as $$
declare v_id uuid;
begin
 if p_owner is null or p_name is null or length(trim(p_name)) not between 1 and 100 or p_name ~ '[[:cntrl:]]' or p_game is null or p_game not in ('Powerball','Mega Millions','Florida Lotto','Other') or p_draw is null or p_draw<(clock_timestamp() at time zone 'America/New_York')::date or p_deadline is null or p_deadline<=clock_timestamp() or (p_deadline at time zone 'America/New_York')::date>p_draw or p_cents is null or p_cents not between 0 and 10000000 or p_limit is null or p_limit not between 1 and 25 then return null; end if;
 insert into olp_private.pools(owner_id,name,game,drawing_date,deadline,contribution_cents,participant_limit)
 values(p_owner,trim(p_name),p_game,p_draw,p_deadline,p_cents,p_limit)
 on conflict(owner_id) where closed_at is null do nothing returning id into v_id;
 return v_id;
end $$;
revoke all on function olp_private.create_pool(uuid,text,text,date,timestamptz,integer,integer) from public,anon,authenticated;
commit;
-- Exact drawing time and organizer eligibility must also be validated before public launch.
