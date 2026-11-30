"""Phase 6-12: page mapping, competitor analysis, gaps, cannibalisation, new pages, blogs, roadmap -> Excel workbook + dashboard data."""
import json, os, re
from collections import Counter, defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
M = json.load(open(os.path.join(HERE, "master.json")))
K = M["keywords"]; BY = {o["keyword"]: o for o in K}
COMP = json.load(open(os.path.join(ROOT, "research", "competitors-1-5.json"))) + json.load(open(os.path.join(ROOT, "research", "competitors-6-10.json")))
SERP = [json.loads(l) for l in open(os.path.join(ROOT, "research", "serp.jsonl"))]
SERPK = {s["k"]: s for s in SERP}
DATE = "2026-11-28"
MEASURED = "Measured: Google Keyword Planner"
EST = "Analyst classification / estimate"

def money(v): return f"${v:.2f}" if isinstance(v, (int, float)) else "N/A"
def bidrange(o): return f"{money(o['bid_low'])} - {money(o['bid_high'])}" if o and (o["bid_low"] or o["bid_high"]) else "N/A"
def kv(k):
    o = BY.get(k)
    return o if o else None
COMMERCIAL = ("Transactional", "Commercial investigation", "Local", "Comparison")

# ---------------- Phase 6: pages ----------------
PAGES = [
 # key, name, url, cluster, primary, purpose, customer, improvements
 ("HOME", "Homepage", "https://onefulfillcenter.com/", "Core 3PL", "3pl services",
  "Rank for broad 3PL provider searches and route visitors to the right service", "Brands, Amazon sellers, wholesalers and importers choosing a 3PL",
  "Retarget title/H1 from 'Next Generation Fulfillment Center' to 3PL services; add 'What a 3PL does', services grid, network (verified facilities only), pricing link, FAQ. Stop leading the title with 'Ecommerce Fulfillment'."),
 ("ECOM", "Ecommerce Fulfillment", "https://onefulfillcenter.com/ecommerce-fulfillment/", "Ecommerce fulfillment", "ecommerce fulfillment services",
  "Win DTC/marketplace brands outsourcing order fulfillment", "DTC, Shopify and marketplace brands",
  "Add integrations (verified), shipping coverage proof, pricing link, Shopify sub-section, FAQ from PAA ('How much do fulfillment services cost?')."),
 ("B2B", "B2B Fulfillment", "https://onefulfillcenter.com/b2b-fulfillment/", "B2B fulfillment", "b2b fulfillment",
  "Win wholesale/case/pallet order fulfillment", "Brands, manufacturers and wholesalers selling to retailers and distributors",
  "Add 'What is B2B fulfillment?' definition and B2B vs B2C table (SERP is glossary-led), EDI/ASN/routing-guide detail, LTL process."),
 ("FBA", "Amazon FBA Prep", "https://onefulfillcenter.com/amazon-fba-prep/", "Amazon FBA preparation", "amazon fba prep services",
  "Win Amazon sellers looking for a prep center", "Amazon sellers: private label, wholesale, importers",
  "Add prep services list with Amazon requirements (cite Seller Central), turnaround, prep pricing, FNSKU labeling section, link to the replenishment page."),
 ("WH", "Warehousing", "https://onefulfillcenter.com/warehousing/", "Warehousing", "warehousing services",
  "Win outsourced/3PL warehousing buyers", "Businesses outgrowing their space or leaving in-house warehousing",
  "Add 'What is a 3PL warehouse?' block, receiving-to-shipping process, verified network, warehousing vs inventory storage explainer, FAQ."),
 ("KIT", "Kitting", "https://onefulfillcenter.com/kitting/", "Kitting", "kitting services",
  "Win kitting/assembly/bundling buyers", "Brands selling bundles, gift sets, sample kits and retail packs",
  "Add kit types with examples, BOM control, kitting for Amazon/retail/subscription, 'What is a kitting fee?' FAQ. Avoid electronics/PCB assembly terms."),
 ("PP", "Pick & Pack", "https://onefulfillcenter.com/pick-and-pack/", "Pick and pack", "pick and pack services",
  "Win pick-and-pack outsourcing searches", "Ecommerce brands outsourcing order processing",
  "Add pick-and-pack fee explanation (PAA), accuracy controls, packaging options, process visual."),
 ("RL", "Reverse Logistics", "https://onefulfillcenter.com/reverse-logistics/", "Reverse logistics", "reverse logistics services",
  "Win B2B/retail reverse logistics buyers", "Brands and retailers recovering value from returns",
  "Separate clearly from Returns Management; cover vendor returns, inspection/grading, repair routing. Don't target liquidation unless offered."),
 ("RM", "Returns Management", "https://onefulfillcenter.com/returns-management/", "Returns management", "returns processing",
  "Win DTC brands outsourcing returns processing", "DTC brands with consumer returns",
  "Lead with physical returns processing (not software); add RMA intake, inspection, restock, exchanges; mention working alongside returns apps."),
 ("XD", "Cross Docking", "https://onefulfillcenter.com/cross-docking/", "Cross docking", "cross docking services",
  "Win cross-dock buyers", "Importers and brands moving freight to outbound lanes",
  "Add 'What is cross docking?' block (head term is definitional), process, when it saves money, cross docking vs warehousing."),
 ("IS", "Inventory Storage", "https://onefulfillcenter.com/inventory-storage/", "Inventory storage", "inventory storage",
  "Win business storage / overflow / FBA-buffer buyers", "Sellers needing overflow, pallet or buffer storage",
  "Signal business (not self-storage) storage in title/H1; add pallet & overflow storage, FBA buffer stock (link replenishment page), storage pricing."),
 ("SUB", "Subscription Fulfillment", "https://onefulfillcenter.com/subscription-fulfillment/", "Subscription fulfillment", "subscription box fulfillment",
  "Win subscription box companies", "Subscription box businesses",
  "Use 'Subscription Box Fulfillment' in title/H1; add kitting + ship-wave process, variants, cost factors FAQ."),
 ("RET", "Retail Fulfillment", "https://onefulfillcenter.com/retail-fulfillment/", "Retail fulfillment", "retail fulfillment",
  "Win suppliers to big-box/specialty retail", "Suppliers to retailers needing replenishment and compliance",
  "Add 'What is retail fulfillment?' (guide-heavy SERP), store/DC replenishment, EDI and routing-guide compliance, chargeback prevention."),
]
CLUSTER_PAGE = {p[3]: p[0] for p in PAGES}
CLUSTER_PAGE.update({"Amazon FBA replenishment": "NEW-REPL", "Cost and pricing": "NEW-PRICE", "Industry-specific fulfillment": "NEW-IND",
                     "Geographic fulfillment": "NEW-LOC", "Informational logistics topics": "BLOG", "Software and technology": "SUPPORT", "Competitor brands": "COMPARE", "Off-topic": "NONE"})
PAGE_NAME = {p[0]: p[1] for p in PAGES}
PAGE_NAME.update({"NEW-REPL": "NEW: Amazon FBA Replenishment & Storage", "NEW-PRICE": "NEW: 3PL Pricing", "NEW-IND": "NEW: Industry pages (validate)",
                  "NEW-LOC": "NEW: Locations (verified facilities only)", "BLOG": "Blog", "SUPPORT": "Supporting content only", "COMPARE": "Comparison / alternatives page", "NONE": "Do not target"})
