import csv, json, re
from collections import Counter, defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from seeds_data import SCENARIOS, GROUPS

DATE = "2026-11-28"
B = json.load(open("seed_build.json"))
SITE = json.load(open("site-inventory-2026-11-28.json"))
COMP = json.load(open("../research/competitors-1-5.json")) + json.load(open("../research/competitors-6-10.json"))
AC = json.load(open("autocomplete-2026-11-28.json"))
BUCKET = {0: "0-10", 5: "0-10", 50: "10-100", 500: "100-1K", 5000: "1K-10K", 50000: "10K-100K", 500000: "100K-1M"}
KP_SRC = "Google Keyword Planner - Get search volume and forecasts, plan historical metrics (United States; All languages; Nov 2025-Oct 2026), exported " + DATE

# ---- Keyword Planner historical metrics ----
r = list(csv.reader(open("kp-seed-historical-2026-11-28.csv", encoding="utf-8")))
hi = next(i for i, x in enumerate(r) if x and x[0] == "Keyword"); hdr = r[hi]
KP = {}
for x in r[hi + 1:]:
    if not x or not x[0]: continue
    d = dict(zip(hdr, x))
    def num(v):
        try: return float(v)
        except: return None
    vol = num(d["Avg. monthly searches"])
    KP[d["Keyword"].lower()] = dict(vol=int(vol) if vol is not None else None, m3=d["Three month change"], yoy=d["YoY change"], comp=d["Competition"],
                                   idx=d["Competition (indexed value)"], low=num(d["Top of page bid (low range)"]), high=num(d["Top of page bid (high range)"]),
                                   months=" | ".join(d[h] for h in hdr if h.startswith("Searches:")))
def norm(k):
    ws = []
    for w in k.replace("-", " ").split():
        if w in ("for", "in", "the", "a", "of"): continue
        w = {"usa": "us"}.get(w, w)
        w = re.sub(r"ies$", "y", w); w = re.sub(r"(?<!s)s$", "", w); w = re.sub(r"(ing|ed|e)$", "", w); ws.append(w)
    return " ".join(sorted(ws))
NORM = defaultdict(list)
for k in KP: NORM[norm(k)].append(k)
def kp_for(k):
    if k in KP: return KP[k], ("Returned" if KP[k]["vol"] is not None else "Returned with no data (Keyword Planner shows a dash: too little search volume)")
    cand = [c for c in NORM.get(norm(k), []) if c != k]
    if cand: return KP[cand[0]], f'Merged by Keyword Planner into "{cand[0]}"'
    return None, "Not returned by Keyword Planner"
    return None, "Not returned"

# English cross-check against the 2026-11-27 English idea exports
ENG = {x["keyword"]: x for x in json.load(open("../kp_merged.json"))}
same = diff = 0; diffs = []
for k, v in KP.items():
    e = ENG.get(k)
    if e and v["vol"] is not None:
        if e["vol"] == v["vol"]: same += 1
        else: diff += 1; diffs.append((k, e["vol"], v["vol"]))

def kp_cols(k):
    m, status = kp_for(k)
    if not m: return ["N/A", None, "N/A", "N/A", "N/A", None, None, None, status, "N/A"]
    v = m["vol"]
    return [BUCKET.get(v, str(v)) if v is not None else "N/A", v, m["m3"] or "N/A", m["yoy"] or "N/A", m["comp"] or "N/A",
            int(m["idx"]) if str(m["idx"]).isdigit() else None, m["low"], m["high"], status, m["months"]]

HDR_FILL = PatternFill("solid", fgColor="1F3864"); HDR_FONT = Font(bold=True, color="FFFFFF")
def sheet(wb, title, headers, rows, widths=None):
    ws = wb.create_sheet(title[:31]); ws.append(headers)
    for c in ws[1]: c.fill, c.font, c.alignment = HDR_FILL, HDR_FONT, Alignment(wrap_text=True, vertical="top")
    for row in rows: ws.append(row)
    ws.freeze_panes = "B2"; ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{max(2, len(rows) + 1)}"
    for i, h in enumerate(headers, 1):
        sample = [len(str(rw[i - 1])) for rw in rows[:80] if i - 1 < len(rw) and rw[i - 1] is not None]
        ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(h) or min(55, max(12, len(h) * 0.9 + 2, *(sample or [10])))
    for row in ws.iter_rows(min_row=2):
        for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
    return ws

