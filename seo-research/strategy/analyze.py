"""Phase 1-5: consolidate Keyword Planner exports, classify intent, score relevance/opportunity and cluster.
Measured data = Keyword Planner fields. Everything else (intent, relevance, feasibility, clusters) is analyst classification by documented rules."""
import csv, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "seed"))
SEED = json.load(open(os.path.join(ROOT, "seed", "seed_build.json")))

SOURCES = []  # (path, group label, location, language, date)
for f in sorted(glob.glob(os.path.join(ROOT, "kp-exports", "kp-*.csv"))):
    SOURCES.append((f, os.path.basename(f)[3:-4], "United States", "English", "2026-11-27", "Discover new keywords (idea export)"))
SOURCES.append((os.path.join(ROOT, "seed", "kp-seed-historical-2026-11-28.csv"), "seed-historical", "United States", "All languages", "2026-11-28", "Get search volume (plan historical metrics)"))

def clean(k):
    k = k.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').lower()
    return re.sub(r"\s+", " ", k).strip()
def num(v):
    try: return float(v)
    except (TypeError, ValueError): return None

# ---------------- Phase 1: consolidation ----------------
rows, raw_count = {}, 0
for path, label, loc, lang, date, tool in SOURCES:
    data = list(csv.reader(open(path, encoding="utf-8")))
    hi = next(i for i, x in enumerate(data) if x and x[0] == "Keyword"); hdr = data[hi]
    for x in data[hi + 1:]:
        if not x or not x[0]: continue
        raw_count += 1
        d = dict(zip(hdr, x)); k = clean(d["Keyword"])
        m = dict(vol=num(d.get("Avg. monthly searches")), m3=d.get("Three month change", ""), yoy=d.get("YoY change", ""), comp=d.get("Competition", ""),
                 idx=d.get("Competition (indexed value)", ""), low=num(d.get("Top of page bid (low range)")), high=num(d.get("Top of page bid (high range)")),
                 months=[d.get(h, "") for h in hdr if h.startswith("Searches:")], loc=loc, lang=lang, date=date, tool=tool, file=os.path.basename(path))
        r = rows.setdefault(k, dict(keyword=k, sources=[], metrics={}))
        if label not in r["sources"]: r["sources"].append(label)
        r["metrics"].setdefault(label, m)

def pick_metrics(r):
    """Primary metrics: English idea export first (requested language), else the seed historical plan."""
    for label in r["sources"]:
        if label != "seed-historical": return label, r["metrics"][label]
    return "seed-historical", r["metrics"]["seed-historical"]

from rules import *  # noqa: F401,F403 - shared rules (stem, IRRELEVANT, CLUSTERS, intent_of, scoring tables)