# Keyword-level overrides where a phrase belongs on a new page
OVERRIDE = [(r"shopify", "NEW-SHOP", "NEW: Shopify Fulfillment"), (r"small business|startups?", "NEW-SMB", "NEW: 3PL for Small Business"),
            (r"\bedi\b|routing guide", "NEW-EDI", "NEW: EDI & Retail Compliance Fulfillment"), (r"alternatives?|competitors?", "COMPARE", "Comparison / alternatives page")]
for _, key, name in OVERRIDE: PAGE_NAME[key] = name
def target_of(o):
    if o["cluster"] in ("Off-topic",): return "NONE"
    if o["intent"] in COMMERCIAL or o["cluster"] != "Informational logistics topics":
        for pat, key, _ in OVERRIDE:
            if re.search(pat, o["keyword"]) and o["cluster"] not in ("Software and technology", "Off-topic"): return key
    if o["cluster"] == "Informational logistics topics": return "BLOG"
    return CLUSTER_PAGE.get(o["cluster"], "NONE")
for o in K:
    o["page"] = target_of(o); o["page_name"] = PAGE_NAME[o["page"]]
PRIMARY = {p[0]: p[4] for p in PAGES}; PRIMARY["NEW-REPL"] = "amazon fba replenishment"
PRIMARY_SET = set(PRIMARY.values())
def role(o):
    k = o["keyword"]
    if k in PRIMARY_SET: return "Primary"
    if o["cluster"] in ("Off-topic",): return "Excluded"
    if o["intent"] == "Informational" or re.search(r"^(what|how|why|when|is|are|does|can)\b", k): return "Question / informational"
    if len(k.split()) <= 2 and (o["vol"] or 0) >= 5000: return "Head term"
    if len(k.split()) >= 4: return "Long-tail"
    return "Secondary"
for o in K: o["role"] = role(o)

def page_kw(pkey, n=12, roles=("Secondary", "Head term"), intents=COMMERCIAL):
    rs = [o for o in K if o["page"] == pkey and o["role"] in roles and o["intent"] in intents and o["keyword"] != PRIMARY.get(pkey)]
    rs.sort(key=lambda o: (-o["score"], -(o["vol"] or 0)))
    return rs[:n]

SEMANTIC = {
 "HOME": "third-party logistics, fulfillment network, warehousing, omnichannel, B2B and B2C, inventory visibility, carriers",
 "ECOM": "order sync, pick and pack, carrier rate shopping, 2-day shipping, returns, Shopify, marketplaces, SKU",
 "B2B": "case pick, pallet build, ASN, EDI 850/856, routing guide, LTL/FTL, chargebacks, retailer compliance",
 "FBA": "FNSKU, polybag, suffocation warning, bundling, carton labels, inbound shipment, Seller Central, prep requirements",
 "WH": "receiving, putaway, cycle counts, slotting, pallet positions, bin locations, distribution",
 "KIT": "bill of materials, bundles, gift sets, sample kits, assembly, finished SKU, value-added services",
 "PP": "pick paths, barcode scan, scan-to-pack, packing slip, dunnage, order accuracy",
 "RL": "RTV, inspection, grading, disposition, repair, recovery, refurbishment (only if offered)",
 "RM": "RMA, restock, exchanges, inspection, return label, refund trigger",
 "XD": "inbound freight, outbound lanes, dwell time, pallets, consolidation, transload (only if offered)",
 "IS": "pallet storage, overflow, bulk storage, short-term storage, buffer stock, FBA capacity",
 "SUB": "recurring kits, ship waves, variants, inserts, subscriber churn, monthly box",
 "RET": "store replenishment, DC, EDI, routing guide, ASN, chargebacks, omnichannel",
}
CANN_RISK = {"HOME": "ecommerce fulfillment", "WH": "inventory storage", "IS": "warehousing services", "RM": "reverse logistics", "RL": "returns processing", "B2B": "retail fulfillment", "RET": "b2b fulfillment", "FBA": "amazon fba replenishment"}
def compurls(cluster):
    th = {"Ecommerce fulfillment": "ecommerce", "B2B fulfillment": "b2b", "Amazon FBA preparation": "fba", "Warehousing": "warehous", "Kitting": "kitting", "Pick and pack": "pick",
          "Reverse logistics": "return", "Returns management": "return", "Cross docking": "cross", "Inventory storage": "storage", "Subscription fulfillment": "subscription", "Retail fulfillment": "retail", "Core 3PL": "homepage"}.get(cluster, "~")
    return "; ".join(f"{c['name'].split(' (')[0]}: {p['url']}" for c in COMP for p in c["pages"] if th in p.get("theme", "").lower() and str(p.get("url", "")).startswith("http"))[:900]
def serp_obs(k):
    s = SERPK.get(k)
    if not s: return "Not checked", "N/A"
    ofc = "Not in observed page-1 results (2026-11-27)" if not any("onefulfillcenter" in u for u in s["o"]) else "On page 1"
    return ofc, "; ".join(f"#{i + 1} {u}" for i, u in enumerate(s["o"][:5]))

page_rows = []
for key, name, url, cluster, prim, purpose, customer, improve in PAGES:
    o = kv(prim)
    sec = page_kw(key); lt = page_kw(key, 10, ("Long-tail",)); qs = [x for x in K if x["page"] == "BLOG" and x["topic"] == cluster]
    qs.sort(key=lambda x: -x["score"])
    ofc, comp = serp_obs(prim)
    page_rows.append(dict(key=key, page=name, url=url, purpose=purpose, customer=customer, primary=prim, volume=o["volume"] if o else "N/A", vol=o["vol"] if o else None,
        secondary="; ".join(x["keyword"] for x in sec), longtail="; ".join(x["keyword"] for x in lt), questions="; ".join(x["keyword"] for x in qs[:6]),
        clusters=cluster + (" + Cost and pricing (FAQ)" if key != "HOME" else " + all service clusters (routing)"), semantic=SEMANTIC.get(key, ""),
        intent=o["intent"] if o else "N/A", intent2=o["intent2"] if o else "", cpc=bidrange(o), comp=(o["comp"] or "N/A") if o else "N/A", ranking=ofc,
        competitor_urls=comp if comp != "N/A" else compurls(cluster), improvements=improve, score=o["score"] if o else None, cann=CANN_RISK.get(key, ""),
        kw_count=sum(1 for x in K if x["page"] == key)))

# ---------------- Phase 7: competitor analysis ----------------
SERVICE_THEMES = [("Ecommerce fulfillment", "ecommerce"), ("B2B fulfillment", "b2b"), ("Amazon FBA preparation", "fba"), ("Warehousing", "warehous"), ("Kitting", "kitting"),
                  ("Pick and pack", "pick"), ("Returns / reverse logistics", "return"), ("Cross docking", "cross"), ("Inventory storage", "storage"), ("Subscription fulfillment", "subscription"),
                  ("Retail / EDI", "retail"), ("Pricing page", "pricing"), ("Location pages", "location"), ("Integrations", "integration"), ("Industry pages", "industr"),
                  ("Comparison / alternatives", "compar"), ("Blog / resources", "blog")]