SEED_HDR = ["Seed Keyword", "Keyword Category", "Subcategory", "Associated Service", "Search Intent Hypothesis", "Target Customer", "Customer Problem",
            "Related Search Variations (Google autocomplete)", "Competitor Source", "Source URL", "Recommended Target Page", "Relevance Score (1-10)", "Priority",
            "Research Notes", "Seed Origin",
            "KP Avg Monthly Searches (range)", "KP Export Value (bucket)", "KP 3-Month Change", "KP YoY Change", "KP Competition (Google Ads)", "KP Competition Index",
            "KP Top-of-Page Bid Low (USD)", "KP Top-of-Page Bid High (USD)", "KP Status", "KP Monthly Searches Nov 2025-Oct 2026", "Metric Source", "Research Date"]
W = {"Related Search Variations (Google autocomplete)": 45, "Research Notes": 40, "Source URL": 40, "Customer Problem": 35, "KP Monthly Searches Nov 2025-Oct 2026": 40}
def seed_row(s):
    return [s["keyword"], s["category"], s["subcategory"], s["service"], s["intent"], s["customer"], s["problem"], s["variations"], s["competitor"],
            s["source_url"], s["target"], s["relevance"], s["priority"], s["notes"], s["origin"], *kp_cols(s["keyword"]),
            KP_SRC if kp_for(s["keyword"])[0] else "N/A", DATE]
PRI = {"High": 0, "Medium": 1, "Low": 2}
def sort_rows(rs): return sorted(rs, key=lambda s: (PRI[s["priority"]], -s["relevance"], s["keyword"]))

wb = Workbook(); wb.remove(wb.active)

# ---- README ----
total = len(B["master"]); returned = sum(1 for s in B["master"] if kp_for(s["keyword"])[1] == "Returned")
merged = sum(1 for s in B["master"] if kp_for(s["keyword"])[1].startswith("Merged"))
readme = [
 ("Workbook", "OneFulfillCenter - Stage 1 seed keyword database (with Stage 2 Keyword Planner metrics attached)"),
 ("Research date", DATE),
 ("Market", "United States. Seeds are US English."),
 ("Seed count", f"{total} unique seed keywords across 24 research groups ({len(B['rows'])} rows including cross-group listings)."),
 ("How seeds were built", "1) Crawled all 44 sitemap URLs of onefulfillcenter.com (titles, H1s, service copy) and read the site code for services, industries and claims. 2) Collected service terminology from about 240 competitor pages (titles and H1s) across all 10 competitors. 3) Google US SERP titles and People Also Ask (captured 2026-11-27). 4) Google autocomplete (US, English) for 57 head terms on 2026-11-28. 5) Quality control: removed job, login, non-US, training, software-feature and unrelated suggestions (see 'Duplicate & Irrelevant Report')."),
 ("Keyword Planner metrics", f"All {total} seeds were run through Google Keyword Planner 'Get search volume and forecasts' on {DATE}. {returned} returned their own row; {merged} were merged by Keyword Planner into a close variant (plural or word order) and show that variant's metrics; the rest returned no data."),
 ("Volume ranges", "The Ads account has no recent spend, so Keyword Planner gives bucketed values. Export value 50 = 10-100, 500 = 100-1K, 5,000 = 1K-10K, 50,000 = 10K-100K. Do not read 500 as an exact count."),
 ("Language note", f"The plan's historical view used 'All languages' (the language control was locked on that view). Cross-check: {same} of {same + diff} keywords that also appear in the 2026-11-27 English-only exports have the same volume bucket; {diff} differ (listed in 'KP Language Check')."),
 ("Competition", "Keyword Planner competition is Google Ads (paid) competition. It is not organic keyword difficulty. No keyword difficulty or ranking data is included (Ahrefs not connected)."),
 ("Search intent", "The 'Search Intent Hypothesis' column is an analyst hypothesis from the wording and observed SERPs. It is not a measured value."),
 ("Seeds vs final keywords", "These are seed keywords for research. No final primary keywords are assigned here. Recommended target pages are starting points for Stage 2 mapping."),
 ("Sources", "Source URL shows where a seed's wording came from: an OneFulfillCenter page, a competitor page, the Google SERP, Google autocomplete or an earlier Keyword Planner idea export. 'Analyst seed from service terminology' means it was written from the service definitions."),
 ("Limitations", "Competitor pages were fetched with server-side requests; a few JavaScript-only headings show as N/A. Geographic seeds are included for research only: build location pages only for facilities OneFulfillCenter actually operates (the only verified address is Kissimmee, FL)."),
]
ws = wb.create_sheet("README")
for a, b in readme: ws.append([a, b])
ws.column_dimensions["A"].width = 28; ws.column_dimensions["B"].width = 140
for row in ws.iter_rows():
    row[0].font = Font(bold=True)
    for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")

