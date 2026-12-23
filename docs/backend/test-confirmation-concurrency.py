import concurrent.futures
import subprocess
import uuid
import threading

def sql(query):
    return subprocess.check_output(["psql","-X","-At","-v","ON_ERROR_STOP=1","-c",query],text=True).strip()

owner,pool,request=[str(uuid.uuid4()) for _ in range(3)]
token=uuid.uuid4().hex+uuid.uuid4().hex
h=f"decode('{token}','hex')"
sql(f"""
insert into auth.users values('{owner}');
insert into olp_private.pools(id,owner_id,name,game,drawing_date,deadline,contribution_cents) values('{pool}','{owner}','Concurrent test','Powerball',current_date+1,now()+interval '1 day',1000);
insert into olp_private.requests(id,pool_id,name,email) values('{request}','{pool}','Test','concurrent@example.test');
insert into olp_private.email_challenges(request_id,token_hash,expires_at) values('{request}',{h},now()+interval '15 minutes');
""")
barrier=threading.Barrier(2)
def attempt():
    barrier.wait(timeout=10)
    return sql(f"begin; select olp_private.confirm_email({h}); select pg_sleep(0.3); commit;").splitlines().count("t")
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
    results=list(executor.map(lambda _:attempt(),range(2)))
assert sorted(results)==[0,1],results
assert sql(f"select count(*) from olp_private.notification_outbox where request_id='{request}'")=="1"
assert sql(f"select count(*) from olp_private.email_challenges where request_id='{request}' and consumed_at is not null")=="1"
print("Concurrent confirmation: one success, one rejection, one notification")
