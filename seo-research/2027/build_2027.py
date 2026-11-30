"""2027 keyword research build: consolidates every research run, classifies, scores, maps, finds gaps, builds pillars
and the 2027 editorial calendar, then writes the dashboard data and an Excel workbook.

Measured data  = Google Keyword Planner fields from the run snapshots (seo-research/runs/*), the Google page-1 snapshot
                 (research/serp.jsonl) and competitor websites as fetched.
Analyst output = intent, funnel, category, clusters, scores, page mapping, gaps and the content plan (rules below).
Not available  = organic keyword difficulty, ranking positions, traffic, Search Console. Those fields stay null and
                 every score that would use them is marked provisional.

Run:  python3 seo-research/2027/build_2027.py"""
import json, os, re, sys, math, glob
from collections import Counter, defaultdict
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); REPO = os.path.dirname(ROOT)
sys.path.insert(0, os.path.join(ROOT, "strategy")); sys.path.insert(0, HERE)
import rules as R  # noqa: E402  (shared with strategy/analyze.py)
from seeds_2027 import CATEGORIES  # noqa: E402
from blog_topics import T as TOPICS, FORMAT  # noqa: E402

TODAY = date.today().isoformat()
DB = os.path.join(ROOT, "db"); os.makedirs(DB, exist_ok=True)
PUB = os.path.join(REPO, "public", "seo-dashboard")

# ------------------------------------------------------------------ runs
RUNS = []
for d in sorted(glob.glob(os.path.join(ROOT, "runs", "*", "meta.json"))):
    meta = json.load(open(d)); meta["_rows"] = json.load(open(os.path.join(os.path.dirname(d), "rows.json")))
    RUNS.append(meta)
RUNS.sort(key=lambda m: (m["collected"], m["created_at"]))
RUN_IDX = {m["id"]: i for i, m in enumerate(RUNS)}
SEEDS_OF_EXPORT = {}
for m in RUNS:
    for f in m["files"]:
        SEEDS_OF_EXPORT[(m["id"], f["export"])] = f.get("seeds", [])


def rank_run(m):  # which run's metrics are "current": English + rounded + newest wins
    return (m["language"] == "English", m["volume_type"] == "rounded", m["collected"], m["created_at"])


HIST = defaultdict(list)  # keyword -> [(run meta, row)]
for m in RUNS:
    for r in m["_rows"]:
        HIST[r["keyword"]].append((m, r))

# ------------------------------------------------------------------ classification (rules.py + 2027 additions)
SEED = json.load(open(os.path.join(ROOT, "seed", "seed_build.json")))
seed_by_kw = {s["keyword"]: s for s in SEED["master"]}
SHIPPING = r"\b(shipping|shipment|shipments|ship|freight|ltl|ftl|truckload|last ?-?mile|parcel|carriers?|courier|postage|rate shopping|drayage|dim weight|dimensional weight)\b"
INVOPS = r"inventory (tracking|management|control|accuracy|visibility|replenishment|planning|optimization|turnover|counts?|audit)|cycle count|stock control|stock tracking|barcode inventory|rfid|real ?-?time inventory|warehouse (picking|automation|order management|robotics|efficiency|optimization|layout)|multi ?-?warehouse|distributed (warehous|inventory)|safety stock|reorder point|carrying cost|holding cost"
CLUSTERS = list(R.CLUSTERS)
CLUSTERS.insert(1, ("Inventory and warehouse operations", INVOPS))  # after software, before cost
CLUSTERS.insert([c for c, _ in CLUSTERS].index("B2B fulfillment"), ("Shipping and logistics", SHIPPING))  # before B2B so LTL/freight lands here
BASE = dict(R.CLUSTER_BASE)
BASE["Shipping and logistics"] = (6, 4, 6)          # OFC ships orders and arranges LTL; dedicated page currently redirects
CARRIER = r"\b(ltl|ftl|freight|truckload|trucking|truck|carriers?|courier|haul\w*|drayage)\b.*\b(compan(y|ies)|services?|carriers?|providers?|brokers?|quotes?|rates?|near me)\b|\b(trucking|freight) (compan|broker)"
BASE["Inventory and warehouse operations"] = (6, 5, 5)
VOCAB = set(R.VOCAB_EXTRA)
for s in SEED["master"]: VOCAB.update(re.findall(r"[a-z0-9&'-]+", s["keyword"]))
for v in CATEGORIES.values():
    for s in v: VOCAB.update(re.findall(r"[a-z0-9&'-]+", s.lower()))
for w in R.US_STATES.split("|") + R.US_CITIES.split("|"): VOCAB.update(w.split())
VOCAB.update("""freight truckload carrier carriers courier parcel postage drayage dimensional dim weight rate shopping automation automated automate robotics robot robots
rfid barcode barcodes scanning scanner tracking tracker visibility accuracy accurate optimization optimize optimizing efficiency efficient layout cycle count counts audit
planning forecasting forecast turnover reorder point safety stock carrying holding formula calculator estimator estimate quote quotes truck trucking ltl ftl mile last
expedited ground express overnight priority economy standard surcharge surcharges accessorial residential zone zones dim divisor label labels printing print rules
receiving putaway put away inbound outbound asn wave batch zone piece path picking pick slotting dock docks yard loading unloading consolidation deconsolidation
multi distributed split network networks nodes regional strategy strategies methods method techniques metrics kpi kpis examples example types type process steps
apparel garment footwear shoe shoes jewelry supplement supplements nutraceutical nutraceuticals vitamin vitamins electronics electronic furniture decor bulky heavy oversized
small medium enterprise growing brands startup startups manufacturers distributors wholesalers importers exporters sellers merchants stores marketplace marketplaces
fbm fba merchant fulfilled seller awd mcf fnsku asin removal restock restocking capacity limits aged long term storage fees fee prep requirements polybag polybagging
alternatives alternative compare comparison compared versus better pros cons checklist scorecard questions rfp outsource outsourced outsourcing insource in-house house
cost-effective affordable cheapest cheap low lower reduce reducing reduction save saving savings hidden models model structure per order pallet pallets cubic foot feet
omnichannel multichannel omni channel cross-border domestic nationwide coast replenishment replenish restocking chargebacks chargeback routing compliance otif vendor
less than transportation transport final first average flow easy options using way calculate calculating list keep keeping full load lastmile dropship drop starting beginners
check selling sell up setting basic world 10 100 2021 2022 2023 2024 2025 2026 2027 individual advanced simple smart create through means manufacturing cloud tool tools data
mobile rf asrs robotic shuttle voice automatic database serial software
""".split())