def has_page(c, t):
    nf = " ".join(c.get("services_not_found", [])).lower()
    hits = [p for p in c["pages"] if t in p.get("theme", "").lower() and str(p.get("url", "")).startswith("http")]
    if not hits: return "No"
    full = [p for p in hits if not re.search(r"only|blog|section|bullet|value-added|mention", p["theme"].lower()) and not re.search(r"/blog|/insights/|/resources/", p["url"])]
    return "Yes" if full else "Blog/partial"
comp_rows, comp_matrix = [], []
for c in COMP:
    name = c["name"].split(" (")[0]
    titles = " ".join((p.get("title") or "") + " " + (p.get("h1") or "") for p in c["pages"]).lower()
    shared = [t for t, th in SERVICE_THEMES[:11] if has_page(c, th) == "Yes"]
    excl = [t for t, th in SERVICE_THEMES[11:16] if has_page(c, th) != "No"]
    blogs = [p.get("title", "") for p in c["pages"] if re.search(r"blog|guide", p.get("theme", "").lower()) and p.get("title") and "N/A" not in p.get("title", "")]
    compkw = [p.get("title", "") for p in c["pages"] if re.search(r"compar|vs|alternative", p.get("theme", "").lower()) and p.get("title")]
    commercial_terms = sorted({t for t in ["3pl", "fulfillment services", "ecommerce fulfillment", "b2b fulfillment", "fba prep", "warehousing services", "kitting", "pick and pack", "returns management", "reverse logistics", "cross-docking", "pallet storage", "subscription box fulfillment", "retail fulfillment", "edi", "pricing", "shopify"] if t in titles})
    ser = [f"{s['k']} #{i + 1}" for s in SERP for i, u in enumerate(s["o"]) if u.startswith(c["domain"].replace("www.", "").rstrip("/"))]
    comp_rows.append([name, c["domain"], c.get("positioning", ""), "; ".join(shared), "; ".join(excl), "; ".join(commercial_terms), "; ".join(compkw)[:500],
                      "; ".join(blogs)[:500], "; ".join(ser) or "None in the 19 checked SERPs", "; ".join(c.get("services_not_found", []))[:500], "Crawl 2026-11-27; SERP 2026-11-27"])
    comp_matrix.append([name] + [has_page(c, th) for _, th in SERVICE_THEMES])

# ---------------- Gap analysis ----------------
OFC_HAS = {"Ecommerce fulfillment": "Yes", "B2B fulfillment": "Yes", "Amazon FBA preparation": "Yes", "Warehousing": "Yes", "Kitting": "Yes", "Pick and pack": "Yes",
           "Returns / reverse logistics": "Yes", "Cross docking": "Yes", "Inventory storage": "Yes", "Subscription fulfillment": "Yes", "Retail / EDI": "Yes (no EDI page)",
           "Pricing page": "No", "Location pages": "No", "Integrations": "No", "Industry pages": "No (homepage section only)", "Comparison / alternatives": "No", "Blog / resources": "Yes"}
GAP_CLUSTER = {"Pricing page": "Cost and pricing", "Location pages": "Geographic fulfillment", "Industry pages": "Industry-specific fulfillment", "Comparison / alternatives": "Competitor brands"}
gap_rows = []
for (theme, th), _ in zip(SERVICE_THEMES, range(99)):
    n_yes = sum(1 for c in COMP if has_page(c, th) == "Yes"); n_part = sum(1 for c in COMP if has_page(c, th) == "Blog/partial")
    cl = GAP_CLUSTER.get(theme, theme if theme in CLUSTER_PAGE else "")
    if theme == "Returns / reverse logistics": cl = "Returns management"
    if theme == "Retail / EDI": cl = "Retail fulfillment"
    ks = [o for o in K if o["cluster"] == cl and o["intent"] in COMMERCIAL] if cl else []
    t12 = [o for o in ks if o["tier"].startswith(("Tier 1", "Tier 2"))]
    top = sorted(ks, key=lambda o: -o["score"])[:5]
    gap = "Content gap: OneFulfillCenter has no page" if OFC_HAS[theme].startswith("No") else ("Opportunity: few competitors have a dedicated page" if n_yes <= 4 else "Competitive: most competitors have a page")
    gap_rows.append([theme, OFC_HAS[theme], n_yes, n_part, 10 - n_yes - n_part, len(ks), len(t12), "; ".join(f"{o['keyword']} ({o['volume']})" for o in top), gap])
kw_gap = []
for o in sorted([o for o in K if o["page"].startswith(("NEW", "COMPARE")) and o["intent"] in COMMERCIAL and o["cluster"] not in ("Competitor brands",)], key=lambda o: -o["score"])[:120]:
    kw_gap.append([o["keyword"], o["volume"], o["comp"] or "N/A", bidrange(o), o["intent"], o["score"], o["tier"], o["page_name"], "No existing OneFulfillCenter page matches this intent", MEASURED + " + " + EST])

# ---------------- Phase 8: cannibalisation ----------------
def count(p): return sum(1 for o in K if re.search(p, o["keyword"]) and o["intent"] in COMMERCIAL and o["cluster"] != "Off-topic")
CANN = [
 ("3PL fulfillment vs Ecommerce fulfillment", "Homepage vs /ecommerce-fulfillment/", r"3pl.*fulfil|ecommerce.*3pl|fulfillment services", "Separate page targeting",
  "Homepage owns provider-level terms ('3pl services', '3pl company', 'third party logistics provider'). /ecommerce-fulfillment/ owns 'ecommerce fulfillment services' and DTC/Shopify variants. '3pl ecommerce fulfillment' goes to the ecommerce page; the homepage links to it."),
 ("Amazon FBA prep vs Inventory storage", "/amazon-fba-prep/ vs /inventory-storage/", r"(fba|amazon).*(storage|warehouse)", "Separate pages + supporting section",
  "FBA prep page = labeling/bagging/bundling to Amazon rules. Inventory Storage = business/overflow/pallet storage. Amazon-specific storage terms go to the new replenishment page; both existing pages carry a short section linking there."),
 ("Warehousing vs Fulfillment warehouse", "/warehousing/ vs homepage & /ecommerce-fulfillment/", r"fulfillment warehouse|warehousing and fulfillment|warehouse and fulfillment", "Shared keyword cluster",
  "'warehousing and fulfillment' / 'fulfillment warehouse' describe the combined 3PL offer: homepage secondary. /warehousing/ keeps storage-and-handling terms ('warehousing services', 'outsourced warehousing', '3pl warehousing')."),
 ("Returns management vs Reverse logistics", "/returns-management/ vs /reverse-logistics/", r"returns? (processing|management|logistics)|reverse logistics", "Separate page targeting",
  "Returns Management = consumer DTC returns ('returns processing', RMA, restock, exchanges). Reverse Logistics = B2B/retail returns, vendor returns, repairs and recovery ('reverse logistics services/company'). 'returns logistics' sits on Reverse Logistics as a secondary because the SERP mixes both."),
 ("B2B fulfillment vs Retail fulfillment", "/b2b-fulfillment/ vs /retail-fulfillment/", r"b2b|wholesale|retail", "Separate pages + new EDI page",
  "B2B = wholesale/distributor case & pallet orders. Retail = store/DC replenishment and retailer compliance. EDI/routing-guide terms move to a new /edi-fulfillment/ page linked from both."),
 ("Amazon FBA replenishment vs Amazon FBA prep", "/amazon-fba-prep/ vs /amazon-fba-replenishment/ (new)", r"replenish|fba (inventory )?storage|awd", "Separate pages",
  "Different jobs: prep = making units Amazon-compliant; replenishment = storing in a US warehouse and sending stock to FBA on demand (core value proposition). The prep page links to replenishment as the next step."),
 ("Warehousing vs Inventory storage", "/warehousing/ vs /inventory-storage/ vs /solutions/warehousing-and-inventory-storage/", r"warehouse storage|storage warehouse|warehousing services|inventory storage", "Separate pages + consolidate legacy page",
  "/warehousing/ = full-service 3PL warehousing. /inventory-storage/ = storage-first (overflow, pallet, buffer). 301 the legacy /solutions/ page to /warehousing/."),
 ("B2B fulfillment vs legacy B2C/B2B solutions page", "/b2b-fulfillment/ vs /solutions/b2c-b2b-wholesale-fulfillment/", r"b2b|wholesale", "Content consolidation",
  "The legacy page is thin (368 words) and duplicates intent: 301 it to /b2b-fulfillment/."),
]
cann_rows = [[a, b, c_ and count(c_), d, e] for a, b, c_, d, e in CANN]