# ---- 24 required sheets ----
ORDER = ["core", "home", "ecom", "b2b", "fba", "wh", "kit", "pp", "rl", "rm", "xd", "is", "sub", "ret", "prob", "sol", "ind", "geo", "cost", "info", "cmp", "comp", "soft"]
for i, g in enumerate(ORDER, 1):
    rs = sort_rows([s for s in B["rows"] if s["group"] == g])
    sheet(wb, f"{i} {GROUPS[g][0]}"[:31], SEED_HDR, [seed_row(s) for s in rs], W)
master = sort_rows(B["master"])
sheet(wb, "24 Master Seed Keyword Database", ["Seed ID"] + SEED_HDR + ["Also Listed In"],
      [[f"S{n:04d}"] + seed_row(s) + ["; ".join(sorted({x['sheet'] for x in B['rows'] if x['keyword'] == s['keyword'] and x['sheet'] != s['sheet']}))] for n, s in enumerate(master, 1)], W)

# ---- Deliverable 1: Website page inventory ----
SERVICE_TERMS = {
 "/ecommerce-fulfillment/": "Inventory sync, pick & pack, scan-to-pack, carrier rate shopping (UPS, FedEx, USPS, DHL), RMA, restock",
 "/b2b-fulfillment/": "Case picks, pallet builds, mixed SKU pallets, carton labels, packing slips, ASN, EDI, LTL/FTL, appointment shipping, allocations",
 "/amazon-fba-prep/": "FNSKU labels, polybagging, suffocation warnings, bubble wrap, multi-packs, bundles, carton labels, inbound shipments",
 "/warehousing/": "ASN receiving, scan putaway, zoned racking, cycle counts, forward pick, reserve storage, bulk locations, distributed storage, peak overflow",
 "/kitting/": "Bill of materials, component reservation, kit assembly, finished-SKU labeling, retail display packs, subscription variants, Amazon multi-packs",
 "/pick-and-pack/": "Barcode verification, scan-to-pack, pick paths, packing checks",
 "/reverse-logistics/": "Returns intake, inspection, restock, repair routing, vendor returns, value recovery",
 "/returns-management/": "RMA, inspection, restocking, exchanges",
 "/cross-docking/": "Inbound to outbound lanes, minimal storage dwell, freight transfer",
 "/inventory-storage/": "SKU-level tracking, availability, lots, fulfillment-ready locations",
 "/subscription-fulfillment/": "Recurring kits, inventory planning, on-time ship waves",
 "/retail-fulfillment/": "Store replenishment, DC transfers, omnichannel inventory, retailer compliance",
 "/": "Omni-channel fulfillment, distributed warehouse network, B2B and B2C order processing, multiple warehouses, 8 listed industries",
}
PAGE_THEMES = {k: "; ".join(sorted({s["keyword"] for s in B["master"] if s["target"].startswith(k if k != "/" else "/ (homepage)")}))[:300] for k in SERVICE_TERMS}
inv = []
for s in SITE:
    path = s["url"].replace("https://onefulfillcenter.com", "") or "/"
    typ = "Homepage" if path == "/" else "Blog post" if path.startswith("/blog/") and path != "/blog/" else "Blog hub" if path == "/blog/" else "Legal" if any(x in path for x in ["privacy", "terms"]) else "Conversion" if "demo" in path else "Legacy / redirecting" if ("/solutions/" in path or str(s.get("status")) != "200" or "inventory-management" in path) else "Service page"
    svc = next((v for k, v in [("ecommerce", "Ecommerce Fulfillment"), ("b2b", "B2B Fulfillment"), ("fba", "Amazon FBA Prep"), ("/warehousing", "Warehousing"), ("kitting", "Kitting"), ("pick-and-pack", "Pick & Pack"), ("reverse", "Reverse Logistics"), ("returns", "Returns Management"), ("cross-dock", "Cross Docking"), ("inventory-storage", "Inventory Storage"), ("subscription", "Subscription Fulfillment"), ("retail", "Retail Fulfillment")] if k in path), "")
    intent = "Commercial" if typ in ("Homepage", "Service page") else "Informational" if typ.startswith("Blog") else "Transactional" if typ == "Conversion" else "N/A"
    inv.append([path, s["url"], typ, str(s.get("status")), (s.get("title") or "").replace("&amp;", "&"), (s.get("h1") or "").replace("&amp;", "&"), svc,
                SERVICE_TERMS.get(path, ""), intent, PAGE_THEMES.get(path, ""), "Live crawl " + DATE])