COMMERCIAL_I = ("Transactional", "Commercial investigation", "Local", "Comparison")


def classify(k, n, bh):
    brand = bool(re.search(R.COMPETITOR_BRANDS, k))
    irr = next((why for pat, why in R.IRRELEVANT if re.search(pat, k)), "")
    if not irr and not brand:
        unknown = [w for w in re.findall(r"[a-z0-9&'-]+", k) if w not in VOCAB and not re.search(rf"^({R.US_STATES}|{R.US_CITIES})$", w) and not re.search(R.INDUSTRY, w)]
        if unknown: irr = "Contains terms outside OneFulfillCenter's services, or a company name - review (" + ", ".join(unknown[:3]) + ")"
    geo = R.geo_of(k)
    cluster = next((c for c, pat in CLUSTERS if re.search(pat, k)), "")
    if brand: cluster = "Competitor brands"
    elif irr: cluster = "Off-topic"
    elif cluster in ("", "Core 3PL", "Ecommerce fulfillment", "Warehousing", "B2B fulfillment") and re.search(R.INDUSTRY, k) and re.search(r"fulfil|3pl|warehous|logistic|prep|distribution", k):
        cluster = "Industry-specific fulfillment"
    elif geo and geo != "US-wide" and cluster not in ("Software and technology", "Cost and pricing", "Shipping and logistics"):
        cluster = "Geographic fulfillment"
    elif cluster == "":
        cluster, irr = "Off-topic", irr or "No service theme found"
    intent, sec, note = R.intent_of(k, geo, brand, cluster)
    if re.search(r"fnsku", k) and not re.search(r"service|company|prep", k):
        intent, sec, note = "Informational", "Commercial investigation", "Mostly sellers learning to create/print FNSKU labels themselves"
    if re.search(r"\bfba\b.*\bfbm\b|\bfbm\b.*\bfba\b", k): intent, sec, note = "Comparison", "Informational", "Sellers comparing Amazon fulfillment models"
    if re.search(r"amazon fba wholesale|fba wholesale", k): cluster, irr = "Off-topic", "Amazon wholesale sourcing (business model), not a logistics service"
    if cluster == "Shipping and logistics" and re.search(r"\b(usps|ups|fedex|dhl|tracking|track|package|stamps?|post office|best buy|poshmark|fanatics|grocery|pickup|curbside)\b", k) and not re.search(r"fulfil|3pl|ecommerce|business|freight", k):
        cluster, irr = "Off-topic", "Consumer shipping / carrier lookup - not a 3PL buyer"
    topic = cluster
    if intent == "Informational" and cluster not in ("Off-topic", "Competitor brands", "Software and technology", "Cost and pricing"):
        topic = cluster  # keep the service theme as topic; the 2027 model keeps informational keywords in their own pillar
    rel = BASE[cluster][0]
    s = seed_by_kw.get(k)
    if s and cluster != "Off-topic": rel = s["relevance"]
    if cluster == "Shipping and logistics" and re.search(CARRIER, k) and not re.search(r"fulfil|3pl|warehous|ecommerce", k):
        rel, note = 3, "Freight-carrier buyer: OneFulfillCenter arranges LTL/FTL for B2B orders but is not a carrier"
    if cluster == "Geographic fulfillment" and re.search(r"florida|orlando|kissimmee", k): rel = max(rel, 9)
    return dict(cluster=cluster, topic=topic, geo=geo, intent_raw=intent, intent2=sec, note=note, irr=irr if cluster == "Off-topic" else "", rel=rel, brand=brand)


CAT_OF = {
 "Core 3PL": "3PL and third-party logistics", "Geographic fulfillment": "3PL and third-party logistics",
 "Amazon FBA preparation": "Amazon FBA and FBM", "Amazon FBA replenishment": "Amazon FBA and FBM",
 "Ecommerce fulfillment": "Ecommerce fulfillment", "Pick and pack": "Ecommerce fulfillment", "Subscription fulfillment": "Ecommerce fulfillment", "Kitting": "Ecommerce fulfillment",
 "Warehousing": "Warehousing and storage", "Inventory storage": "Warehousing and storage", "Cross docking": "Warehousing and storage",
 "Shipping and logistics": "Shipping and logistics",
 "Software and technology": "Warehouse management and technology", "Inventory and warehouse operations": "Warehouse management and technology",
 "Cost and pricing": "Fulfillment costs and pricing", "Industry-specific fulfillment": "Industry-specific fulfillment",
 "B2B fulfillment": "B2B, B2C and omnichannel", "Retail fulfillment": "B2B, B2C and omnichannel",
 "Returns management": "Returns and reverse logistics", "Reverse logistics": "Returns and reverse logistics",
 "Competitor brands": "Comparison and buying guides", "Off-topic": "Excluded",
}
CATS = list(CATEGORIES.keys()) + ["Returns and reverse logistics"]

# ---- keyword type (expansion patterns A-G) and 4-way intent + funnel
KT_RULES = [
 ("Geographic", None),
 ("Comparison", r"\b(vs|versus|compared?|comparison|alternatives?|difference|or (fba|fbm|3pl|in ?house|outsourc\w*))\b|which is better"),
 ("Question", r"^(what|how|why|when|which|who|is|are|does|do|can|should|will|where)\b|\?$|\b(meaning|definition|explained|examples?|guide|types of|benefits of)\b"),
 ("Business size", r"small business|startups?|growing (brands?|business)|enterprise|smb|shopify stores?|amazon sellers?|for (manufacturers|wholesalers|distributors|importers|brands|sellers)"),
 ("Industry", R.INDUSTRY),
 ("Commercial", r"\b(best|top|affordable|cheap|cost|costs|price|pricing|fees?|rates?|quote|services?|providers?|compan(y|ies)|solutions?|near me|hire|outsourc\w*)\b"),
 ("Operational", r"\b(reduc\w*|accuracy|optimi[sz]\w*|process|replenish\w*|automation|efficien\w*|tracking|returns management|order processing|best practices|strateg\w*)\b"),
]