# ---------------- Phase 9: new pages ----------------
NEW = [
 ("Amazon FBA Replenishment & Storage", "/amazon-fba-replenishment/", "amazon fba replenishment", "Commercial", "Amazon sellers avoiding sending all stock to FBA", "No dedicated page among the 10 competitors (AMZ Prep closest)",
  "How it works (receive > store > prep > ship to FBA); why not send everything to Amazon (capacity limits, storage fees); prep included; inventory visibility; pricing model; FAQ", "From /amazon-fba-prep/, /inventory-storage/, /warehousing/, homepage, FBA blog posts", "High"),
 ("3PL Pricing", "/3pl-pricing/", "3pl pricing", "Commercial investigation", "All late-stage evaluators", "ShipBob /pricing/, ShipMonk /pricing, AMZ Prep pricing + calculator, Prep Prime pricing + storage calculator",
  "Pricing model by service (receiving, storage, pick & pack, kitting, FBA prep, returns); what changes the cost; example scenarios; quote CTA. Publish only real pricing.", "From every service page FAQ, homepage", "High (needs pricing input)"),
 ("Shopify Fulfillment", "/shopify-fulfillment/", "shopify fulfillment service", "Transactional", "Shopify DTC brands", "Red Stag 'Shopify 3PL', Saddle Creek Shopify landing page",
  "Integration flow, order and inventory sync, pricing, FAQ. Verify the integration first.", "From /ecommerce-fulfillment/, homepage", "High (verify integration)"),
 ("3PL for Small Business", "/3pl-for-small-business/", "3pl for small business", "Transactional", "Small and early-stage sellers", "SERP led by listicles and Reddit",
  "Minimums, onboarding, pricing, when to switch to a 3PL, FAQ", "From homepage, pricing, 'fulfillment strategies for small businesses' post", "Medium-High"),
 ("EDI & Retail Compliance Fulfillment", "/edi-fulfillment/", "edi fulfillment", "Commercial investigation", "Suppliers to big-box retail", "ShipBob EDI fulfillment + 9 retailer EDI pages; Flowspace EDI page",
  "EDI documents (850/856/810), routing guides, labeling compliance, chargeback prevention, supported retailers (verified only)", "From /b2b-fulfillment/, /retail-fulfillment/", "Medium"),
 ("ShipBob Alternatives", "/compare/shipbob-alternatives/", "shipbob alternatives", "Comparison", "Brands switching providers", "Red Stag ~19 vs/alternatives pages; AMZ Prep 'ShipBob Competitors'; ShipMonk compare page",
  "Who should switch, fair comparison table (verified facts), migration steps, FAQ", "From pricing page, footer", "Medium"),
 ("Multichannel Fulfillment", "/multichannel-fulfillment/", "multi channel fulfillment", "Commercial investigation", "Brands selling on several marketplaces + B2B", "Saddle Creek omnichannel page; Stord homepage",
  "Channels supported, one inventory pool, allocation rules. Position against Amazon MCF, which dominates the SERP.", "From homepage, ecommerce, B2B", "Low-Medium"),
 ("US Warehouse for International Sellers", "/us-warehouse-for-international-sellers/", "us warehouse for international sellers", "Commercial", "Importers and non-US brands", "Not covered by the 10 competitors",
  "Receiving imports, storage, FBA replenishment, B2B/DTC from the US, FAQ on customs (link out)", "From warehousing, cross-docking", "Medium"),
 ("Locations (verified facilities only)", "/locations/", "3pl florida", "Local commercial", "Buyers needing regional coverage", "ShipBob ~620, Flowspace ~627, Red Stag ~150 templated city pages",
  "One page per verified facility: services, shipping zones, photos. Kissimmee, FL is the only verified address.", "From homepage map", "Conditional"),
 ("Industry pages", "/industries/<industry>/", "cosmetics fulfillment", "Commercial", "Industry buyers", "ShipBob ~50 industry pages; ShipMonk apparel/beauty/supplements; Stord beauty/CPG/F&B",
  "Industry challenges, services used, compliance, FAQ - only for the 8 industries on the homepage", "From homepage Industries section + matching blog posts", "Medium"),
]
new_rows = []
for name, url, kw, intent, cust, comps, content, links, pri in NEW:
    o = kv(kw)
    rel = [x for x in K if x["page_name"] == PAGE_NAME.get({"/amazon-fba-replenishment/": "NEW-REPL", "/3pl-pricing/": "NEW-PRICE", "/shopify-fulfillment/": "NEW-SHOP", "/3pl-for-small-business/": "NEW-SMB", "/edi-fulfillment/": "NEW-EDI", "/compare/shipbob-alternatives/": "COMPARE", "/locations/": "NEW-LOC", "/industries/<industry>/": "NEW-IND"}.get(url, ""), "~") and x["intent"] in COMMERCIAL]
    new_rows.append([name, url, kw, o["volume"] if o else "N/A", (o["comp"] or "N/A") if o else "N/A", bidrange(o), intent, cust, comps, content, links, pri, len(rel)])