for p, t, n in [("/contact-us/", "Missing", "301 to /#newsletter - no real contact page"), ("/about-us/", "Missing", "404 - no About page"), ("/pricing/", "Missing", "404 - no pricing page"), ("/locations/", "Missing", "404 - homepage map shows 66 pins, 5 'Primary Superhubs'; verify"), ("/integrations/", "Missing", "404 - homepage lists apps (Shopify, Amazon, Walmart, eBay, Etsy) but no integrations page")]:
    inv.append([p, "https://onefulfillcenter.com" + p, t, "404/301", "", "", "", "", "", "", "Live check " + DATE])
sheet(wb, "Website Page Inventory", ["Path", "URL", "Page Type", "HTTP Status", "Title (live)", "H1 (live)", "Primary Service", "Service Terminology on Page", "Search Intent", "Seed Keyword Themes Mapped Here", "Source & Date"], inv, {"Service Terminology on Page": 50, "Seed Keyword Themes Mapped Here": 55, "Title (live)": 45})

# ---- Deliverable 2: Service terminology database ----
term_rows = []
for g in ["ecom", "b2b", "fba", "wh", "kit", "pp", "rl", "rm", "xd", "is", "sub", "ret"]:
    for s in sort_rows([x for x in B["rows"] if x["group"] == g]):
        term_rows.append([GROUPS[g][2], s["subcategory"], s["keyword"], s["competitor"] or ("OneFulfillCenter" if "onefulfillcenter.com" in s["source_url"] else s["origin"]), s["source_url"], s["notes"]])
sheet(wb, "Service Terminology Database", ["Service", "Terminology Type", "Term / Phrase", "Where the Term Comes From", "Source URL", "Notes"], term_rows)

# ---- Deliverable 3: Competitor service & terminology analysis ----
crow = []
for c in COMP:
    for p in c["pages"]:
        if not str(p.get("url", "")).startswith("http"): continue
        crow.append([c["name"].replace(" (E-commerce Fulfillment / Warehousing / 3PL sections)", ""), c["domain"], p.get("theme", ""), p.get("url", ""), p.get("title", ""), p.get("h1", ""),
                     "; ".join(sorted({s["keyword"] for s in B["rows"] if s["source_url"] == p.get("url")})), "Fetched 2026-11-27"])
sheet(wb, "Competitor Terminology", ["Competitor", "Domain", "Page Theme", "URL", "Page Title", "H1", "Seed Keywords Taken From This Page", "Source & Date"], crow, {"Page Title": 50, "H1": 45, "URL": 50})
csum = [[c["name"].replace(" (E-commerce Fulfillment / Warehousing / 3PL sections)", ""), c["domain"], c.get("positioning", ""), "; ".join(c.get("services_not_found", [])), "; ".join(c.get("industries", []))[:400], "; ".join(c.get("content_patterns", []))[:600]] for c in COMP]
sheet(wb, "Competitor Service Summary", ["Competitor", "Domain", "Positioning (from site)", "Services Without a Dedicated Page (verified)", "Industries", "Content Patterns"], csum, {"Positioning (from site)": 50, "Services Without a Dedicated Page (verified)": 50, "Content Patterns": 60})