def ktype(k, geo):
    for name, pat in KT_RULES:
        if name == "Geographic":
            if geo and geo != "US-wide": return name
            continue
        if re.search(pat, k): return name
    return "Head term" if len(k.split()) <= 2 else "Other long-tail"


def intent4(raw):
    return {"Comparison": "Commercial investigation", "Local": "Transactional"}.get(raw, raw)


def funnel(i4, raw):
    if i4 == "Informational": return "TOFU"
    if i4 == "Transactional": return "BOFU"
    return "MOFU"


# ---- 100-point model (brief weights). Keyword difficulty (25) is NOT available -> 0 points, flagged, provisional.
def vol_pts(n, vt):
    if n is None: return 0
    if vt == "bucketed": return {0: 0, 5: 1, 50: 5, 500: 12, 5000: 17, 50000: 20, 500000: 20}.get(int(n), 0)
    for lim, p in ((10000, 20), (5000, 19), (1000, 17), (500, 14), (200, 12), (100, 9), (50, 6), (20, 4), (10, 2)):
        if n >= lim: return p
    return 0


def intent_pts(raw, k):
    if raw == "Transactional" or raw == "Local": return 30
    if raw == "Comparison": return 26 if re.search(r"\b(best|top|alternatives?)\b", k) else 22
    if raw == "Commercial investigation": return 22
    if raw == "Informational": return 8
    return 4  # navigational


def conv_pts(fs, raw):
    return 1 if raw == "Navigational" else {"BOFU": 10, "MOFU": 6, "TOFU": 2}[fs]


def pclass(x):
    return "High" if x >= 80 else "Medium-high" if x >= 60 else "Medium" if x >= 40 else "Low" if x >= 20 else "Very low"


# ---- seed attribution for idea exports (Keyword Planner does not say which seed produced an idea)
def stems(s): return set(R.stem(s).split())


def closest_seed(k, seeds):
    if not seeds: return ""
    if k in seeds: return k
    ks = stems(k)
    best = max(seeds, key=lambda s: (len(ks & stems(s)) / (len(ks | stems(s)) or 1), -len(s)))
    return best if ks & stems(best) else seeds[0]


# ------------------------------------------------------------------ page mapping
PAGES = [  # key, name, url, primary (round-4 page map; URLs verified live 2026-11-27)
 ("HOME", "Homepage", "https://onefulfillcenter.com/", "3pl services"),
 ("ECOM", "Ecommerce Fulfillment", "https://onefulfillcenter.com/ecommerce-fulfillment/", "ecommerce fulfillment services"),
 ("B2B", "B2B Fulfillment", "https://onefulfillcenter.com/b2b-fulfillment/", "b2b fulfillment"),
 ("FBA", "Amazon FBA Prep", "https://onefulfillcenter.com/amazon-fba-prep/", "amazon fba prep services"),
 ("WH", "Warehousing", "https://onefulfillcenter.com/warehousing/", "warehousing services"),
 ("KIT", "Kitting", "https://onefulfillcenter.com/kitting/", "kitting services"),
 ("PP", "Pick & Pack", "https://onefulfillcenter.com/pick-and-pack/", "pick and pack services"),
 ("RL", "Reverse Logistics", "https://onefulfillcenter.com/reverse-logistics/", "reverse logistics services"),
 ("RM", "Returns Management", "https://onefulfillcenter.com/returns-management/", "returns processing"),
 ("XD", "Cross Docking", "https://onefulfillcenter.com/cross-docking/", "cross docking services"),
 ("IS", "Inventory Storage", "https://onefulfillcenter.com/inventory-storage/", "inventory storage"),
 ("SUB", "Subscription Fulfillment", "https://onefulfillcenter.com/subscription-fulfillment/", "subscription box fulfillment"),
 ("RET", "Retail Fulfillment", "https://onefulfillcenter.com/retail-fulfillment/", "retail fulfillment"),
]
SLUG = {"ECOM": "ecommerce-fulfillment", "B2B": "b2b-fulfillment", "FBA": "amazon-fba-prep", "WH": "warehousing", "KIT": "kitting", "PP": "pick-and-pack",
        "RL": "reverse-logistics", "RM": "returns-management", "XD": "cross-docking", "IS": "inventory-storage", "SUB": "subscription-fulfillment", "RET": "retail-fulfillment"}
PAGE_URL = {p[0]: p[2] for p in PAGES}; PAGE_NAME = {p[0]: p[1] for p in PAGES}
PAGE_NAME.update({"NEW-REPL": "NEW: Amazon FBA Replenishment & Storage", "NEW-PRICE": "NEW: 3PL Pricing", "NEW-IND": "NEW: Industry pages (validate)",
                  "NEW-LOC": "NEW: Locations (verified facilities only)", "NEW-SHIP": "NEW: Shipping & carrier rates (current URL redirects)",
                  "NEW-SHOP": "NEW: Shopify Fulfillment", "NEW-SMB": "NEW: 3PL for Small Business", "NEW-EDI": "NEW: EDI & Retail Compliance Fulfillment",
                  "BLOG": "Blog", "SUPPORT": "Supporting content only", "COMPARE": "Comparison / alternatives page", "NONE": "Do not target"})
CLUSTER_PAGE = {"Core 3PL": "HOME", "Ecommerce fulfillment": "ECOM", "B2B fulfillment": "B2B", "Amazon FBA preparation": "FBA", "Warehousing": "WH", "Kitting": "KIT",
                "Pick and pack": "PP", "Reverse logistics": "RL", "Returns management": "RM", "Cross docking": "XD", "Inventory storage": "IS", "Subscription fulfillment": "SUB",
                "Retail fulfillment": "RET", "Amazon FBA replenishment": "NEW-REPL", "Cost and pricing": "NEW-PRICE", "Industry-specific fulfillment": "NEW-IND",
                "Geographic fulfillment": "NEW-LOC", "Shipping and logistics": "NEW-SHIP", "Inventory and warehouse operations": "WH",
                "Software and technology": "SUPPORT", "Competitor brands": "COMPARE", "Off-topic": "NONE"}