# ---------------- Phase 10: blogs ----------------
BLOG = [
 ("What Is a 3PL? How Third-Party Logistics Works", "what is a 3pl", "third party logistics; what is a 3pl warehouse; what does a 3pl do", "Doesn't know if a 3PL fits", "Homepage", "Compare our 3PL services"),
 ("What Is Cross-Docking? Process, Types and Costs", "what is cross docking", "cross docking; cross docking logistics", "Wants to move freight faster", "/cross-docking/", "Ask about cross-docking"),
 ("FNSKU Labels: How to Create, Print and Apply Them", "fnsku label", "fnsku labeling; amazon fnsku barcode; how to print fnsku labels", "FBA shipments rejected for labels", "/amazon-fba-prep/", "Let us label it for you"),
 ("FBA vs FBM (and the Hybrid Model With a 3PL)", "fba vs fbm", "amazon fba vs fbm; fba vs 3pl", "Choosing an Amazon fulfillment model", "/amazon-fba-replenishment/", "Store with us, replenish FBA"),
 ("Amazon FBA vs a 3PL: Costs, Control and Capacity Limits", "fba vs 3pl", "amazon fba vs 3pl; amazon fba alternatives; amazon awd vs 3pl", "Amazon storage limits and fees", "/amazon-fba-replenishment/", "See replenishment pricing"),
 ("Reverse Logistics: Process, Costs and How a 3PL Handles It", "what is reverse logistics", "reverse logistics; 5 rs of reverse logistics", "Returns lose value", "/reverse-logistics/", "Talk to us about returns"),
 ("How to Choose a 3PL: 15 Questions to Ask", "how to choose a 3pl", "how to choose a 3pl provider; questions to ask a 3pl", "Comparing providers", "Homepage", "Get a quote"),
 ("How Much Does a 3PL Cost? Pricing Models Explained", "how much does a 3pl cost", "3pl cost; 3pl pricing model; 3pl cost per order", "Budgeting for outsourcing", "/3pl-pricing/", "See our pricing"),
 ("What Is B2B Fulfillment? Cases, Pallets and EDI", "what is b2b fulfillment", "b2b vs b2c fulfillment; what is wholesale fulfillment", "Wholesale orders are hard in-house", "/b2b-fulfillment/", "Get B2B fulfillment"),
 ("EDI Compliance for Retail Suppliers", "edi compliance", "what is edi compliance; retail edi compliance", "Chargebacks from retailers", "/edi-fulfillment/", "Get compliant shipments"),
 ("How to Prepare Products for Amazon FBA", "how to prepare products for amazon fba", "amazon prep requirements; fba packaging requirements", "Prep rules are confusing", "/amazon-fba-prep/", "Use our prep center"),
 ("How to Send Inventory to Amazon FBA (Step by Step)", "how to send inventory to amazon fba", "amazon fba inbound; fba shipment preparation", "First FBA shipment", "/amazon-fba-prep/", "We ship to FBA for you"),
 ("What Is Kitting? Examples, Costs and Kitting vs Bundling", "what is kitting", "kitting; product kitting; kitting fee", "Wants bundles assembled", "/kitting/", "Quote a kitting project"),
 ("Pick and Pack Fulfillment: Process and Fees", "what is pick and pack", "pick and pack; pick and pack fees", "Packing errors and slow orders", "/pick-and-pack/", "Outsource pick and pack"),
 ("What Is Order Fulfillment? The 6-Step Process", "what is order fulfillment", "order fulfillment process; order fulfillment", "Learning the basics", "/ecommerce-fulfillment/", "See ecommerce fulfillment"),
 ("3PL vs In-House Fulfillment", "3pl vs in house fulfillment", "in house vs outsourced fulfillment; outsourced vs in house warehousing", "Deciding to outsource", "Homepage", "Get a quote"),
 ("Fulfillment Center vs Warehouse: What's the Difference?", "fulfillment center vs warehouse", "3pl vs warehouse; what is a fulfillment center", "Choosing a facility type", "/warehousing/", "Explore warehousing"),
 ("What Is Amazon AWD, and When a 3PL Is Better", "what is amazon awd", "amazon awd vs 3pl; amazon fba capacity limits", "Amazon capacity limits", "/amazon-fba-replenishment/", "Compare with our storage"),
 ("Best 3PL Companies for Small Business (How to Compare)", "best 3pl for small business", "best 3pl companies; best fulfillment companies", "Shortlisting providers", "/3pl-for-small-business/", "See if we're a fit"),
 ("What Is Omnichannel Fulfillment?", "what is omnichannel fulfillment", "omnichannel fulfillment; multichannel fulfillment", "Selling on many channels", "/multichannel-fulfillment/", "Unify your inventory"),
 ("What Is Subscription Box Fulfillment?", "what is subscription box fulfillment", "subscription box fulfillment; subscription box fulfillment cost", "Launching a subscription box", "/subscription-fulfillment/", "Plan your box program"),
 ("What Is Retail Fulfillment?", "what is retail fulfillment", "retail fulfillment; retail distribution", "Supplying retailers", "/retail-fulfillment/", "Talk retail fulfillment"),
]
blog_rows = []
for title, kw, rel, prob, page, cta in BLOG:
    o = kv(kw)
    pri = "High" if o and (o["vol"] or 0) >= 500 else "Medium" if o and o["vol"] else "Low (no KP volume - supports conversion)"
    blog_rows.append([title, kw, o["volume"] if o else "N/A (not in KP data)", (o["comp"] or "N/A") if o else "N/A", rel, (o["intent"] if o else "Informational"), prob, page, cta, pri])

# ---------------- Phase 12 lists ----------------
commercial = [o for o in K if o["intent"] in ("Transactional", "Commercial investigation", "Comparison") and o["cluster"] not in ("Off-topic", "Competitor brands", "Software and technology", "Geographic fulfillment") and o["tier"].startswith(("Tier 1", "Tier 2"))]
top50 = []
seen = set()
for o in sorted(commercial, key=lambda o: (-o["score"], -(o["vol"] or 0))):
    if o["near_dup_key"] in seen: continue
    seen.add(o["near_dup_key"]); top50.append(o)
    if len(top50) == 50: break
longtail = [o for o in sorted(K, key=lambda o: (-o["score"], -(o["vol"] or 0))) if o["role"] == "Long-tail" and o["intent"] in COMMERCIAL and o["cluster"] not in ("Off-topic", "Competitor brands", "Software and technology")][:40]
bids = [o for o in sorted(K, key=lambda o: -(o["bid_high"] or 0)) if o["intent"] in COMMERCIAL and o["cluster"] not in ("Off-topic", "Competitor brands", "Software and technology") and (o["bid_high"] or 0) >= 40][:60]
noto = sorted([o for o in K if o["cluster"] in ("Off-topic", "Software and technology", "Competitor brands") and (o["vol"] or 0) >= 500], key=lambda o: -(o["vol"] or 0))[:150]
geo = sorted([o for o in K if o["cluster"] == "Geographic fulfillment" or (o["geo"] and o["geo"] not in ("US-wide",) and o["cluster"] != "Off-topic")], key=lambda o: (-o["score"], -(o["vol"] or 0)))
VERIFIED = r"florida|orlando|kissimmee"; CLAIMED = r"los angeles|\bla\b|dallas|dfw|fort worth|chicago|atlanta|newark|new jersey|california|texas|illinois|georgia"
def geo_status(k):
    if re.search(VERIFIED, k): return "Verified address (Kissimmee, FL)"
    if re.search(CLAIMED, k): return "Claimed on site map (superhub) - verify before a page"
    if "near me" in k: return "Needs Google Business Profile at a real facility"
    return "No known facility - research only"

