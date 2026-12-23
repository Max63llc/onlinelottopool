"""Run only against disposable database after applying schema and auth fixtures."""
import os, subprocess, concurrent.futures, uuid
from pathlib import Path

def sql(s):
    return subprocess.check_output(["psql","-X","-qAt","-v","ON_ERROR_STOP=1","-c",s],text=True).strip()

owner, pool, a, b, c = [str(uuid.uuid4()) for _ in range(5)]
sql(f"insert into auth.users(id) values ('{owner}'); insert into olp_private.pools(id,owner_id,name,game,drawing_date,deadline,contribution_cents,participant_limit) values ('{pool}','{owner}','Test','Powerball',current_date+1,now()+interval '1 day',1000,1);")
for rid, email, verified in [(a,'a@example.test','now()'),(b,'b@example.test','now()'),(c,'c@example.test','null')]:
    sql(f"insert into olp_private.requests(id,pool_id,name,email,verified_at) values ('{rid}','{pool}','Test','{email}',{verified});")
draft = Path(__file__).with_name("approval-transaction-draft.sql").read_text()
# Extract exact statements from draft, substituting only generated UUID fixtures.
lock = draft[draft.index("select id from"):draft.index("for update;")+len("for update;")]
update = draft[draft.index("update olp_private.requests"):draft.index("returning r.id;")+len("returning r.id;")]
def approve(rid, actor=owner):
    def bind(s):
        return s.replace("$1",f"'{pool}'").replace("$2",f"'{actor}'").replace("$3",f"'{rid}'")
    return sql("begin isolation level read committed; "+bind(lock)+" select pg_sleep(0.2); "+bind(update)+" commit;").splitlines()
assert c not in approve(c), "Unverified approval"
assert a not in approve(a,str(uuid.uuid4())), "Wrong owner approval"
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
    results=list(ex.map(approve,[a,b]))
assert sum(rid in result for rid,result in zip([a,b],results))==1, results
assert sql(f"select count(*) from olp_private.requests where pool_id='{pool}' and status='approved'")=="1"
winner=a if a in results[0] else b
assert winner not in approve(winner), "Duplicate approval"
print("PASS: wrong owner, unverified request, concurrent final-slot approvals, duplicate approval")