# ---- Deliverable 4: Customer search behaviour ----
sc = []
for sc_ in SCENARIOS:
    phrases = [p.strip() for p in (sc_[3] + "; " + sc_[4]).split(";") if p.strip()]
    vols = []
    for p in phrases:
        m, st = kp_for(p)
        vols.append(f"{p} ({BUCKET.get(m['vol'], m['vol']) if m and m['vol'] is not None else 'N/A'})")
    sc.append(list(sc_[:6]) + ["; ".join(vols)] + list(sc_[6:]))
sheet(wb, "Customer Search Behaviour", ["Scenario", "Customer Problem", "Desired Solution", "Likely Search Phrases", "Commercial Search Phrases", "Informational Search Phrases", "KP Volume Range for Each Phrase", "Relevant OneFulfillCenter Service", "Recommended Website Page"], sc, {"KP Volume Range for Each Phrase": 60})

# ---- Deliverable 6: Competitor-specific seed lists ----
cs = []
for s in sort_rows([x for x in B["rows"] if x["competitor"] or x["group"] == "comp"]):
    cs.append([s["competitor"] or "(competitor brand group)", s["keyword"], s["sheet"], s["subcategory"], s["intent"], s["source_url"], *kp_cols(s["keyword"])[:1], kp_cols(s["keyword"])[8], s["notes"]])
cs.sort(key=lambda r: (r[0], r[1]))
sheet(wb, "Competitor-Specific Seeds", ["Competitor", "Seed Keyword", "Research Group", "Subcategory", "Search Intent Hypothesis", "Source URL", "KP Avg Monthly Searches (range)", "KP Status", "Notes"], cs)

# ---- Deliverable 7: Page-wise seed mapping ----
pm = defaultdict(list)
for s in B["master"]: pm[s["target"]].append(s)
pw = []
for page, ss in sorted(pm.items(), key=lambda kv: -len(kv[1])):
    vols = [kp_for(s["keyword"])[0] for s in ss]
    with_data = [v for v in vols if v and v["vol"]]
    top = sorted([(kp_for(s["keyword"])[0]["vol"] if kp_for(s["keyword"])[0] and kp_for(s["keyword"])[0]["vol"] else 0, s["keyword"]) for s in ss], reverse=True)[:8]
    pw.append([page, "Existing" if "(proposed)" not in page and page not in ("Varies", "Blog", "Industry page (proposed) or blog", "Location page (only for verified facilities)", "Not a service page - support content only") else "Proposed / content", len(ss),
               sum(1 for s in ss if s["priority"] == "High"), len(with_data), "; ".join(f"{k} ({BUCKET.get(v, v)})" for v, k in top), "Seeds only - choose the primary keyword in Stage 2 from Keyword Planner data"])
sheet(wb, "Page-wise Seed Mapping", ["Recommended Target Page", "Page Status", "Seed Count", "High-Priority Seeds", "Seeds With KP Volume", "Highest-Volume Seeds (KP range)", "Note"], pw, {"Highest-Volume Seeds (KP range)": 80})

# ---- Deliverable 8: Duplicate & irrelevant report ----
dr = [[d["keyword"], d["action"], d["reason"], d["kept_in"], ""] for d in B["dupes"]]
dr += [[d["keyword"], d["action"], d["reason"], d["kept_in"], d["from_head"]] for d in B["removed"]]
for s in B["master"]:
    st = kp_for(s["keyword"])[1]
    if st.startswith("Merged"): dr.append([s["keyword"], "Kept (KP merged)", st, s["sheet"], ""])
dr.sort(key=lambda r: (r[1], r[2], r[0]))
sheet(wb, "Duplicate & Irrelevant Report", ["Keyword", "Action", "Reason", "Kept In", "Autocomplete Head Term"], dr, {"Keyword": 45, "Reason": 55})