ROADMAP = [
 ("Days 1-30", "Technical", "Remove the 3 redirecting URLs from sitemap.ts; 301 both /solutions/ pages; add H1 to /request-demo/", "Dev", "0 redirecting URLs in sitemap; legacy URLs 301"),
 ("Days 1-30", "Measurement", "Verify Search Console, submit sitemap, record baseline; connect Ahrefs for KD and rank tracking", "Marketing", "GSC baseline captured"),
 ("Days 1-30", "On-page", "Homepage: title/H1 to '3pl services'; unify brand name", "Content", "Homepage live with new targeting"),
 ("Days 1-30", "On-page", "Apply the page map to Ecommerce, Amazon FBA Prep, Warehousing, Kitting, Cross Docking, Pick & Pack (titles, H1s, definitions, FAQ)", "Content", "6 pages updated"),
 ("Days 1-30", "Trust", "Create /about/ and a real /contact/ page", "Content + Dev", "Pages live"),
 ("Days 31-60", "On-page", "Update B2B, Retail, Returns, Reverse Logistics, Inventory Storage, Subscription pages per the page map", "Content", "12/12 service pages updated"),
 ("Days 31-60", "New pages", "Publish /amazon-fba-replenishment/ and /3pl-pricing/ (with real pricing); /shopify-fulfillment/ after integration check", "Content + Sales", "3 new pages indexed"),
 ("Days 31-60", "Blog", "Publish the 6 highest-volume posts: What is a 3PL, cross-docking, FNSKU labels, FBA vs FBM, FBA vs 3PL, reverse logistics", "Content", "6 posts live, each linking to its service page"),
 ("Days 31-60", "Off-page", "3PL / prep-center directory listings; outreach to 'best 3PL' list authors; Google Business Profile for Kissimmee", "Marketing", "10+ relevant citations"),
 ("Days 61-90", "Optimization", "Rewrite titles for pages with impressions but low CTR; strengthen queries at positions 5-20", "Content", "CTR and position movement vs baseline (tracked, not promised)"),
 ("Days 61-90", "New pages", "Go/no-go on EDI, small business, ShipBob alternatives, locations and industry pages using this workbook + GSC data", "Marketing + Ops", "Decision logged per page"),
 ("Days 61-90", "Competitive", "Re-run gap with Ahrefs organic data", "Marketing", "Updated gap list"),
 ("KPIs", "Measurement", "Non-brand clicks and impressions to service pages; Tier 1 keywords in top 20/top 10; organic quote/demo submissions; indexed pages", "Marketing", "Report at day 30/60/90. No first-page or #1 ranking is promised."),
]

# ---------------- Excel ----------------
HF = PatternFill("solid", fgColor="1F3864"); HFont = Font(bold=True, color="FFFFFF")
def sheet(wb, title, headers, rows, widths=None):
    ws = wb.create_sheet(title[:31]); ws.append(headers)
    for c in ws[1]: c.fill, c.font, c.alignment = HF, HFont, Alignment(wrap_text=True, vertical="top")
    for r in rows: ws.append(r)
    ws.freeze_panes = "B2"; ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{max(2, len(rows) + 1)}"
    for i, h in enumerate(headers, 1):
        smp = [len(str(r[i - 1])) for r in rows[:80] if i - 1 < len(r) and r[i - 1] is not None]
        ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(h) or min(55, max(12, len(h) * 0.9 + 2, *(smp or [10])))
    for r in ws.iter_rows(min_row=2):
        for c in r: c.alignment = Alignment(wrap_text=True, vertical="top")
    return ws
KHDR = ["Keyword", "Avg Monthly Searches (KP range)", "KP Export Value", "3-Month Change", "YoY Change", "Google Ads Competition", "Competition Index", "Top-of-Page Bid Low (USD)",
        "Top-of-Page Bid High (USD)", "Location", "Language", "Research Date", "Metric Source File", "All Source Exports", "In Multiple Service Exports", "Seed Keyword",
        "Near-Duplicate Of", "Missing Metrics", "Cluster", "Topic", "Primary Intent", "Secondary Intent", "Intent Note", "Keyword Role", "Business Relevance (1-10)",
        "Commercial Intent (1-10)", "Search Demand (1-10)", "Ranking Feasibility (1-10, estimate)", "Conversion Potential (1-10)", "Opportunity Score", "Priority Tier",
        "Recommended Page", "Irrelevance / Exclusion Reason", "Data Type"]
def krow(o):
    return [o["keyword"], o["volume"], o["vol"], o["m3"] or "N/A", o["yoy"] or "N/A", o["comp"] or "N/A", int(o["idx"]) if str(o["idx"]).isdigit() else None, o["bid_low"], o["bid_high"],
            o["location"], o["language"], o["research_date"], o["metric_source"], o["sources"], "Yes" if o["multi_export"] else "No", "Yes" if o["is_seed"] else "No",
            o["near_dup_of"], o["missing"], o["cluster"], o["topic"], o["intent"], o["intent2"], o["intent_note"], o["role"], o["relevance"], o["commercial"], o["demand"],
            o["feasibility"], o["conversion"], o["score"], o["tier"], o["page_name"], o["irrelevant"], "KP metrics measured; classification, scores and page = analyst"]
KW = {"Irrelevance / Exclusion Reason": 45, "Intent Note": 40, "All Source Exports": 30}
TORD = {"Tier 1 - High-priority commercial": 0, "Tier 2 - Strong supporting": 1, "Tier 3 - Long-tail / low demand": 2, "Tier 4 - Informational": 3, "Separate list": 4, "Do not target": 5}
def sorted_k(rs): return sorted(rs, key=lambda o: (TORD[o["tier"]], -o["score"], -(o["vol"] or 0)))