OVERRIDE = [(r"shopify", "NEW-SHOP"), (r"small business|startups?", "NEW-SMB"), (r"\bedi\b|routing guide", "NEW-EDI"), (r"alternatives?|competitors?", "COMPARE")]


def page_of(k, c, i4):
    if c["cluster"] == "Off-topic": return "NONE"
    if i4 != "Informational":
        for pat, key in OVERRIDE:
            if re.search(pat, k) and c["cluster"] not in ("Software and technology",): return key
        return CLUSTER_PAGE.get(c["cluster"], "NONE")
    return "BLOG"


# OFC page text (for the long-tail coverage check): service landing copy from the codebase
LAND = open(os.path.join(REPO, "src", "data", "serviceLandings.ts"), encoding="utf-8").read()
PAGE_TEXT = {}
for key, slug in SLUG.items():
    i = LAND.find(f'slug: "{slug}"'); j = LAND.find("slug: ", i + 10)
    PAGE_TEXT[key] = re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", LAND[i:j if j > 0 else None].lower()))
HOME_SRC = " ".join(open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(REPO, "src", "components", "homes", "**", "*.tsx"), recursive=True))
PAGE_TEXT["HOME"] = re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", re.sub(r"<[^>]+>|className=\"[^\"]*\"", " ", HOME_SRC.lower())))
STOP = {"for", "in", "the", "a", "an", "of", "and", "&", "to", "on", "with", "near", "me", "best", "top", "us", "usa", "what", "is", "how", "does", "do", "are", "vs"}


def covered(k, key):
    txt = PAGE_TEXT.get(key)
    if not txt: return None
    words = [w for w in re.findall(r"[a-z0-9]+", k) if w not in STOP]
    tstems = set(R.stem(txt).split()) if not hasattr(covered, "_c") or key not in covered._c else covered._c[key]
    covered.__dict__.setdefault("_c", {})[key] = tstems
    return all(R.stem(w) in tstems or w in txt for w in words)


# ------------------------------------------------------------------ consolidate + score every keyword
OVR = json.load(open(os.path.join(DB, "keyword-overrides.json"))) if os.path.exists(os.path.join(DB, "keyword-overrides.json")) else {}
K = []
for k, hist in HIST.items():
    m, r = max(hist, key=lambda mr: rank_run(mr[0]))
    n, vt = r["avg"], m["volume_type"]
    c = classify(k, n, r["bid_high"])
    raw = c["intent_raw"]; i4 = intent4(raw); fs = funnel(i4, raw)
    kt = ktype(k, c["geo"])
    cat = CAT_OF.get(c["topic"] if c["cluster"] != "Off-topic" else "Off-topic", "Excluded")
    if (raw == "Comparison" or kt == "Comparison") and c["cluster"] not in ("Off-topic", "Software and technology", "Shipping and logistics"): cat = "Comparison and buying guides"
    if k in OVR and OVR[k].get("category"): cat = OVR[k]["category"]
    excluded = c["cluster"] == "Off-topic"
    validated = not excluded and c["cluster"] != "Competitor brands" and n is not None
    p_ip, p_vol, p_rel = intent_pts(raw, k), vol_pts(n, vt), round(c["rel"] * 1.5, 1)
    p_conv = conv_pts(fs, raw)
    raw_score = 0 if excluded else round(p_ip + p_vol + p_rel + p_conv, 1)
    prov = 0 if excluded else round(raw_score / 75 * 100, 1)  # scaled to the 75 points that could be scored
    prio = "Excluded" if excluded else ("Separate list" if c["cluster"] in ("Competitor brands",) else pclass(prov))
    if c["cluster"] == "Software and technology" and prio in ("High", "Medium-high"): prio = "Medium"  # different audience (software buyers)
    words = len(k.split())
    longtail = validated and words >= 3 and (n is not None and (n <= 1000 if vt == "rounded" else n <= 500))
    pg = page_of(k, c, i4)
    seeds_e = SEEDS_OF_EXPORT.get((m["id"], r.get("export", "")), [])
    sd = k if m["id"].endswith("seed-plan") else closest_seed(k, seeds_e)
    months = [r["months"][mk] for mk in sorted(r["months"])] if r.get("months") else []
    hist_rows = sorted(((RUN_IDX[mm["id"]], rr["avg"]) for mm, rr in hist), key=lambda x: x[0])
    K.append(dict(
        k=k, n=n, vt="r" if vt == "rounded" else "b", v=(f"{n:,}" if vt == "rounded" and n is not None else R.BUCKET(n)),
        m3=r["m3"], yoy=r["yoy"], c=r["comp"], ci=r["comp_idx"], bl=r["bid_low"], bh=r["bid_high"], cur=r.get("currency", "USD"),
        mo=months if any(x is not None for x in months) else [], ru=RUN_IDX[m["id"]], h=[list(x) for x in hist_rows] if len(hist_rows) > 1 else [],
        cat=cat, cl=c["cluster"], i=i4, ir=raw, i2=c["intent2"], fs=fs, kt=kt, sd=sd, geo=c["geo"],
        s=raw_score, sp=prov, pr=prio, sc=[p_ip, None, p_vol, p_rel, p_conv],
        p=pg, pn=PAGE_NAME.get(pg, pg), u=PAGE_URL.get(pg, ""), x=c["irr"], note=c["note"],
        val=validated, lt=longtail, src=sorted({rr.get("export", "") for _, rr in hist}),
    ))
BY = {o["k"]: o for o in K}
print("keywords", len(K), Counter(o["pr"] for o in K).most_common())

