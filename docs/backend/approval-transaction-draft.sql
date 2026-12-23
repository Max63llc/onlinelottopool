-- REVIEW ONLY. Depends on membership-schema-draft.sql. Not deployed.
-- Execute only inside a trusted server transaction with verified organizer UUID.
-- Parameters $1 = pool UUID, $2 = verified organizer UUID, $3 = request UUID.
-- All membership mutations and pool limit changes must acquire this same pool lock.
begin;
-- Server MUST require exactly one returned row or rollback and deny.
select id from olp_private.pools
where id=$1 and owner_id=$2 and closed_at is null and deadline>now()
for update;
-- Run as a separate statement after acquiring the lock, at READ COMMITTED.
-- Server MUST require exactly one returned row or rollback.
update olp_private.requests r
set status='approved'
where r.id=$3 and r.pool_id=$1 and r.status='pending'
and r.verified_at is not null
and exists (
 select 1 from olp_private.pools p
 where p.id=r.pool_id and p.owner_id=$2 and p.closed_at is null
 and p.deadline>clock_timestamp()
 and (select count(*) from olp_private.requests a
      where a.pool_id=p.id and a.status='approved') < p.participant_limit
)
returning r.id;
commit;
-- No client grants, functions or public endpoints added.
-- Required tests: wrong owner, unverified request, wrong pool, closed pool,
-- expired deadline, duplicate approval, concurrent final-slot approvals,
-- concurrent limit changes, rollback and notification deduplication.