wb = Workbook(); wb.remove(wb.active)
cnt = Counter(o["tier"] for o in K)
readme = [
 ("Workbook", "OneFulfillCenter - SEO keyword strategy (Phases 1-12)"), ("Research date", DATE), ("Market", "United States, English"),
 ("Inputs", f"{len(M['sources'])} Google Keyword Planner exports ({M['raw_count']:,} rows): 16 'Discover new keywords' idea exports (US, English, 2026-11-27) + 1 'Get search volume' plan export of 660 seed keywords (US, All languages, 2026-11-28). Plus the site crawl, competitor crawl (10 competitors, ~210 pages) and 19 live Google US SERPs (2026-11-27)."),
 ("Consolidation", f"{len(K):,} unique keywords after lower-casing, whitespace and quote normalization. Exact duplicates merged; every source export is listed per keyword. Near-duplicates (plural, word order, -ing/-ed) are linked, not removed. Primary metrics come from the English idea export where available, otherwise from the seed plan; the seed-plan volume is kept separately."),
 ("Measured vs estimated", "MEASURED (Keyword Planner): average monthly searches, 3-month and YoY change, Google Ads competition and index, bids, monthly searches. OBSERVED: Google SERP positions on 2026-11-27 (snapshot). ANALYST CLASSIFICATION / ESTIMATE: intent, cluster, relevance, ranking feasibility, opportunity score, tier, page mapping and all recommendations."),
 ("Not available", "Organic keyword difficulty, ranking history, competitor organic keyword sets, traffic estimates and backlinks (Ahrefs not authorized; no Semrush/OpenSEO). Keyword Planner 'website discovery' data was not used as competitor rankings."),
 ("Volume ranges", "The Ads account has no recent spend, so volumes are bucketed: 50 = 10-100, 500 = 100-1K, 5,000 = 1K-10K, 50,000 = 10K-100K, 500,000 = 100K-1M."),
 ("Scoring", "Opportunity score = 25% business relevance + 25% commercial intent + 20% search demand + 20% ranking feasibility + 10% conversion potential (each 1-10). Relevance: cluster baseline (seed relevance where the keyword was a seed); off-topic = 1. Commercial intent: Transactional 10, Commercial 8, Local 8, Comparison 7, Informational 3, Navigational 2; +1 if the high bid is $40+. Demand: 10-100 = 3, 100-1K = 6, 1K-10K = 8, 10K-100K = 9, 100K+ = 10, no data = 1. Feasibility (estimate): cluster baseline from who ranks on page 1 (enterprise/software/listicle-heavy SERPs score lower), +2 for 10-100 volume, -1 for 1K+ volume, +1 for 4+ words. Conversion: by intent, +1 for FBA/storage clusters."),
 ("Tiers", "Tier 1: score >= 7.5 and demand >= 100-1K, non-informational. Tier 2: score >= 7.0. Tier 3: remaining commercial (mostly long-tail / low demand). Tier 4: informational (blog). 'Separate list': software and competitor brands. 'Do not target': off-topic (reason given). High-volume off-topic keywords can never reach a tier."),
 ("Off-topic rules", "Job searches, account lookups, non-US places, training, consumer self-storage, racking/real estate, retailer-owned facilities, liquidation/refurbishment, distributor intent, co-packing, regulated products, cold chain, and keywords containing terms outside OneFulfillCenter's service vocabulary or a company name (flagged 'review'). Nothing was deleted; every keyword stays in the Master sheet with its reason."),
 ("Counts", "; ".join(f"{k}: {v:,}" for k, v in sorted(cnt.items(), key=lambda kv: TORD[kv[0]]))),
]
ws = wb.create_sheet("README & Methodology")
for a, b in readme: ws.append([a, b])
ws.column_dimensions["A"].width = 26; ws.column_dimensions["B"].width = 150
for r in ws.iter_rows():
    r[0].font = Font(bold=True)
    for c in r: c.alignment = Alignment(wrap_text=True, vertical="top")

sheet(wb, "1 Master Keyword Database", KHDR, [krow(o) for o in sorted_k(K)], KW)
PHDR = ["Page", "URL", "Page Purpose", "Target Customer", "Primary Keyword", "Primary Search Volume (KP)", "Secondary Keywords", "Long-tail Keywords", "Question Keywords (blog support)",
        "Related Clusters", "Related Semantic Terms", "Search Intent", "Secondary Intent", "CPC Range (top-of-page bids)", "Google Ads Competition", "Current Ranking (observed)",
        "Competitor Ranking / Page URLs", "Recommended Content Improvements", "Keyword Opportunity Score", "Cannibalisation Watch", "Keywords Mapped"]
def prow(p): return [p["page"], p["url"], p["purpose"], p["customer"], p["primary"], p["volume"], p["secondary"], p["longtail"], p["questions"], p["clusters"], p["semantic"], p["intent"],
                     p["intent2"], p["cpc"], p["comp"], p["ranking"], p["competitor_urls"], p["improvements"], p["score"], p["cann"], p["kw_count"]]
PW = {"Secondary Keywords": 50, "Long-tail Keywords": 45, "Competitor Ranking / Page URLs": 50, "Recommended Content Improvements": 55, "Question Keywords (blog support)": 40}
sheet(wb, "2 Homepage Keyword Mapping", PHDR, [prow(page_rows[0])], PW)
for i, p in enumerate(page_rows[1:], 3):
    rows = [prow(p)] + [[""] * len(PHDR)] + [["Keyword", "KP range", "Bid range", "Competition", "Intent", "Role", "Score", "Tier", "Recommended page"] + [""] * (len(PHDR) - 9)]
    ks = sorted_k([o for o in K if o["page"] == p["key"]])
    rows += [[o["keyword"], o["volume"], bidrange(o), o["comp"] or "N/A", o["intent"], o["role"], o["score"], o["tier"], o["page_name"]] + [""] * (len(PHDR) - 9) for o in ks]
    sheet(wb, f"{i} {p['page']}"[:31], PHDR, rows, PW)
home_ks = sorted_k([o for o in K if o["page"] == "HOME"])
wb["2 Homepage Keyword Mapping"].append([""] * len(PHDR))
wb["2 Homepage Keyword Mapping"].append(["Keyword", "KP range", "Bid range", "Competition", "Intent", "Role", "Score", "Tier"])
for o in home_ks: wb["2 Homepage Keyword Mapping"].append([o["keyword"], o["volume"], bidrange(o), o["comp"] or "N/A", o["intent"], o["role"], o["score"], o["tier"]])

sheet(wb, "15 Competitor Keyword Analysis", ["Competitor", "Domain", "Positioning (from site)", "Shared Service Clusters (dedicated pages)", "Page Types OneFulfillCenter Lacks",
      "Commercial Terms in Their Titles/H1s", "Comparison Pages / Keywords", "Blog Topics Seen", "Observed Google Page-1 Positions (19 SERPs)", "Services Without a Dedicated Page", "Source"],
      comp_rows, {"Positioning (from site)": 45, "Blog Topics Seen": 50, "Comparison Pages / Keywords": 45, "Services Without a Dedicated Page": 45})
ws = wb["15 Competitor Keyword Analysis"]; ws.append([]); ws.append(["Coverage matrix"] + [t for t, _ in SERVICE_THEMES])
for r in comp_matrix: ws.append(r)
sheet(wb, "16 Keyword Gap Analysis", ["Service / Page Type", "OneFulfillCenter Page", "Competitors With Dedicated Page", "Competitors Blog/Partial Only", "Competitors Without",
      "Commercial Keywords in Cluster", "Tier 1-2 Keywords", "Top Keywords (KP range)", "Gap Assessment"], gap_rows, {"Top Keywords (KP range)": 60})
ws = wb["16 Keyword Gap Analysis"]; ws.append([]); ws.append(["Keyword-level gaps: commercial keywords with no matching existing page"])
ws.append(["Keyword", "KP range", "Competition", "Bid range", "Intent", "Score", "Tier", "Proposed page", "Gap", "Data type"])
for r in kw_gap: ws.append(r)
sheet(wb, "17 New Landing Page Opportun.", ["Page", "Proposed URL", "Primary Keyword", "Search Volume (KP)", "Google Ads Competition", "Bid Range", "Search Intent", "Customer Segment",
      "Competitor Examples (verified)", "Content Recommendations", "Internal Linking", "Priority", "Commercial Keywords Mapped"], new_rows, {"Content Recommendations": 55, "Competitor Examples (verified)": 45})
sheet(wb, "18 Blog Keyword Opportunities", ["Blog Title", "Target Keyword", "Search Volume (KP)", "Google Ads Competition", "Related Keywords", "Search Intent", "Customer Problem",
      "Relevant Service Page", "Suggested CTA", "Content Priority"], blog_rows, {"Blog Title": 50})