# ---- Deliverable 9: Missing service & landing page opportunities ----
opp = [
 ("/amazon-fba-replenishment/", "Amazon FBA replenishment & storage", "amazon fba replenishment; fba inventory storage; store inventory and ship to amazon; amazon overflow storage; third party warehouse for amazon", "Core value proposition with no dedicated page"),
 ("/3pl-pricing/", "3PL pricing", "3pl pricing; 3pl cost; 3pl cost per pallet; fba prep cost; pick and pack fees; warehouse storage cost per pallet", "Cost questions appear in People Also Ask; needs real pricing input"),
 ("/shopify-fulfillment/", "Shopify fulfillment", "shopify fulfillment services; shopify 3pl; 3pl for shopify; best 3pl for shopify", "Confirm the Shopify integration first"),
 ("/3pl-for-small-business/", "3PL for small business", "3pl for small business; order fulfillment services for small business; 3pl for startups; best 3pl for small business", ""),
 ("/edi-fulfillment/", "EDI & retail compliance fulfillment", "edi fulfillment; edi 3pl; 3pl edi; retail edi compliance; routing guide compliance", "Only if EDI capability is real"),
 ("/multichannel-fulfillment/", "Multichannel / marketplace fulfillment", "multichannel fulfillment; marketplace fulfillment; walmart marketplace fulfillment; 3pl for tiktok shop; fulfill amazon and shopify orders from one warehouse", ""),
 ("/us-warehouse-for-international-sellers/", "US warehouse for importers and international sellers", "us warehouse for international sellers; 3pl for importers; warehouse for imported goods; third party warehouse in usa", "Matches 'importers' audience in the brief"),
 ("/compare/shipbob-alternatives/", "Competitor alternatives", "shipbob alternatives; shipbob competitors; shipmonk alternatives; amz prep alternatives", "Must be factual"),
 ("/locations/ + facility pages", "Locations (verified only)", "3pl florida; 3pl orlando; 3pl near me; fba prep center florida", "Kissimmee FL verified; other superhubs need confirmation"),
 ("Industry pages", "Apparel, beauty, auto parts, CPG", "apparel fulfillment; cosmetics fulfillment; auto parts fulfillment; cpg fulfillment", "Industries listed on the homepage"),
 ("/about/ and /contact/", "Trust pages", "(brand)", "About is 404; Contact redirects to a newsletter form"),
 ("/integrations/", "Integrations", "3pl integrations; shopify 3pl integration; edi integration for 3pl", "Homepage lists apps but no integrations page"),
]
orows = []
for url, name, kws, note in opp:
    parts = [k.strip() for k in kws.split(";") if k.strip() and k.strip() != "(brand)"]
    sum_vals = [f"{k} ({BUCKET.get(kp_for(k)[0]['vol'], 'N/A') if kp_for(k)[0] and kp_for(k)[0]['vol'] is not None else 'N/A'})" for k in parts]
    orows.append([url, name, "; ".join(sum_vals) or "N/A", note, "Seed stage - validate in Stage 2 before building"])
sheet(wb, "Missing Page Opportunities", ["Proposed URL", "Opportunity", "Supporting Seeds (KP range)", "Notes", "Status"], orows, {"Supporting Seeds (KP range)": 80})

# ---- KP language check ----
sheet(wb, "KP Language Check", ["Keyword", "English-only export value (2026-11-27)", "All-languages value (2026-11-28)"], sorted(diffs) or [[f"No differences: all {same} overlapping keywords have the same volume bucket in both exports", "", ""]])

# Reorder: README, deliverable sheets, then 24 required
order = ["README", "Website Page Inventory", "Service Terminology Database", "Competitor Service Summary", "Competitor Terminology", "Customer Search Behaviour"] + \
        [ws.title for ws in wb.worksheets if re.match(r"^\d+ ", ws.title)] + ["Competitor-Specific Seeds", "Page-wise Seed Mapping", "Duplicate & Irrelevant Report", "Missing Page Opportunities", "KP Language Check"]
wb._sheets = [wb[n] for n in order]
out = "OneFulfillCenter-Seed-Keyword-Database-2026-11-28.xlsx"
wb.save(out)
print(out, len(wb.sheetnames), "sheets")
print("returned", returned, "merged", merged, "none", total - returned - merged, "| english same", same, "diff", diff)
vols = Counter(BUCKET.get(kp_for(s["keyword"])[0]["vol"], "N/A") if kp_for(s["keyword"])[0] and kp_for(s["keyword"])[0]["vol"] is not None else "N/A" for s in B["master"])
print(vols)