# ------------------------------------------------------------------ geo: only where OFC has a verified/claimed facility
VERIFIED = r"florida|orlando|kissimmee"; CLAIMED = r"los angeles|\bla\b|dallas|dfw|fort worth|chicago|atlanta|newark|new jersey|california|texas|illinois|georgia"
for o in K:
    if (o["kt"] == "Geographic" or o["geo"] == "Near me") and o["val"]:
        o["geo_status"] = ("Verified facility (Kissimmee, FL)" if re.search(VERIFIED, o["k"]) else "Claimed superhub - verify before a page" if re.search(CLAIMED, o["k"])
                           else "Needs Google Business Profile at a real facility" if "near me" in o["k"] else "No known facility - do not target")
        if o["geo_status"].startswith("No known") and o["pr"] not in ("Excluded",): o["pr"] = "Very low"
        elif not o["geo_status"].startswith("Verified") and o["pr"] in ("High", "Medium-high"): o["pr"] = "Medium"  # capped until a facility / GBP is confirmed

# ------------------------------------------------------------------ seeds DB (editable store) + computed status
SEED_DB = os.path.join(DB, "seeds.json")
if not os.path.exists(SEED_DB):
    recs, seen = [], {}
    def add(kw, cat, src):
        kw = kw.strip().lower()
        if kw in seen: seen[kw]["sources"].append(src) if src not in seen[kw]["sources"] else None; return
        rec = dict(id=f"s{len(recs)+1:04d}", keyword=kw, category=cat, status="", sources=[src], notes="", created=TODAY, updated=TODAY)
        recs.append(rec); seen[kw] = rec
    for cat, lst in CATEGORIES.items():
        for s in lst: add(s, cat, "2027 brief")
    for m in RUNS:
        if m["id"].endswith("service-ideas"):
            for f in m["files"]:
                for s in f["seeds"]: add(s, "", "Round 1 idea search")
    for s in SEED["master"]: add(s["keyword"], "", "Round 3 seed database")
    for rec in recs:
        if not rec["category"]:
            o = BY.get(rec["keyword"])
            rec["category"] = o["cat"] if o and o["cat"] != "Excluded" else "Unassigned"
    json.dump(recs, open(SEED_DB, "w"), indent=1)
SEEDS = json.load(open(SEED_DB))
ideas_per_seed = Counter(o["sd"] for o in K if o["val"])
for s in SEEDS:
    o = BY.get(s["keyword"])
    s["metrics"] = dict(n=o["n"], v=o["v"], c=o["c"], bh=o["bh"], runs=sorted({RUNS[x[0]]["id"] for x in (o["h"] or [[o["ru"], o["n"]]])})) if o else None
    s["ideas"] = ideas_per_seed.get(s["keyword"], 0)
    s["computed_status"] = s["status"] or ("Researched" if o and o["n"] is not None else "No data returned" if o else "Not yet researched")

# ------------------------------------------------------------------ SERP snapshot + competitors
SERP = [x for x in (json.loads(l) for l in open(os.path.join(ROOT, "research", "serp.jsonl"))) if not x["k"].startswith("site:") and "(brand)" not in x["k"]]  # 19 keyword SERPs
COMP1 = json.load(open(os.path.join(ROOT, "research", "competitors-1-5.json"))) + json.load(open(os.path.join(ROOT, "research", "competitors-6-10.json")))
C27_PATH = os.path.join(HERE, "research", "competitors-2027.json")
COMP27 = json.load(open(C27_PATH)) if os.path.exists(C27_PATH) else []
TRACKED = {"shipbob.com": "ShipBob", "shipmonk.com": "ShipMonk", "redstagfulfillment.com": "Red Stag Fulfillment", "shiphero.com": "ShipHero", "flexport.com": "Flexport",
           "ware2go.co": "Ware2Go", "shipnetwork.com": "ShipNetwork", "sell.amazon.com": "Amazon FBA", "supplychain.amazon.com": "Amazon (supply chain)",
           "flowspace.com": "Flowspace", "stord.com": "Stord", "dclcorp.com": "DCL Logistics", "ryder.com": "Ryder", "saddlecrk.com": "Saddle Creek", "amzprep.com": "AMZ Prep", "prepprime.com": "Prep Prime"}
COMP_ROWS = []
for s in SERP:
    o = BY.get(s["k"])
    ofc = next((i + 1 for i, u in enumerate(s["o"]) if "onefulfillcenter" in u), None)
    for i, u in enumerate(s["o"]):
        dom = u.split("/")[0]
        name = next((v for d, v in TRACKED.items() if dom.endswith(d)), None)
        COMP_ROWS.append(dict(keyword=s["k"], domain=dom, competitor=name or "", tracked=bool(name), url="https://" + u, pos=i + 1,
                              n=o["n"] if o else None, v=o["v"] if o else "", kd=None, traffic=None, intent=o["i"] if o else "", ofc_pos=ofc,
                              gap="Missing keyword" if ofc is None else ("Weak ranking" if ofc > i + 1 else "")))

# ------------------------------------------------------------------ gap analysis (types 1-7)
GAPS = []
def gap(t, o, comp="", curl="", action="", why=""):
    GAPS.append(dict(type=t, keyword=o["k"], competitor=comp, competitor_url=curl, ofc_url=o["u"], n=o["n"], v=o["v"], kd=None, intent=o["i"], fs=o["fs"], cat=o["cat"],
                     rel=round(o["sc"][3] / 15 * 100), action=action, prio=o["sp"], pclass=o["pr"], why=why))
for row in COMP_ROWS:  # Type 1 from the page-1 snapshot: a tracked competitor is in the top 10 and OFC is not
    if row["tracked"] and row["gap"] == "Missing keyword" and row["keyword"] in BY:
        o = BY[row["keyword"]]
        gap("Missing keyword", o, row["competitor"], row["url"], f"Strengthen {o['pn']} for '{o['k']}' (competitor at #{row['pos']}, OFC not in top 10)", "Google US page-1 snapshot, 2026-11-27")