sheet(wb, "19 Keyword Cannibalisation", ["Overlap", "Pages", "Commercial Keywords at Risk (count)", "Decision", "Assignment & Reasoning"], cann_rows, {"Assignment & Reasoning": 80})
hp = sorted_k([o for o in K if o["tier"].startswith(("Tier 1", "Tier 2")) and o["intent"] in COMMERCIAL])
sheet(wb, "20 High-Priority Commercial", KHDR, [krow(o) for o in hp], KW)
sheet(wb, "21 Geographic Opportunities", ["Keyword", "KP range", "Bid range", "Competition", "Location", "Facility Status", "Intent", "Score", "Recommendation"],
      [[o["keyword"], o["volume"], bidrange(o), o["comp"] or "N/A", o["geo"], geo_status(o["keyword"]), o["intent"], o["score"],
        "Eligible for a location page" if geo_status(o["keyword"]).startswith("Verified") else "Do not build a page until a facility is confirmed"] for o in geo])
sheet(wb, "22 90-Day SEO Roadmap", ["Stage", "Workstream", "Action", "Owner", "KPI / Success Measure"], [list(r) for r in ROADMAP], {"Action": 70, "KPI / Success Measure": 50})

# Final recommendations sheets (Phase 12)
sheet(wb, "Top 50 Commercial Keywords", ["Rank", "Keyword", "KP range", "Bid range", "Competition", "Intent", "Score", "Tier", "Recommended Page"],
      [[i, o["keyword"], o["volume"], bidrange(o), o["comp"] or "N/A", o["intent"], o["score"], o["tier"], o["page_name"]] for i, o in enumerate(top50, 1)])
sheet(wb, "Best Long-tail Keywords", ["Keyword", "KP range", "Bid range", "Competition", "Intent", "Score", "Recommended Page"],
      [[o["keyword"], o["volume"], bidrange(o), o["comp"] or "N/A", o["intent"], o["score"], o["page_name"]] for o in longtail])
sheet(wb, "Strong Bids + Commercial", ["Keyword", "KP range", "Bid Low", "Bid High", "Competition", "Intent", "Score", "Recommended Page"],
      [[o["keyword"], o["volume"], o["bid_low"], o["bid_high"], o["comp"] or "N/A", o["intent"], o["score"], o["page_name"]] for o in bids])
sheet(wb, "Do Not Target", ["Keyword", "KP range", "Cluster", "Reason"], [[o["keyword"], o["volume"], o["cluster"], o["irrelevant"] or ("Software buyers - different audience" if o["cluster"] == "Software and technology" else "Competitor brand (navigational)")] for o in noto], {"Reason": 70})
out = os.path.join(HERE, "OneFulfillCenter-SEO-Keyword-Strategy-2026-11-28.xlsx"); wb.save(out)

# ---------------- dashboard data ----------------
def slim(o):
    return dict(k=o["keyword"], v=o["volume"], n=o["vol"], m3=o["m3"], yoy=o["yoy"], c=o["comp"], bl=o["bid_low"], bh=o["bid_high"], cl=o["cluster"], tp=o["topic"],
                i=o["intent"], i2=o["intent2"], r=o["role"], s=o["score"], t=o["tier"].split(" - ")[0], p=o["page_name"], x=o["irrelevant"], src=o["sources"], nd=o["near_dup_of"])
CL = []
for c in sorted({o["cluster"] for o in K}):
    ks = [o for o in K if o["cluster"] == c]
    head = max(ks, key=lambda o: (o["vol"] or 0, -len(o["keyword"])))
    CL.append(dict(cluster=c, total=len(ks), commercial=sum(1 for o in ks if o["intent"] in COMMERCIAL), tier1=sum(1 for o in ks if o["tier"].startswith("Tier 1")),
                   tier2=sum(1 for o in ks if o["tier"].startswith("Tier 2")), high_demand=sum(1 for o in ks if (o["vol"] or 0) >= 500),
                   head=head["keyword"], head_vol=head["volume"], page=PAGE_NAME.get(CLUSTER_PAGE.get(c, "NONE")),
                   primary=PRIMARY.get(CLUSTER_PAGE.get(c, ""), ""), avg_bid=round(sum(o["bid_high"] for o in ks if o["bid_high"]) / max(1, sum(1 for o in ks if o["bid_high"])), 2)))
dash = dict(
    stats=dict(raw=M["raw_count"], unique=len(K), exports=len(M["sources"]), relevant=sum(1 for o in K if o["cluster"] not in ("Off-topic",)),
               tier1=cnt["Tier 1 - High-priority commercial"], tier2=cnt["Tier 2 - Strong supporting"], tier3=cnt["Tier 3 - Long-tail / low demand"], tier4=cnt["Tier 4 - Informational"],
               separate=cnt["Separate list"], excluded=cnt["Do not target"], near_dups=sum(1 for o in K if o["near_dup_of"]), multi=sum(1 for o in K if o["multi_export"])),
    clusters=CL, pagemap=page_rows, top50=[slim(o) for o in top50], longtail=[slim(o) for o in longtail], bids=[slim(o) for o in bids], notarget=[slim(o) for o in noto],
    scatter=[slim(o) for o in sorted([o for o in K if o["tier"].startswith(("Tier 1", "Tier 2", "Tier 4"))], key=lambda o: -o["score"])[:600]],
    newpages=[dict(zip(["name", "url", "primary", "volume", "competition", "bid_range", "intent", "customer", "competitors", "content", "links", "priority", "kw_count"], r)) for r in new_rows],
    blog=[dict(zip(["title", "keyword", "volume", "competition", "related", "intent", "problem", "page", "cta", "priority"], r)) for r in blog_rows],
    cannibal=[dict(zip(["conflict", "pages", "at_risk", "decision", "assignment"], r)) for r in cann_rows],
    companalysis=[dict(zip(["name", "domain", "positioning", "shared", "lacks", "terms", "comparison", "blogs", "serp", "not_found", "source"], r)) for r in comp_rows],
    compmatrix=dict(themes=[t for t, _ in SERVICE_THEMES], rows=comp_matrix),
    gaps=[dict(zip(["theme", "ofc", "yes", "partial", "none", "commercial", "t12", "top", "assessment"], r)) for r in gap_rows],
    kwgap=[dict(zip(["keyword", "volume", "competition", "bid_range", "intent", "score", "tier", "page"], r[:8])) for r in kw_gap],
    geo=[dict(k=o["keyword"], v=o["volume"], n=o["vol"], bh=o["bid_high"], bl=o["bid_low"], c=o["comp"], loc=o["geo"], status=geo_status(o["keyword"]), s=o["score"]) for o in geo],
    roadmap=[dict(zip(["stage", "workstream", "action", "owner", "kpi"], r), step=i) for i, r in enumerate(ROADMAP, 1)],
    sources=[dict(file=s[0], group=s[1], location=s[2], language=s[3], date=s[4], tool=s[5]) for s in M["sources"]],
)
json.dump(dash, open(os.path.join(HERE, "dashboard-strategy.json"), "w"))
json.dump([slim(o) for o in sorted_k(K)], open(os.path.join(HERE, "dashboard-master.json"), "w"), separators=(",", ":"))
print(out, len(wb.sheetnames), "sheets"); print({k: v for k, v in dash["stats"].items()})
print("TOP50:", "; ".join(f"{o['keyword']}({o['volume']})" for o in top50))
for p in page_rows: print(p["page"], "|", p["primary"], p["volume"], p["cpc"], p["kw_count"])
