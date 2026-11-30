"""Automated Keyword Planner collection through the Google Ads API (KeywordPlanIdeaService.GenerateKeywordIdeas).

NOT RUN YET: this account has no Google Ads API developer token, so the 2027 data was collected through the Keyword
Planner interface instead. Once credentials exist, this script writes a new research run in exactly the same format
as the CSV imports, so build_2027.py picks it up with no other change.

Required environment variables:
  GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET, GOOGLE_ADS_REFRESH_TOKEN,
  GOOGLE_ADS_CUSTOMER_ID (account to query, digits only), optional GOOGLE_ADS_LOGIN_CUSTOMER_ID (manager account).
Usage:
  python3 seo-research/2027/kp_api_collect.py --name "2027 refresh" --seeds "3pl pricing, 3pl for small business" [--seeds-file seeds.txt]
Targeting is fixed for comparability: United States (geoTargetConstants/2840), English (languageConstants/1000), Google Search.
Each request takes at most 10 seeds (Keyword Planner's limit); pages are followed via nextPageToken; 429/5xx responses
are retried with exponential backoff; a failed batch is recorded in the run's errors (never silently skipped)."""
import argparse, json, os, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "lib"))
from kp_csv import clean_kw, volume_type  # noqa: E402

API = "https://googleads.googleapis.com/v21"
COMP = {"LOW": "Low", "MEDIUM": "Medium", "HIGH": "High", "UNSPECIFIED": "", "UNKNOWN": ""}
MONTH = {m: i + 1 for i, m in enumerate("JANUARY FEBRUARY MARCH APRIL MAY JUNE JULY AUGUST SEPTEMBER OCTOBER NOVEMBER DECEMBER".split())}


def env(k, required=True):
    v = os.environ.get(k, "").strip()
    if required and not v: sys.exit(f"Missing {k}. See the docstring at the top of this file.")
    return v


def access_token():
    data = urllib.parse.urlencode(dict(client_id=env("GOOGLE_ADS_CLIENT_ID"), client_secret=env("GOOGLE_ADS_CLIENT_SECRET"),
                                       refresh_token=env("GOOGLE_ADS_REFRESH_TOKEN"), grant_type="refresh_token")).encode()
    with urllib.request.urlopen(urllib.request.Request("https://oauth2.googleapis.com/token", data=data), timeout=30) as r:
        return json.load(r)["access_token"]


def call(token, body, retries=6):
    cid = env("GOOGLE_ADS_CUSTOMER_ID").replace("-", "")
    headers = {"Authorization": f"Bearer {token}", "developer-token": env("GOOGLE_ADS_DEVELOPER_TOKEN"), "content-type": "application/json"}
    if env("GOOGLE_ADS_LOGIN_CUSTOMER_ID", False): headers["login-customer-id"] = env("GOOGLE_ADS_LOGIN_CUSTOMER_ID", False).replace("-", "")
    req = urllib.request.Request(f"{API}/customers/{cid}:generateKeywordIdeas", data=json.dumps(body).encode(), headers=headers, method="POST")
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:500]
            if e.code in (429, 500, 502, 503, 504) and attempt < retries - 1:
                wait = min(120, 2 ** attempt * 5); print(f"  HTTP {e.code}, retrying in {wait}s"); time.sleep(wait); continue
            raise RuntimeError(f"HTTP {e.code}: {msg}")
        except urllib.error.URLError as e:
            if attempt < retries - 1: time.sleep(2 ** attempt * 5); continue
            raise RuntimeError(str(e))


def micros(v): return None if v in (None, "") else round(int(v) / 1_000_000, 2)


def row(result, batch):
    m = result.get("keywordIdeaMetrics", {}) or {}
    months = {f"{x['year']}-{MONTH[x['month']]:02d}": (int(x["monthlySearches"]) if x.get("monthlySearches") is not None else None) for x in m.get("monthlySearchVolumes", []) if x.get("month") in MONTH}
    avg = m.get("avgMonthlySearches")
    return dict(keyword=clean_kw(result["text"]), currency="USD", avg=None if avg is None else int(avg), m3="", yoy="", comp=COMP.get(m.get("competition", ""), ""),
                comp_idx=None if m.get("competitionIndex") is None else int(m["competitionIndex"]), bid_low=micros(m.get("lowTopOfPageBidMicros")),
                bid_high=micros(m.get("highTopOfPageBidMicros")), months=months, source_file="google-ads-api", export=f"api-batch-{batch}", also_in=[])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", required=True); ap.add_argument("--seeds", default=""); ap.add_argument("--seeds-file")
    a = ap.parse_args()
    seeds = [clean_kw(x) for x in a.seeds.split(",") if x.strip()]
    if a.seeds_file: seeds += [clean_kw(l) for l in open(a.seeds_file) if l.strip()]
    seeds = list(dict.fromkeys(seeds))
    if not seeds: sys.exit("No seeds given")
    token = access_token()
    rows, seen, errors = [], set(), []
    for b in range(0, len(seeds), 10):
        batch = seeds[b:b + 10]; page = None
        print(f"batch {b // 10 + 1}: {', '.join(batch)}")
        while True:
            body = {"language": "languageConstants/1000", "geoTargetConstants": ["geoTargetConstants/2840"], "keywordPlanNetwork": "GOOGLE_SEARCH",
                    "includeAdultKeywords": False, "keywordSeed": {"keywords": batch}, "pageSize": 1000}
            if page: body["pageToken"] = page
            try:
                res = call(token, body)
            except RuntimeError as e:
                errors.append(f"Seeds [{', '.join(batch)}]: {e}"); print("  FAILED:", e); break
            for r in res.get("results", []):
                x = row(r, b // 10 + 1)
                if x["keyword"] not in seen: seen.add(x["keyword"]); rows.append(x)
            page = res.get("nextPageToken")
            if not page: break
            time.sleep(1)  # stay well inside the basic-access quota
    date = datetime.now(timezone.utc).date().isoformat()
    rid = f"run-{date}-api-" + "".join(c if c.isalnum() else "-" for c in a.name.lower())[:30].strip("-")
    out = os.path.join(ROOT, "runs", rid)
    if os.path.exists(out): sys.exit(f"{rid} exists - runs are never overwritten; use another --name")
    os.makedirs(out)
    meta = dict(id=rid, name=a.name, collected=date, created_at=datetime.now(timezone.utc).isoformat(timespec="seconds"), period="Last 12 months (API default)",
                location="United States", language="English", network="Google Search", currency="USD", source="Google Keyword Planner", method="Google Ads API GenerateKeywordIdeas",
                volume_type=volume_type(rows), seeds=seeds, files=[dict(file="google-ads-api", export=f"api-batch-{i + 1}", rows=0, seeds=seeds[i * 10:i * 10 + 10]) for i in range((len(seeds) + 9) // 10)],
                counts=dict(raw_rows=len(rows), unique_keywords=len(rows)), errors=errors, status="completed with errors" if errors else "completed",
                notes="3-month and YoY change are not returned by this API call; they stay empty.")
    json.dump(meta, open(os.path.join(out, "meta.json"), "w"), indent=1); json.dump(rows, open(os.path.join(out, "rows.json"), "w"))
    print(f"saved {rid}: {len(rows)} keywords, {len(errors)} failed batches. Now run: python3 seo-research/2027/build_2027.py")


if __name__ == "__main__":
    main()
