import json
import pathlib
import urllib.request
import datetime
import math
import html
import time
import urllib.error
import os

STATES = "az ar ca ct fl ga il ks la md ma mi mn mo nj nm ny nc oh ok sc tx va wa dc".split()
ROOT = pathlib.Path("scratch-offs/data")
ROOT.mkdir(parents=True, exist_ok=True)

def numeric(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)

def refresh(code):
    url = f"https://www.smartscratcherapp.com/data/games/{code}.json"
    req = urllib.request.Request(url, headers={"User-Agent": "OnlineLottoPool daily public data cache"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                payload = response.read(5_000_001)
            break
        except (urllib.error.URLError, TimeoutError) as exc:
            if isinstance(exc, urllib.error.HTTPError) and exc.code not in (429, 500, 502, 503, 504):
                raise
            if attempt == 2:
                raise
            time.sleep(2 ** (attempt + 1))
    if len(payload) > 5_000_000:
        raise ValueError("Snapshot exceeds size limit")
    raw = json.loads(payload)
    snapshot = normalize_snapshot(raw, code)
    updated = snapshot['updated']
    target = ROOT / f"{code}.json"
    if target.exists() and json.loads(target.read_text())["updated"] > updated:
        raise ValueError("Older snapshot")
    temporary = target.with_suffix(".tmp")
    temporary.write_text(json.dumps(snapshot, ensure_ascii=False, allow_nan=False, separators=(",",":"))+"\n", encoding="utf-8")
    temporary.replace(target)

def normalize_snapshot(raw, code):
    if raw.get("state") != code:
        raise ValueError("State mismatch")
    updated = raw["updated"]
    datetime.date.fromisoformat(updated)
    if not isinstance(raw["games"], list) or not raw["games"]:
        raise ValueError("Missing games")
    games = []
    seen = set()
    for game in raw["games"]:
        if not isinstance(game.get("name"), str) or not numeric(game.get("cost")):
            raise ValueError("Invalid game")
        clean = {k: game[k] for k in ("n", "name", "cost", "odds", "ended_shipping") if k in game}
        clean["name"] = html.unescape(clean["name"])
        number = str(clean["n"])
        if not number or number in seen or clean["cost"] <= 0:
            raise ValueError("Invalid or duplicate game number or price")
        seen.add(number)
        clean["n"] = number
        if not isinstance(game.get("prizes"), list) or not game["prizes"]:
            raise ValueError("Missing prize tiers")
        clean["prizes"] = []
        for p in game["prizes"]:
            if not all(numeric(p.get(k)) for k in ("amt", "left", "total")):
                raise ValueError("Invalid prize")
            if (p["amt"] < 0 and p["amt"] != -1) or not all(isinstance(p[k], int) for k in ("left", "total")) or not 0 <= p["left"] <= p["total"]:
                raise ValueError("Invalid prize count")
            clean["prizes"].append({k:p[k] for k in ("amt", "left", "total")})
        games.append(clean)
    return {"state": code, "updated": updated, "games": games}

def validate_cache(code):
    target = ROOT / f"{code}.json"
    normalize_snapshot(json.loads(target.read_text(encoding="utf-8")), code)

if __name__ == "__main__":
    # Development checks must not fetch from the data provider.
    # Scheduled runs refresh daily; manual runs are reserved for recovery.
    offline = os.environ.get("GITHUB_EVENT_NAME") in ("pull_request", "push")
    if offline:
        print("Validating existing local snapshots (no network requests)")
    failures = []
    for code in STATES:
        try:
            if offline:
                validate_cache(code)
            else:
                refresh(code)
            print(f"{code}: OK")
        except Exception as exc:
            failures.append(code)
            print(f"{code}: {exc}")
    if failures:
        print("Failed states:", ", ".join(failures))
        missing = [code for code in STATES if not (ROOT / f'{code}.json').is_file()]
        if missing:
            print('Missing snapshots:', ', '.join(missing))
        if missing or offline or len(failures) == len(STATES):
            raise SystemExit(1)