seed_by_kw = {s["keyword"]: s for s in SEED["master"]}
VOCAB = set(VOCAB_EXTRA)
for s in SEED["master"]: VOCAB.update(re.findall(r"[a-z0-9&'-]+", s["keyword"]))
for w in US_STATES.split("|") + US_CITIES.split("|"): VOCAB.update(w.split())
out = []
for k, r in rows.items():
    label, m = pick_metrics(r)
    vol = m["vol"]
    brand = bool(re.search(COMPETITOR_BRANDS, k))
    irr = next((why for pat, why in IRRELEVANT if re.search(pat, k)), "")
    if not irr and not re.search(COMPETITOR_BRANDS, k):
        unknown = [w for w in re.findall(r"[a-z0-9&'-]+", k) if w not in VOCAB and not re.search(rf"^({US_STATES}|{US_CITIES})$", w) and not re.search(INDUSTRY, w)]
        if unknown: irr = "Contains terms outside OneFulfillCenter's services, or a company name - review (" + ", ".join(unknown[:3]) + ")"
    geo = geo_of(k)
    cluster = next((c for c, pat in CLUSTERS if re.search(pat, k)), "")
    relevant_topic = cluster != ""
    if brand: cluster = "Competitor brands"
    elif irr: cluster = "Off-topic"
    elif cluster in ("", "Core 3PL", "Ecommerce fulfillment", "Warehousing", "B2B fulfillment") and re.search(INDUSTRY, k) and re.search(r"fulfil|3pl|warehous|logistic|prep|distribution", k):
        cluster = "Industry-specific fulfillment"
    elif geo and geo != "US-wide" and cluster not in ("Software and technology", "Cost and pricing"):
        cluster = "Geographic fulfillment"
    elif cluster == "":
        cluster = "Off-topic"; irr = irr or "No service theme found"
    intent, sec, note = intent_of(k, geo, brand, cluster)
    if re.search(r"fnsku", k) and not re.search(r"service|company|prep", k):
        intent, sec, note = "Informational", "Commercial investigation", "Mostly sellers learning to create/print FNSKU labels themselves"
    if re.search(r"\bfba\b.*\bfbm\b|\bfbm\b.*\bfba\b", k): intent, sec, note = "Comparison", "Informational", "Sellers comparing Amazon fulfillment models"
    if re.search(r"amazon fba wholesale|fba wholesale", k):
        cluster, irr = "Off-topic", "Amazon wholesale sourcing (business model), not a logistics service"
    if intent == "Informational" and cluster not in ("Off-topic", "Competitor brands", "Software and technology", "Cost and pricing"):
        topic = cluster; cluster = "Informational logistics topics"
    else:
        topic = cluster
    rel, feas, conv = CLUSTER_BASE[cluster]
    s = seed_by_kw.get(k)
    if s and cluster not in ("Off-topic",): rel = s["relevance"]
    if cluster == "Geographic fulfillment" and re.search(r"florida|orlando|kissimmee", k): rel = max(rel, 9)
    ci = INTENT_SCORE[intent]
    if m["high"] and m["high"] >= 40 and ci >= 7: ci = min(10, ci + 1)
    sd = DEMAND(vol)
    rf = feas + (2 if (vol or 0) <= 50 else 0) - (1 if (vol or 0) >= 5000 else 0) + (1 if len(k.split()) >= 4 else 0)
    rf = max(1, min(10, rf))
    cp = CONV_INTENT[intent] + (1 if cluster in ("Amazon FBA replenishment", "Amazon FBA preparation", "Inventory storage") and intent != "Informational" else 0)
    cp = min(10, cp)
    score = round(.25 * rel + .25 * ci + .20 * sd + .20 * rf + .10 * cp, 2)
    if cluster in ("Off-topic", "Competitor brands", "Software and technology"): tier = "Do not target" if cluster == "Off-topic" else "Separate list"
    elif intent == "Informational": tier = "Tier 4 - Informational"
    elif score >= 7.5 and sd >= 6: tier = "Tier 1 - High-priority commercial"
    elif score >= 7.0: tier = "Tier 2 - Strong supporting"
    else: tier = "Tier 3 - Long-tail / low demand"
    out.append(dict(
        keyword=k, near_dup_key=stem(k), sources=";".join(r["sources"]), metric_source=label, location=m["loc"], language=m["lang"], research_date=m["date"], tool=m["tool"],
        vol=int(vol) if vol is not None else None, volume=BUCKET(vol), m3=m["m3"] or "", yoy=m["yoy"] or "", comp=m["comp"] or "", idx=m["idx"] or "",
        bid_low=m["low"], bid_high=m["high"], months="|".join(m["months"]),
        seed_vol=(int(r["metrics"]["seed-historical"]["vol"]) if "seed-historical" in r["metrics"] and r["metrics"]["seed-historical"]["vol"] is not None else None),
        multi_export=len([x for x in r["sources"] if x != "seed-historical"]) > 1, is_seed=k in seed_by_kw,
        cluster=cluster, topic=topic, geo=geo, intent=intent, intent2=sec, intent_note=note, irrelevant=irr if cluster == "Off-topic" else "",
        relevance=rel, commercial=ci, demand=sd, feasibility=rf, conversion=cp, score=score, tier=tier,
        missing=", ".join(n for n, v in [("volume", vol), ("competition", m["comp"]), ("bids", m["high"])] if v in (None, "")),
    ))

# near-duplicate groups
grp = defaultdict(list)
for o in out: grp[o["near_dup_key"]].append(o)
for g in grp.values():
    g.sort(key=lambda o: (-(o["vol"] or 0), len(o["keyword"])))
    for i, o in enumerate(g):
        o["near_dup_of"] = g[0]["keyword"] if i else ""
        o["near_dup_count"] = len(g)

json.dump(dict(raw_count=raw_count, sources=[(os.path.basename(p), l, loc, lang, d, t) for p, l, loc, lang, d, t in SOURCES], keywords=out),
          open(os.path.join(ROOT, "strategy", "master.json"), "w"))
from collections import Counter
print("raw rows", raw_count, "unique", len(out))
print(Counter(o["cluster"] for o in out).most_common())
print(Counter(o["tier"] for o in out).most_common())
print(Counter(o["intent"] for o in out).most_common())