COVER = defaultdict(list)  # page type -> competitor evidence URLs (round 1 coverage + 2027 site research)
for c in COMP1:
    for key, pat in (("pricing", "pricing"), ("integrations", "integration|shopify"), ("locations", "location"), ("industries", "industr"), ("comparison", "vs|alternative|compare")):
        for p in c.get("pages", []) if isinstance(c.get("pages"), list) else []:
            u = p.get("url", "") if isinstance(p, dict) else str(p)
            if re.search(pat, u): COVER[key].append((c.get("name", ""), u))
for c in COMP27:
    hp = c.get("has_page", {}) or {}
    for key, flag in (("pricing", "pricing"), ("integrations", "integrations"), ("locations", "locations"), ("industries", "industries"), ("comparison", "comparison_or_alternatives"),
                      ("shopify", "shopify"), ("edi", "b2b_retail_edi"), ("calculator", "cost_calculator")):
        v = hp.get(flag)
        url = v.get("url") if isinstance(v, dict) else (re.split(r"[ ;]", v.strip())[0] if isinstance(v, str) and v.strip().startswith("http") else "")
        if v and v != "not found" and url: COVER[key].append((c.get("domain", ""), url))
NEWPAGE_TYPE = {"NEW-PRICE": "pricing", "NEW-SHOP": "shopify", "NEW-IND": "industries", "NEW-LOC": "locations", "COMPARE": "comparison", "NEW-EDI": "edi", "NEW-SMB": "pricing", "NEW-REPL": "", "NEW-SHIP": ""}
for o in K:
    if not o["val"] or o["pr"] in ("Very low",): continue
    if o["p"] in NEWPAGE_TYPE and o["i"] in ("Transactional", "Commercial investigation"):
        ev = COVER.get(NEWPAGE_TYPE[o["p"]] or "-", [])
        if ev:
            gap("Commercial gap", o, ev[0][0], ev[0][1], f"Create {o['pn']} targeting '{o['k']}'", f"{len(ev)} competitor pages of this type found; OFC has none")
        else:
            gap("Content gap", o, "", "", f"Create {o['pn']}", "No OFC page targets this keyword")
    elif o["p"] in ("BLOG",) and o["sp"] >= 40:
        pass  # informational content gaps are handled by blog topics below
    elif o["lt"] and o["u"] and o["p"] in PAGE_TEXT:
        cv = covered(o["k"], o["p"])
        if cv is False:
            gap("Long-tail gap", o, "", "", f"Add a section/FAQ on '{o['k']}' to {o['pn']}", "Mapped page copy does not mention all terms of this keyword (codebase check)")

# ------------------------------------------------------------------ blog topics -> 2027 editorial calendar
EXISTING_POSTS = {}
for r in json.load(open(os.path.join(ROOT, "research", "site-inventory.json"))):
    u = r.get("url") or ""
    if "/blog/" in u and u.rstrip("/").split("/")[-1] != "blog": EXISTING_POSTS[u.rstrip("/").split("/")[-1]] = (u, (r.get("title") or "").replace("&amp;", "&").split(" | ")[0])
BLOG_STATUS_PATH = os.path.join(DB, "blog-status.json")
BLOG_STATUS = json.load(open(BLOG_STATUS_PATH)) if os.path.exists(BLOG_STATUS_PATH) else {}
SERPK = {s["k"]: s for s in SERP}
COMP_POSTS = [(c.get("domain", ""), p.get("url", ""), p.get("title", "")) for c in COMP27 for p in (c.get("blog", {}) or {}).get("sample_posts", []) if isinstance(p, dict)]
QW = r"^(what|how|why|when|which|who|is|are|does|do|can|should|will)\b"
BLOG = []
claimed = set()
for tid, pillar, title, fmt, inc, exc, pkey, existing in TOPICS:
    ms = [o for o in K if o["n"] is not None and o["cl"] not in ("Off-topic", "Competitor brands") and (pkey == "SUPPORT" or o["cl"] != "Software and technology") and re.search(inc, o["k"]) and not (exc and re.search(exc, o["k"])) and o["k"] not in claimed]
    if not ms: continue
    ms.sort(key=lambda o: (-(o["n"] or 0) * (1 if o["vt"] == "r" else 0.6), len(o["k"])))
    for o in ms: claimed.add(o["k"])
    prim = ms[0]
    groups, seen_nd = [], set()
    for o in ms:  # drop near-duplicates (same stem set) from the secondary/long-tail lists
        key = R.stem(o["k"])
        if key in seen_nd: continue
        seen_nd.add(key); groups.append(o)
    sec = [o["k"] for o in groups[1:7]]
    ltl = [o["k"] for o in groups if len(o["k"].split()) >= 4 and o["k"] not in sec and o is not prim][:8]
    faqs = [o["k"] for o in groups if re.search(QW, o["k"])][:6]
    total = sum((o["n"] or 0) for o in groups)
    intents = Counter(o["i"] for o in ms).most_common(1)[0][0]
    fs = funnel(intents, intents)
    ref = []
    for o in groups[:15]:
        if o["k"] in SERPK: ref += ["https://" + u for u in SERPK[o["k"]]["o"][:3]]
    if not ref and COMP_POSTS:
        tw = {w for w in re.findall(r"[a-z0-9]+", title.lower()) if w not in STOP and len(w) > 3}
        scored = sorted(((len(tw & set(re.findall(r"[a-z0-9]+", t.lower()))), d, u) for d, u, t in COMP_POSTS), reverse=True)
        ref = [u for sc_, d, u in scored[:3] if sc_ >= 2]
    ex = EXISTING_POSTS.get(existing) if existing else None
    action = "Update existing post" if ex else "New post"
    gapnote = (f"OFC already has '{ex[1]}' - update and retarget it instead of a new post" if ex else
               f"No OFC page targets this topic; {len(ref)} competitor reference page(s) found" if ref else "No OFC page targets this topic")
    top10 = groups[:10]
    base = sum(o["sp"] * max(1, o["n"] or 1) for o in top10) / sum(max(1, o["n"] or 1) for o in top10)  # volume-weighted provisional score of the topic's keywords
    tscore = round(min(100, base * 0.7 + min(30, 6 * math.log10(1 + total)) + (5 if not ex else 0)), 1)
    length, h2s = FORMAT[fmt]
    tnoun = re.sub(r"^(what is an?|what is|how to|how does a|how much does a)\s+", "", re.split(r"[?:]", title)[0], flags=re.I).strip()
    sibl = [t2[0] for t2 in TOPICS if t2[1] == pillar and t2[0] != tid][:2]
    BLOG.append(dict(
        id=tid, pillar=pillar, title=title, h1=title, format=fmt, primary=prim["k"], n=prim["n"], v=prim["v"], cluster_volume=total, kw_count=len(groups),
        secondary=sec, longtail=ltl, intent=intents, fs=fs, difficulty=None, comp=prim["c"], ci=prim["ci"],
        refs=ref[:5], gap=gapnote, words=length, words_basis="Format default - not measured from SERPs (no SERP content crawl)",
        h2=[h.format(t=tnoun.lower()) for h in h2s], faqs=[f[0].upper() + f[1:] + ("" if f.endswith("?") else "?") for f in faqs],
        links=dict(service=PAGE_URL.get(pkey, ""), service_name=PAGE_NAME.get(pkey, pkey), siblings=sibl, pricing=pkey != "NEW-PRICE" and fmt in ("cost", "comparison", "list")),
        page=pkey, action=action, existing_url=ex[0] if ex else "", score=tscore, status=BLOG_STATUS.get(tid, {}).get("status") or ("Updating" if ex else "Researching"),
    ))
