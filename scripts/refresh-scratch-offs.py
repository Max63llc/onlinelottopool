import json
import pathlib
import urllib.request
import datetime
import math

STATES = "az ar ca ct fl ga il ks la md ma mi mn mo nj nm ny nc oh ok sc tx va wa dc".split()
ROOT = pathlib.Path("scratch-offs/data")
ROOT.mkdir(parents=True, exist_ok=True)

def numeric(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)

def refresh(code):
    url = f"https://www.smartscratcherapp.com/data/games/{code}.json"
    req = urllib.request.Request(url, headers={"User-Agent": "OnlineLottoPool daily public data cache"})
    with urllib.request.urlopen(req, timeout=30) as response:
        raw = json.loads(response.read(5_000_001))
    updated = raw["updated"]
    datetime.date.fromisoformat(updated)
    if not isinstance(raw["games"], list) or not raw["games"]:
        raise ValueError("Missing games")
    games = []
    for game in raw["games"]:
        if not isinstance(game.get("name"), str) or not numeric(game.get("cost")):
            raise ValueError("Invalid game")
        clean = {k: game[k] for k in ("n", "name", "cost", "odds", "ended_shipping") if k in game}
        clean["prizes"] = []
        for p in game["prizes"]:
            if not all(numeric(p.get(k)) for k in ("amt", "left", "total")):
                raise ValueError("Invalid prize")
            if not 0 <= p["left"] <= p["total"]:
                raise ValueError("Invalid prize count")
            clean["prizes"].append({k:p[k] for k in ("amt", "left", "total")})
        games.append(clean)
    target = ROOT / f"{code}.json"
    if target.exists() and json.loads(target.read_text())["updated"] > updated:
        raise ValueError("Older snapshot")
    target.write_text(json.dumps({"state":code,"updated":updated,"games":games}, ensure_ascii=False, allow_nan=False, separators=(",",":"))+"\n", encoding="utf-8")

if __name__ == "__main__":
    failures = []
    for code in STATES:
        try:
            refresh(code)
            print(f"{code}: OK")
        except Exception as exc:
            failures.append(code)
            print(f"{code}: {exc}")
    if failures:
        print("Failed states:", ", ".join(failures))
        if len(failures) == len(STATES):
            raise SystemExit(1)