BLOG.sort(key=lambda b: -b["score"])
MONTHS = [f"2027-{m:02d}" for m in range(1, 13)]
per = max(1, min(10, math.ceil(len(BLOG) / 12)))
for i, b in enumerate(BLOG):
    b["month"] = MONTHS[min(11, i // per)]
    b["publish_date"] = BLOG_STATUS.get(b["id"], {}).get("date") or f"{b['month']}-{[5, 9, 13, 17, 21, 25, 28, 28, 28, 28][i % per]:02d}"
TOPIC_TITLE = {b["id"]: b["title"] for b in BLOG}
for b in BLOG: b["links"]["siblings"] = [dict(id=s, title=TOPIC_TITLE[s]) for s in b["links"]["siblings"] if s in TOPIC_TITLE]
# blog topics whose primary has no OFC page -> content gaps (informational)
for b in BLOG:
    if b["action"] == "New post" and b["primary"] in BY:
        gap("Content gap", BY[b["primary"]], "", (b["refs"] or [""])[0], f"Publish '{b['title']}' ({b['month']})", b["gap"])

# ------------------------------------------------------------------ pillars (topic clusters, Module G)
PILLAR_PAGE = {"3PL and third-party logistics": "HOME", "Amazon FBA and FBM": "FBA", "Ecommerce fulfillment": "ECOM", "Warehousing and storage": "WH",
               "Shipping and logistics": "NEW-SHIP", "Warehouse management and technology": "WH", "Fulfillment costs and pricing": "NEW-PRICE",
               "Industry-specific fulfillment": "NEW-IND", "B2B, B2C and omnichannel": "B2B", "Comparison and buying guides": "COMPARE", "Returns and reverse logistics": "RM"}
PILLAR_PRIMARY = {"Shipping and logistics": ["ecommerce shipping", "shipping fulfillment", "order shipping services"], "Fulfillment costs and pricing": ["3pl pricing", "fulfillment costs", "3pl cost"],
                  "Industry-specific fulfillment": ["apparel fulfillment", "cosmetics fulfillment", "beauty fulfillment"], "Warehouse management and technology": ["inventory management services", "inventory tracking", "warehouse management"],
                  "Comparison and buying guides": ["best 3pl companies", "top 3pl companies", "3pl comparison"]}
PILLARS = []
for cat in CATS:
    ks = [o for o in K if o["cat"] == cat and o["val"]]
    if not ks: continue
    top = sorted(ks, key=lambda o: (-o["sp"], -(o["n"] or 0)))
    pk = PILLAR_PAGE[cat]
    cands = PILLAR_PRIMARY.get(cat, []) + [dict((p[0], p[3]) for p in PAGES).get(pk)]
    prim = next((BY[c] for c in cands if c in BY and BY[c]["val"]), None) or max(ks, key=lambda o: ((o["i"] != "Informational"), o["sp"], o["n"] or 0))
    mapped = [o for o in ks if o["u"]]
    cov_txt = [o for o in mapped if o["p"] in PAGE_TEXT and covered(o["k"], o["p"])]
    PILLARS.append(dict(
        pillar=cat, page=pk, page_name=PAGE_NAME.get(pk, pk), url=PAGE_URL.get(pk, ""), primary=prim["k"], primary_v=prim["v"],
        total=len(ks), volume=sum(o["n"] or 0 for o in ks if o["vt"] == "r"), high=sum(1 for o in ks if o["pr"] in ("High", "Medium-high")),
        supporting=[dict(k=o["k"], v=o["v"], pr=o["pr"]) for o in top if o["i"] != "Informational" and o["k"] != prim["k"]][:12],
        questions=[o["k"] for o in sorted(ks, key=lambda o: -(o["n"] or 0)) if o["kt"] == "Question"][:10],
        blogs=[dict(id=b["id"], title=b["title"], month=b["month"], action=b["action"]) for b in BLOG if b["pillar"] == cat],
        coverage_mapped=round(100 * len(mapped) / len(ks)), coverage_content=round(100 * len(cov_txt) / len(ks)),
        links=[f"{b['title']} -> {PAGE_NAME.get(b['page'], b['page'])}" for b in BLOG if b["pillar"] == cat][:6],
    ))

# ------------------------------------------------------------------ long-tail explorer groups (Module D)
LT = defaultdict(lambda: defaultdict(list))
for o in K:
    if o["val"] and o["sd"] and (o["lt"] or o["kt"] in ("Question", "Comparison", "Geographic", "Industry", "Business size")):
        LT[o["sd"]][o["kt"]].append(o["k"])
LONGTAIL = sorted(([dict(seed=s, total=sum(len(v) for v in g.values()), groups={t: sorted(v, key=lambda k: -(BY[k]["n"] or 0)) for t, v in g.items()})
                    for s, g in LT.items()]), key=lambda x: -x["total"])

# ------------------------------------------------------------------ stats + runs summary
val = [o for o in K if o["val"]]
STATS = dict(
    discovered=len(K), validated=len(val), longtail=sum(o["lt"] for o in K), high=sum(o["pr"] == "High" for o in K), medium_high=sum(o["pr"] == "Medium-high" for o in K),
    gaps=len(GAPS), missing=sum(g["type"] == "Missing keyword" for g in GAPS), mapped=sum(1 for o in val if o["u"]), blog=len(BLOG), blog_new=sum(b["action"] == "New post" for b in BLOG),
    clusters=len(PILLARS), excluded=sum(o["pr"] == "Excluded" for o in K), separate=sum(o["pr"] == "Separate list" for o in K),
    seeds_2027=sum(1 for s in SEEDS if "2027 brief" in s["sources"]), seeds_2027_with_data=sum(1 for s in SEEDS if "2027 brief" in s["sources"] and s["metrics"] and s["metrics"]["n"] is not None),
    seeds_total=len(SEEDS), rounded=sum(o["vt"] == "r" and o["n"] is not None for o in K), pages_to_optimize=len({o["p"] for o in val if o["u"] and o["pr"] in ("High", "Medium-high")}),
    last_update=max(m["collected"] for m in RUNS), built=TODAY,
)
gap_by_run = Counter()
for m in RUNS:
    ids = {r["keyword"] for r in m["_rows"]}
    gap_by_run[m["id"]] = sum(1 for g in GAPS if g["keyword"] in ids)
for m in RUNS:
    if m["status"] == "imported - rebuild pending": m["status"] = "completed"
RUNS_OUT = [dict({k: v for k, v in m.items() if k != "_rows"}, validated=sum(1 for r in m["_rows"] if BY.get(r["keyword"], {}).get("val")), gaps=gap_by_run[m["id"]]) for m in RUNS]
INTEGRATIONS = [
    dict(name="Google Keyword Planner (UI export)", status="Connected via signed-in browser", detail="Collected through the Keyword Planner interface and exported to Google Sheets; every run is stored with its settings."),
    dict(name="Google Ads API (KeywordPlanIdeaService)", status="Not connected", detail="Needs GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET, GOOGLE_ADS_REFRESH_TOKEN, GOOGLE_ADS_LOGIN_CUSTOMER_ID and GOOGLE_ADS_CUSTOMER_ID. Collector: seo-research/2027/kp_api_collect.py."),
    dict(name="Google Search Console", status="Not connected", detail="No property access in this session. Blocks gap types 2 (weak ranking), 6 (CTR) and 7 (content update), and current-ranking fields."),
    dict(name="Ahrefs / third-party SEO database", status="Not authorized", detail="Needs authorization via /mcp. Blocks organic keyword difficulty, competitor ranking keywords, traffic estimates."),
]
BLOCKED_GAPS = {"Weak ranking": "Needs ranking positions (Search Console or a rank tracker).", "CTR opportunity": "Needs Search Console impressions and clicks.",
                "Content update": "Needs ranking history (Search Console or a rank tracker)."}
COMP_PROFILES = [dict(name=c.get("name", ""), domain=c.get("domain", ""), positioning=c.get("positioning", ""), source="Round 1 site review (2026-11-27)") for c in COMP1]
for c in COMP27:
    COMP_PROFILES.append(dict(name=TRACKED.get(next((d for d in TRACKED if c.get("domain", "").endswith(d)), ""), c.get("domain", "")), domain=c.get("domain", ""),
                              positioning=c.get("business_model", ""), services=c.get("main_services", []), customers=c.get("target_customers", []), industries=c.get("industry_focus", []),
                              pages=c.get("main_landing_pages", [])[:40], has_page=c.get("has_page", {}), blog_categories=(c.get("blog") or {}).get("blog_categories", []),
                              posts=(c.get("blog") or {}).get("sample_posts", [])[:40], formats=c.get("content_formats", []), linking=c.get("internal_linking_notes", ""),
                              notes=c.get("notes", ""), source="2027 site review (2026-11-28)"))

RESEARCH = dict(stats=STATS, runs=RUNS_OUT, seeds=SEEDS, categories=CATS, pillars=PILLARS, blog=BLOG, gaps=GAPS, blocked_gaps=BLOCKED_GAPS,
                comp_rows=COMP_ROWS, comp_profiles=COMP_PROFILES, longtail=LONGTAIL[:400], integrations=INTEGRATIONS,
                run_names=[m["id"] for m in RUNS], score_model=dict(weights=dict(intent=30, kd=25, volume=20, relevance=15, conversion=10), kd_available=False,
                note="Keyword difficulty is not available (no organic SEO data source), so it scores 0 of 25. 'Provisional' rescales the 75 scorable points to 100 for the priority class."))
os.makedirs(PUB, exist_ok=True)
for o in K:  # keep excluded rows (with their reason) but drop the heavy fields to keep the download small
    if o["pr"] == "Excluded":
        for f in ("mo", "h", "sc", "src", "note", "i2", "pn"): o.pop(f, None)
json.dump(K, open(os.path.join(PUB, "keywords-2027.json"), "w"), separators=(",", ":"))
json.dump(RESEARCH, open(os.path.join(PUB, "research-2027.json"), "w"), separators=(",", ":"))
print("stats", json.dumps(STATS))
print("blog topics", len(BLOG), "gaps", Counter(g["type"] for g in GAPS))
print("sizes", os.path.getsize(os.path.join(PUB, "keywords-2027.json")) // 1024, "KB,", os.path.getsize(os.path.join(PUB, "research-2027.json")) // 1024, "KB")
json.dump(dict(stats=STATS, blog=BLOG, pillars=PILLARS), open(os.path.join(HERE, "build-summary.json"), "w"), indent=1)
from workbook_2027 import write as write_workbook  # noqa: E402
print("workbook", write_workbook(K, RESEARCH, HERE, PUB, TODAY))
